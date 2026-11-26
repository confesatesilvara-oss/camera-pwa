import { describe, it, expect } from 'vitest'
import { normalize, filterSituations, searchGlossary } from '../src/logic/search'
import type { Situation, GlossaryTerm } from '../src/data/types'

const base = {
  group: 'home', mode: 'A', modeWhy: '', settings: [], steps: [], tweak: [], verify: [], difficulty: 'easy',
} as const
const list: Situation[] = [
  { ...base, id: 'a', title: 'Дома вечером', subtitle: 'лампы, кухня', emoji: '🏠', tags: ['photo', 'indoor', 'low-light'] },
  { ...base, id: 'b', title: 'Улица, солнце', subtitle: 'яркий день', emoji: '☀️', tags: ['photo', 'outdoor'] },
  { ...base, id: 'c', title: 'Видео', subtitle: 'ролики', emoji: '🎬', tags: ['video'] },
]

describe('normalize', () => {
  it('lowercases, trims and treats ё as е', () => {
    expect(normalize('  ЁЛКА  ')).toBe('елка')
  })
})

describe('filterSituations', () => {
  it('returns everything with empty query and tag', () => {
    expect(filterSituations(list, '', null)).toHaveLength(3)
  })
  it('filters by tag', () => {
    expect(filterSituations(list, '', 'photo').map((s) => s.id)).toEqual(['a', 'b'])
  })
  it('filters by text in title or subtitle', () => {
    expect(filterSituations(list, 'КУХ', null).map((s) => s.id)).toEqual(['a'])
    expect(filterSituations(list, 'улица', null).map((s) => s.id)).toEqual(['b'])
  })
  it('finds situations by variant and idea titles', () => {
    const withVariants: Situation[] = [
      { ...list[1], variants: [{ id: 'rain', title: 'Дождь', hint: 'мокрый асфальт' }], ideas: [{ id: 'i', kind: 'shot', title: 'Отражения в лужах', text: '' }] },
    ]
    expect(filterSituations(withVariants, 'асфальт', null)).toHaveLength(1)
    expect(filterSituations(withVariants, 'лужах', null)).toHaveLength(1)
  })
  it('combines tag and text', () => {
    expect(filterSituations(list, 'видео', 'photo')).toEqual([])
  })
  it('does not mutate the input', () => {
    const copy = [...list]
    filterSituations(list, 'a', 'photo')
    expect(list).toEqual(copy)
  })
})

describe('searchGlossary', () => {
  const terms: GlossaryTerm[] = [
    { id: 'iso', term: 'ISO', short: 'чувствительность', body: 'шум' },
    { id: 'wb', term: 'Баланс белого', aka: ['WB'], short: 'цвет', body: 'жёлтое фото' },
  ]
  it('returns all terms for empty query, sorted alphabetically', () => {
    const ids = searchGlossary(terms, '').map((t) => t.id)
    expect(ids).toHaveLength(2)
    expect(searchGlossary([...terms].reverse(), '').map((t) => t.id)).toEqual(ids)
  })
  it('matches aka and body', () => {
    expect(searchGlossary(terms, 'wb').map((t) => t.id)).toEqual(['wb'])
    expect(searchGlossary(terms, 'желтое').map((t) => t.id)).toEqual(['wb'])
  })
})
