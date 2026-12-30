import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  MemoryAttemptStore,
  RATE_LIMIT,
  RedisAttemptStore,
  clearAttempts,
  clientIp,
  delayForAttempt,
  normalizeIp,
  registerAttempt,
  type RedisLike,
} from '@/lib/rateLimit'

function clock(start = 1_800_000_000_000) {
  let now = start
  return { now: () => now, advance: (seconds: number) => (now += seconds * 1000) }
}

test('la espera crece: 30 s, 1 min, 2 min… hasta 1 hora', () => {
  assert.equal(delayForAttempt(1), 0)
  assert.equal(delayForAttempt(4), 0)
  assert.equal(delayForAttempt(5), 30)
  assert.equal(delayForAttempt(6), 60)
  assert.equal(delayForAttempt(7), 120)
  assert.equal(delayForAttempt(12), 3600)
  assert.equal(delayForAttempt(500), 3600)
})

test('cinco intentos seguidos y después hay que esperar cada vez más', async () => {
  const time = clock()
  const store = new MemoryAttemptStore(time.now)
  const ip = '203.0.113.7'

  for (let i = 1; i <= 5; i++) {
    assert.deepEqual(await registerAttempt(store, ip), { allowed: true }, `intento ${i}`)
  }

  const blocked = await registerAttempt(store, ip)
  assert.deepEqual(blocked, { allowed: false, retryAfterSeconds: 30, scope: 'ip' })

  time.advance(29)
  assert.equal((await registerAttempt(store, ip)).allowed, false)

  time.advance(1)
  assert.deepEqual(await registerAttempt(store, ip), { allowed: true })
  // El sexto intento dejó una espera de 60 s.
  assert.deepEqual(await registerAttempt(store, ip), { allowed: false, retryAfterSeconds: 60, scope: 'ip' })
})

test('los intentos bloqueados no suman a la cuenta', async () => {
  const time = clock()
  const store = new MemoryAttemptStore(time.now)
  const ip = '203.0.113.8'
  for (let i = 0; i < 5; i++) await registerAttempt(store, ip)
  for (let i = 0; i < 20; i++) assert.equal((await registerAttempt(store, ip)).allowed, false)
  time.advance(30)
  assert.equal((await registerAttempt(store, ip)).allowed, true)
  const next = await registerAttempt(store, ip)
  assert.equal(next.allowed === false && next.retryAfterSeconds, 60)
})

test('cada IP tiene su cuenta y una entrada correcta la borra', async () => {
  const store = new MemoryAttemptStore(clock().now)
  for (let i = 0; i < 5; i++) await registerAttempt(store, '198.51.100.1')
  assert.equal((await registerAttempt(store, '198.51.100.1')).allowed, false)
  assert.equal((await registerAttempt(store, '198.51.100.2')).allowed, true)

  await clearAttempts(store, '198.51.100.1')
  assert.equal((await registerAttempt(store, '198.51.100.1')).allowed, true)
})

test('mil pedidos en paralelo desde una IP: solo pasan cinco', async () => {
  const store = new MemoryAttemptStore(clock().now)
  const results = await Promise.all(
    Array.from({ length: 1000 }, () => registerAttempt(store, '203.0.113.99'))
  )
  assert.equal(results.filter((r) => r.allowed).length, RATE_LIMIT.freeAttempts)
})

test('la cuenta de una IP se olvida a las 24 horas', async () => {
  const time = clock()
  const store = new MemoryAttemptStore(time.now)
  for (let i = 0; i < 5; i++) await registerAttempt(store, '203.0.113.10')
  time.advance(24 * 60 * 60)
  for (let i = 0; i < 5; i++) {
    assert.equal((await registerAttempt(store, '203.0.113.10')).allowed, true)
  }
})

test('techo global: repartir el ataque entre muchas IP no sirve', async () => {
  const time = clock()
  const store = new MemoryAttemptStore(time.now)
  for (let i = 0; i < RATE_LIMIT.globalMaxPerWindow; i++) {
    assert.equal((await registerAttempt(store, `10.0.${Math.floor(i / 250)}.${i % 250}`)).allowed, true)
  }
  const blocked = await registerAttempt(store, '10.9.9.9')
  assert.deepEqual(blocked, { allowed: false, retryAfterSeconds: 3600, scope: 'global' })

  time.advance(3600)
  assert.equal((await registerAttempt(store, '10.9.9.9')).allowed, true)
})

