import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UpstashRestRedis, redisConfig } from '@/lib/attemptStore'
import { RedisAttemptStore, clearAttempts, registerAttempt } from '@/lib/rateLimit'
import { fakeUpstash } from './fakeUpstash'

const URL_REDIS = 'https://redis-de-prueba.invalid/'

test('toma las variables de la integración de Vercel o las de Upstash', () => {
  assert.equal(redisConfig({}), null)
  assert.equal(redisConfig({ KV_REST_API_URL: 'u' }), null)
  assert.deepEqual(redisConfig({ KV_REST_API_URL: 'u', KV_REST_API_TOKEN: 't' }), { url: 'u', token: 't' })
  assert.deepEqual(redisConfig({ UPSTASH_REDIS_REST_URL: 'u2', UPSTASH_REDIS_REST_TOKEN: 't2' }), { url: 'u2', token: 't2' })
})

test('la cuenta vive en Redis: otra instancia la ve', async () => {
  const upstash = fakeUpstash()
  const instanciaA = new RedisAttemptStore(new UpstashRestRedis(URL_REDIS, 'token-de-prueba', upstash.fetchImpl))
  const instanciaB = new RedisAttemptStore(new UpstashRestRedis(URL_REDIS, 'token-de-prueba', upstash.fetchImpl))

  for (let i = 0; i < 5; i++) assert.equal((await registerAttempt(instanciaA, '203.0.113.5')).allowed, true)
  assert.deepEqual(await registerAttempt(instanciaB, '203.0.113.5'), { allowed: false, retryAfterSeconds: 30, scope: 'ip' })

  assert.deepEqual(upstash.calls[0], ['TTL', 'programa:auth:admin:lock:203.0.113.5'])
  assert.ok(upstash.calls.some((c) => c.join(' ') === 'SET programa:auth:admin:lock:203.0.113.5 1 NX EX 30'))
  for (const [key, entry] of Array.from(upstash.data)) assert.notEqual(entry.expiresAt, null, key)

  await clearAttempts(instanciaB, '203.0.113.5')
  assert.deepEqual(Array.from(upstash.data.keys()), ['programa:auth:admin:global'])
})

test('si Redis contesta con error, el intento falla (y la ruta no prueba la contraseña)', async () => {
  const upstash = fakeUpstash()
  const store = new RedisAttemptStore(new UpstashRestRedis(URL_REDIS, 'token-equivocado', upstash.fetchImpl))
  await assert.rejects(() => registerAttempt(store, '203.0.113.6'), /Redis respondió 401/)
})
