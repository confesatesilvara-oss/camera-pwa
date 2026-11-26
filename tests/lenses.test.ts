import { describe, it, expect } from 'vitest'
import { lenses, DEFAULT_LENS_ID, lensById } from '../src/data/lens'
import { relatedSituations } from '../src/logic/groups'
import { filterProblems } from '../src/logic/search'
import { situations } from '../src/data/situations'
import { problems } from '../src/data/problems'

describe('lenses', () => {
  it('has unique ids and a valid default', () => {
    const ids = lenses.map((l) => l.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).toContain(DEFAULT_LENS_ID)
  })
  it('finds a lens or falls back to default', () => {
    expect(lensById('lumix-25-17').wideAperture).toBe(1.7)
    expect(lensById('nope').id).toBe(DEFAULT_LENS_ID)
    expect(lensById(null).id).toBe(DEFAULT_LENS_ID)
  })
})

describe('relatedSituations', () => {
  it('returns other situations of the same group', () => {
    const s = situations.find((x) => x.id === 'overcast')!
    const r = relatedSituations(situations, s, 2)
    expect(r).toHaveLength(2)
    expect(r.every((x) => x.group === s.group && x.id !== s.id)).toBe(true)
  })
})

describe('filterProblems', () => {
  it('finds problems by title and returns none for empty query', () => {
    expect(filterProblems(problems, 'шум').map((p) => p.id)).toContain('noisy')
    expect(filterProblems(problems, '')).toEqual([])
  })
})
