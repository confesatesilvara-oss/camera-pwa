export type Route =
  | { readonly name: 'home' }
  | { readonly name: 'situation'; readonly id: string; readonly variant?: string }
  | { readonly name: 'problems' }
  | { readonly name: 'problem'; readonly id: string }
  | { readonly name: 'glossary'; readonly term?: string }
  | { readonly name: 'about' }
  | { readonly name: 'credits' }
  | { readonly name: 'tools' }
  | { readonly name: 'tool'; readonly id: string }
  | { readonly name: 'notFound' }

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#?\/?/, '')
  if (path === '') return { name: 'home' }
  const parts = path.split('/').map((p) => decodeURIComponent(p))
  const [head, arg, third, ...rest] = parts
  if (rest.length > 0) return { name: 'notFound' }
  if (head === 's' && arg) return third ? { name: 'situation', id: arg, variant: third } : { name: 'situation', id: arg }
  if (third !== undefined) return { name: 'notFound' }
  if (head === 'tools') return arg ? { name: 'tool', id: arg } : { name: 'tools' }
  if (head === 'problems') return arg ? { name: 'problem', id: arg } : { name: 'problems' }
  if (head === 'glossary') return arg ? { name: 'glossary', term: arg } : { name: 'glossary' }
  if (head === 'about' && arg === undefined) return { name: 'about' }
  if (head === 'credits' && arg === undefined) return { name: 'credits' }
  return { name: 'notFound' }
}

export function routeHref(route: Route): string {
  const enc = encodeURIComponent
  switch (route.name) {
    case 'situation':
      return route.variant ? `#/s/${enc(route.id)}/${enc(route.variant)}` : `#/s/${enc(route.id)}`
    case 'problems':
      return '#/problems'
    case 'problem':
      return `#/problems/${enc(route.id)}`
    case 'glossary':
      return route.term ? `#/glossary/${enc(route.term)}` : '#/glossary'
    case 'about':
      return '#/about'
    case 'credits':
      return '#/credits'
    case 'tools':
      return '#/tools'
    case 'tool':
      return `#/tools/${enc(route.id)}`
    default:
      return '#/'
  }
}
