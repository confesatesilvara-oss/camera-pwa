import { describe, it, expect } from 'vitest'
import { parseRoute, routeHref } from '../src/logic/router'

describe('parseRoute', () => {
  it('parses home', () => {
    expect(parseRoute('')).toEqual({ name: 'home' })
    expect(parseRoute('#/')).toEqual({ name: 'home' })
    expect(parseRoute('#')).toEqual({ name: 'home' })
  })
  it('parses situation', () => {
    expect(parseRoute('#/s/evening-home')).toEqual({ name: 'situation', id: 'evening-home' })
  })
  it('parses problems list and single problem', () => {
    expect(parseRoute('#/problems')).toEqual({ name: 'problems' })
    expect(parseRoute('#/problems/dark')).toEqual({ name: 'problem', id: 'dark' })
  })
  it('parses glossary with and without term', () => {
    expect(parseRoute('#/glossary')).toEqual({ name: 'glossary' })
    expect(parseRoute('#/glossary/iso')).toEqual({ name: 'glossary', term: 'iso' })
  })
  it('parses situation with variant', () => {
    expect(parseRoute('#/s/overcast/heavy')).toEqual({ name: 'situation', id: 'overcast', variant: 'heavy' })
  })
  it('parses tools pages', () => {
    expect(parseRoute('#/tools')).toEqual({ name: 'tools' })
    expect(parseRoute('#/tools/wizard')).toEqual({ name: 'tool', id: 'wizard' })
  })
  it('parses credits page', () => {
    expect(parseRoute('#/credits')).toEqual({ name: 'credits' })
  })
  it('parses settings page', () => {
    expect(parseRoute('#/about')).toEqual({ name: 'about' })
  })
  it('decodes url-encoded ids', () => {
    expect(parseRoute('#/s/a%20b')).toEqual({ name: 'situation', id: 'a b' })
  })
  it('returns notFound for garbage', () => {
    expect(parseRoute('#/what/ever')).toEqual({ name: 'notFound' })
    expect(parseRoute('#/s/a/b/c')).toEqual({ name: 'notFound' })
    expect(parseRoute('#/s/')).toEqual({ name: 'notFound' })
  })
})

describe('routeHref', () => {
  it('builds hrefs that round-trip', () => {
    const routes = [
      { name: 'home' },
      { name: 'situation', id: 'night' },
      { name: 'situation', id: 'night', variant: 'stars' },
      { name: 'credits' },
      { name: 'tools' },
      { name: 'tool', id: 'exposure' },
      { name: 'problems' },
      { name: 'problem', id: 'blurry' },
      { name: 'glossary' },
      { name: 'glossary', term: 'iso' },
      { name: 'about' },
    ] as const
    for (const r of routes) expect(parseRoute(routeHref(r))).toEqual(r)
  })
  it('falls back to home for notFound', () => {
    expect(routeHref({ name: 'notFound' })).toBe('#/')
  })
})