test('el techo global se puede apagar', async () => {
  const store = new MemoryAttemptStore(clock().now)
  for (let i = 0; i < 300; i++) {
    const result = await registerAttempt(store, `10.1.${Math.floor(i / 250)}.${i % 250}`, { globalMaxPerWindow: 0 })
    assert.equal(result.allowed, true)
  }
})

test('IPv6 se agrupa por /64', () => {
  assert.equal(normalizeIp('2001:db8:1:2:aaaa:bbbb:cccc:dddd'), normalizeIp('2001:DB8:1:2::1'))
  assert.notEqual(normalizeIp('2001:db8:1:2::1'), normalizeIp('2001:db8:1:3::1'))
  assert.equal(normalizeIp('203.0.113.7'), '203.0.113.7')
  assert.equal(normalizeIp(''), 'desconocida')
})

test('clientIp toma x-real-ip y, si no, el primero de x-forwarded-for', () => {
  assert.equal(clientIp(new Headers({ 'x-real-ip': '203.0.113.7', 'x-forwarded-for': '1.1.1.1' })), '203.0.113.7')
  assert.equal(clientIp(new Headers({ 'x-forwarded-for': '198.51.100.4, 10.0.0.1' })), '198.51.100.4')
  assert.equal(clientIp(new Headers()), 'desconocida')
})

// Doble de Redis: lo justo de INCR, EXPIRE, TTL, SET NX EX y DEL.
class FakeRedis implements RedisLike {
  data = new Map<string, { value: string; expiresAt: number | null }>()
  now: () => number
  constructor(now: () => number) {
    this.now = now
  }
  private read(key: string) {
    const entry = this.data.get(key)
    if (entry && entry.expiresAt !== null && entry.expiresAt <= this.now()) {
      this.data.delete(key)
      return undefined
    }
    return entry
  }
  async incr(key: string) {
    const entry = this.read(key)
    const value = Number(entry?.value ?? 0) + 1
    this.data.set(key, { value: String(value), expiresAt: entry?.expiresAt ?? null })
    return value
  }
  async expire(key: string, seconds: number) {
    const entry = this.read(key)
    if (entry) entry.expiresAt = this.now() + seconds * 1000
    return entry ? 1 : 0
  }
  async ttl(key: string) {
    const entry = this.read(key)
    if (!entry) return -2
    if (entry.expiresAt === null) return -1
    return Math.ceil((entry.expiresAt - this.now()) / 1000)
  }
  async set(key: string, value: string, options: { nx: true; ex: number }) {
    if (this.read(key)) return null
    this.data.set(key, { value, expiresAt: this.now() + options.ex * 1000 })
    return 'OK'
  }
  async del(...keys: string[]) {
    for (const key of keys) this.data.delete(key)
    return keys.length
  }
}

test('con Redis: misma política, y las claves siempre tienen vencimiento', async () => {
  const time = clock()
  const redis = new FakeRedis(time.now)
  const store = new RedisAttemptStore(redis)
  const ip = '203.0.113.50'

  for (let i = 0; i < 5; i++) assert.equal((await registerAttempt(store, ip)).allowed, true)
  assert.deepEqual(await registerAttempt(store, ip), { allowed: false, retryAfterSeconds: 30, scope: 'ip' })

  for (const [key, entry] of Array.from(redis.data)) assert.notEqual(entry.expiresAt, null, key)

  time.advance(30)
  assert.equal((await registerAttempt(store, ip)).allowed, true)

  await clearAttempts(store, ip)
  assert.deepEqual(Array.from(redis.data.keys()), ['programa:auth:admin:global'])
})

test('con Redis: una clave que quedó sin vencimiento se repara sola', async () => {
  const time = clock()
  const redis = new FakeRedis(time.now)
  redis.data.set('programa:auth:admin:count:203.0.113.60', { value: '3', expiresAt: null })
  await registerAttempt(new RedisAttemptStore(redis), '203.0.113.60')
  assert.notEqual(redis.data.get('programa:auth:admin:count:203.0.113.60')?.expiresAt, null)
})
