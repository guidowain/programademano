/**
 * Límite de intentos de entrada al admin: por IP, con espera creciente, y un techo global.
 *
 * El estado vive detrás de `AttemptStore`. En producción es un Redis de Upstash
 * por REST (ver attemptStore.ts); sin Redis (desarrollo, tests)
 * es memoria del proceso, que en Vercel no alcanza porque cada instancia tiene
 * la suya.
 */

export interface AttemptStore {
  /** Suma 1 de forma atómica. El vencimiento se fija al crear la clave. */
  increment(key: string, ttlSeconds: number): Promise<number>
  /** Crea la clave solo si no existe. Devuelve si la creó. */
  setIfAbsent(key: string, ttlSeconds: number): Promise<boolean>
  /** Segundos que le quedan a la clave; 0 si no existe. */
  ttl(key: string): Promise<number>
  remove(keys: string[]): Promise<void>
}

export const RATE_LIMIT = {
  /** Intentos seguidos sin espera. A partir de este, cada intento impone una. */
  freeAttempts: 5,
  baseDelaySeconds: 30,
  maxDelaySeconds: 60 * 60,
  /** La cuenta de una IP se olvida a las 24 h del primer intento fallido. */
  ipWindowSeconds: 24 * 60 * 60,
  /** Techo entre todas las IP, para que repartir el ataque no sirva. 0 lo apaga. */
  globalMaxPerWindow: 100,
  globalWindowSeconds: 60 * 60,
}

export type RateLimitOptions = Partial<typeof RATE_LIMIT>

export type LimitDecision =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number; scope: 'ip' | 'global' }

const GLOBAL_KEY = 'programa:auth:admin:global'

function ipKeys(ip: string) {
  const bucket = normalizeIp(ip)
  return { count: `programa:auth:admin:count:${bucket}`, lock: `programa:auth:admin:lock:${bucket}` }
}

/** IPv6 se agrupa por /64: una sola conexión tiene millones de direcciones. */
export function normalizeIp(ip: string) {
  const clean = ip.trim().toLowerCase()
  if (!clean) return 'desconocida'
  if (!clean.includes(':') || clean.includes('.')) return clean
  const [head, tail = ''] = clean.split('::')
  const groups = head ? head.split(':') : []
  const tailGroups = tail ? tail.split(':') : []
  while (clean.includes('::') && groups.length + tailGroups.length < 8) groups.push('0')
  return [...groups, ...tailGroups].slice(0, 4).join(':') + '::/64'
}

export function delayForAttempt(attempt: number, options: RateLimitOptions = {}) {
  const cfg = { ...RATE_LIMIT, ...options }
  if (attempt < cfg.freeAttempts) return 0
  const steps = Math.min(attempt - cfg.freeAttempts, 30)
  return Math.min(cfg.baseDelaySeconds * 2 ** steps, cfg.maxDelaySeconds)
}

/**
 * Registra un intento ANTES de mirar la contraseña y dice si se lo puede evaluar.
 *
 * Contar primero y con operaciones atómicas hace que mil pedidos en paralelo no
 * pasen todos: desde el quinto intento solo entra el que logra crear el candado.
 */
export async function registerAttempt(
  store: AttemptStore,
  ip: string,
  options: RateLimitOptions = {}
): Promise<LimitDecision> {
  const cfg = { ...RATE_LIMIT, ...options }
  const keys = ipKeys(ip)

  const lockedFor = await store.ttl(keys.lock)
  if (lockedFor > 0) return { allowed: false, retryAfterSeconds: lockedFor, scope: 'ip' }

  if (cfg.globalMaxPerWindow > 0) {
    const total = await store.increment(GLOBAL_KEY, cfg.globalWindowSeconds)
    if (total > cfg.globalMaxPerWindow) {
      const wait = (await store.ttl(GLOBAL_KEY)) || cfg.globalWindowSeconds
      return { allowed: false, retryAfterSeconds: wait, scope: 'global' }
    }
  }

  const attempt = await store.increment(keys.count, cfg.ipWindowSeconds)
  const delay = delayForAttempt(attempt, cfg)
  if (delay > 0) {
    const acquired = await store.setIfAbsent(keys.lock, delay)
    if (!acquired) {
      const wait = (await store.ttl(keys.lock)) || delay
      return { allowed: false, retryAfterSeconds: wait, scope: 'ip' }
    }
  }

  return { allowed: true }
}

/** Una entrada correcta borra la cuenta de esa IP. */
export async function clearAttempts(store: AttemptStore, ip: string) {
  const keys = ipKeys(ip)
  await store.remove([keys.count, keys.lock])
}

/** IP del cliente. Vercel pisa estos encabezados, así que ahí no se pueden falsear. */
export function clientIp(headers: Headers) {
  return (
    headers.get('x-real-ip')?.trim() ||
    headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    'desconocida'
  )
}

// ─── Almacenamientos ──────────────────────────────────────────────────────────

export class MemoryAttemptStore implements AttemptStore {
  private entries = new Map<string, { value: number; expiresAt: number }>()
  private now: () => number

  constructor(now: () => number = Date.now) {
    this.now = now
  }

  private read(key: string) {
    const entry = this.entries.get(key)
    if (!entry) return null
    if (entry.expiresAt <= this.now()) {
      this.entries.delete(key)
      return null
    }
    return entry
  }

  async increment(key: string, ttlSeconds: number) {
    const entry = this.read(key)
    if (entry) return ++entry.value
    this.entries.set(key, { value: 1, expiresAt: this.now() + ttlSeconds * 1000 })
    return 1
  }

  async setIfAbsent(key: string, ttlSeconds: number) {
    if (this.read(key)) return false
    this.entries.set(key, { value: 1, expiresAt: this.now() + ttlSeconds * 1000 })
    return true
  }

  async ttl(key: string) {
    const entry = this.read(key)
    return entry ? Math.max(1, Math.ceil((entry.expiresAt - this.now()) / 1000)) : 0
  }

  async remove(keys: string[]) {
    for (const key of keys) this.entries.delete(key)
  }
}

/** Lo mínimo de `@upstash/redis` que hace falta, para poder usar un doble en los tests. */
export interface RedisLike {
  incr(key: string): Promise<number>
  expire(key: string, seconds: number): Promise<unknown>
  ttl(key: string): Promise<number>
  set(key: string, value: string, options: { nx: true; ex: number }): Promise<unknown>
  del(...keys: string[]): Promise<unknown>
}

export class RedisAttemptStore implements AttemptStore {
  private redis: RedisLike

  constructor(redis: RedisLike) {
    this.redis = redis
  }

  async increment(key: string, ttlSeconds: number) {
    const value = await this.redis.incr(key)
    // Si la clave quedó sin vencimiento (un corte entre INCR y EXPIRE), se repone.
    if (value === 1 || (await this.redis.ttl(key)) < 0) {
      await this.redis.expire(key, ttlSeconds)
    }
    return value
  }

  async setIfAbsent(key: string, ttlSeconds: number) {
    return (await this.redis.set(key, '1', { nx: true, ex: ttlSeconds })) === 'OK'
  }

  async ttl(key: string) {
    const seconds = await this.redis.ttl(key)
    return seconds > 0 ? seconds : 0
  }

  async remove(keys: string[]) {
    if (keys.length > 0) await this.redis.del(...keys)
  }
}
