// Doble de la API REST de Upstash: recibe un comando por POST y contesta { result }.
export function fakeUpstash(now: () => number = Date.now) {
  const data = new Map<string, { value: string; expiresAt: number | null }>()
  const calls: Array<Array<string | number>> = []

  const read = (key: string) => {
    const entry = data.get(key)
    if (entry && entry.expiresAt !== null && entry.expiresAt <= now()) {
      data.delete(key)
      return undefined
    }
    return entry
  }

  const run = (command: Array<string | number>): unknown => {
    const [name, key, ...rest] = command
    const k = String(key)
    switch (name) {
      case 'INCR': {
        const entry = read(k)
        const value = Number(entry?.value ?? 0) + 1
        data.set(k, { value: String(value), expiresAt: entry?.expiresAt ?? null })
        return value
      }
      case 'EXPIRE': {
        const entry = read(k)
        if (entry) entry.expiresAt = now() + Number(rest[0]) * 1000
        return entry ? 1 : 0
      }
      case 'TTL': {
        const entry = read(k)
        if (!entry) return -2
        return entry.expiresAt === null ? -1 : Math.ceil((entry.expiresAt - now()) / 1000)
      }
      case 'SET': {
        if (read(k)) return null
        data.set(k, { value: String(rest[0]), expiresAt: now() + Number(rest[3]) * 1000 })
        return 'OK'
      }
      case 'DEL': {
        for (const each of [k, ...rest.map(String)]) data.delete(each)
        return 1
      }
      default:
        throw new Error(`comando no soportado: ${name}`)
    }
  }

  const fetchImpl = (async (_url: unknown, init?: { headers?: Record<string, string>; body?: string }) => {
    if (init?.headers?.Authorization !== 'Bearer token-de-prueba') {
      return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401 })
    }
    const command = JSON.parse(init.body ?? '[]')
    calls.push(command)
    return new Response(JSON.stringify({ result: run(command) }), { status: 200 })
  }) as unknown as typeof fetch

  return { data, calls, fetchImpl }
}
