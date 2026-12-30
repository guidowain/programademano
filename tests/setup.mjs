// Enseña a Node a resolver los imports del proyecto ("@/…" y sin extensión)
// para correr los tests con `node --test` sin instalar nada.
import { register } from 'node:module'

register('./resolver.mjs', import.meta.url)

// Los tests nunca salen a la red: cualquier fetch real falla acá.
globalThis.fetch = async (input) => {
  throw new Error(`Los tests no salen a la red (se intentó pedir ${String(input?.url ?? input)})`)
}
