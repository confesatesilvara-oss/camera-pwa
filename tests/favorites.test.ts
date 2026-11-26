import { describe, it, expect } from 'vitest'
import { parseFavorites, toggleFavorite, pushRecent } from '../src/logic/favorites'

describe('parseFavorites', () => {
  it('parses a JSON array of strings', () => {
    expect(parseFavorites('["a","b"]')).toEqual(['a', 'b'])
  })
  it('drops non-strings and duplicates', () => {
    expect(parseFavorites('["a",1,"a",null,"b"]')).toEqual(['a', 'b'])
  })
  it('returns empty list for null, garbage or non-arrays', () => {
    expect(parseFavorites(null)).toEqual([])
    expect(parseFavorites('{oops')).toEqual([])
    expect(parseFavorites('{"a":1}')).toEqual([])
  })
})

describe('toggleFavorite', () => {
  it('adds and removes without mutating', () => {
    const start: readonly string[] = ['a']
    const added = toggleFavorite(start, 'b')
    expect(added).toEqual(['a', 'b'])
    expect(start).toEqual(['a'])
    expect(toggleFavorite(added, 'a')).toEqual(['b'])
  })
})

describe('pushRecent', () => {
  it('moves id to front and limits length', () => {
    expect(pushRecent(['a', 'b', 'c'], 'c', 3)).toEqual(['c', 'a', 'b'])
    expect(pushRecent(['a', 'b', 'c'], 'd', 3)).toEqual(['d', 'a', 'b'])
  })
})
