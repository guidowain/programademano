import { MemoryAttemptStore, RedisAttemptStore, type AttemptStore, type RedisLike } from './rateLimit'

type Fetch = typeof fetch

/**
 * Cliente mínimo de Upstash Redis por REST: un comando por pedido, sin
 * dependencias. Alcanza para contar intentos de entrada.
 */
export class UpstashRestRedis implements RedisLike {
  private url: string
  private token: string
  private fetchImpl: Fetch

  constructor(url: string, token: string, fetchImpl: Fetch = fetch) {
    this.url = url.replace(/\/+$/, '')
    this.token = token
    this.fetchImpl = fetchImpl
  }

  private async command<T>(...args: Array<string | number>): Promise<T> {
    const res = await this.fetchImpl(this.url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
      cache: 'no-store',
    })
    const data = (await res.json().catch(() => null)) as { result?: T; error?: string } | null
    if (!res.ok || !data || data.error) {
      throw new Error(`Redis respondió ${res.status}${data?.error ? `: ${data.error}` : ''}`)
    }
    return data.result as T
  }

  incr(key: string) {
    return this.command<number>('INCR', key)
  }
  expire(key: string, seconds: number) {
    return this.command<number>('EXPIRE', key, seconds)
  }
  ttl(key: string) {
    return this.command<number>('TTL', key)
  }
  set(key: string, value: string, options: { nx: true; ex: number }) {
    return this.command<string | null>('SET', key, value, 'NX', 'EX', options.ex)
  }
  del(...keys: string[]) {
    return this.command<number>('DEL', ...keys)
  }
}

type Env = Record<string, string | undefined>

export function redisConfig(env: Env = process.env) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN
  return url && token ? { url, token } : null
}

let store: AttemptStore | null = null

/**
 * Redis de Upstash si están las variables (la integración de Vercel las crea
 * solas); si no, memoria del proceso, que en Vercel no frena un ataque porque
 * cada instancia tiene la suya y se pierde en cada arranque en frío.
 */
export function getAttemptStore(): AttemptStore {
  if (store) return store

  const config = redisConfig()
  if (config) {
    store = new RedisAttemptStore(new UpstashRestRedis(config.url, config.token))
  } else {
    if (process.env.NODE_ENV === 'production') {
      console.warn(
        '[auth] Sin KV_REST_API_URL/KV_REST_API_TOKEN el límite de intentos del admin ' +
          'queda en memoria y no se comparte entre instancias.'
      )
    }
    store = new MemoryAttemptStore()
  }
  return store
}
