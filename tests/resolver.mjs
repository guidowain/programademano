import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

export async function resolve(fullSpecifier, context, nextResolve) {
  // "?algo" al final pide una copia nueva del módulo (simula otra instancia).
  const [specifier, query] = fullSpecifier.split('?')
  const suffix = query ? `?${query}` : ''
  let target = null

  if (specifier.startsWith('@/')) {
    target = path.join(root, specifier.slice(2))
  } else if (
    (specifier.startsWith('./') || specifier.startsWith('../')) &&
    context.parentURL?.startsWith('file:') &&
    !context.parentURL.includes('/node_modules/')
  ) {
    target = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier)
  }

  if (target) {
    for (const candidate of [target, `${target}.ts`, `${target}.tsx`, path.join(target, 'index.ts')]) {
      if (existsSync(candidate) && path.extname(candidate)) {
        return nextResolve(pathToFileURL(candidate).href + suffix, context)
      }
    }
  }

  // Next no declara "exports": en ESM hay que pedir `next/server.js`.
  if (/^next\/[a-z-]+$/.test(specifier)) return nextResolve(`${specifier}.js`, context)

  return nextResolve(fullSpecifier, context)
}
