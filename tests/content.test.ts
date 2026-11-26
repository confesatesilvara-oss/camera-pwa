import { describe, it, expect } from 'vitest'
import { validateContent } from '../src/logic/validate'
import { situations } from '../src/data/situations'
import { problems } from '../src/data/problems'
import { glossary } from '../src/data/glossary'
import { groups } from '../src/data/groups'
import { photos } from '../src/data/photos'
import { existsSync } from 'node:fs'
import type { Situation } from '../src/data/types'

const all = { situations, problems, glossary, photos, groups }

describe('validateContent', () => {
  it('real content has no errors', () => {
    expect(validateContent(all)).toEqual([])
  })
  it('has the starter set of situations', () => {
    expect(situations.length).toBeGreaterThanOrEqual(8)
  })
  it('covers the five problem kinds', () => {
    const ids = problems.map((p) => p.id)
    for (const id of ['dark', 'blurry', 'noisy', 'yellow', 'overexposed']) expect(ids).toContain(id)
  })
  it('reports duplicate ids', () => {
    const dup = [situations[0], situations[0]]
    expect(validateContent({ ...all, situations: dup, problems: [] })).toContain(
      `Повторяется id ситуации: ${situations[0].id}`,
    )
  })
  it('reports unknown glossary terms and unknown related situations', () => {
    const bad = { ...problems[0], id: 'x', fixes: [{ text: 'см. [[nope]]' }], related: ['ghost'] }
    const errors = validateContent({ ...all, problems: [bad] })
    expect(errors).toContain('Проблема x: нет термина в словаре: nope')
    expect(errors).toContain('Проблема x: нет ситуации: ghost')
  })
  it('reports duplicate glossary ids and unknown terms inside glossary', () => {
    const g = [...glossary, { ...glossary[0], body: '[[missing]]' }]
    const errors = validateContent({ ...all, situations: [], problems: [], glossary: g })
    expect(errors).toContain(`Повторяется id термина: ${glossary[0].id}`)
    expect(errors).toContain(`Термин ${glossary[0].id}: нет термина в словаре: missing`)
  })
  it('reports bad variants, ideas, photos and groups', () => {
    const base = situations[0]
    const bad: Situation = {
      ...base,
      id: 'bad',
      group: 'nowhere' as Situation['group'],
      cover: 'no-photo',
      variants: [
        { id: 'v', title: 'v', hint: '', image: 'ghost-photo', tips: ['[[nope]]'] },
        { id: 'v', title: 'v2', hint: '' },
      ],
      ideas: [{ id: 'i', kind: 'light', title: 'i', text: '[[nope2]]', image: 'ghost2' }],
    }
    const errors = validateContent({ ...all, situations: [bad], problems: [] })
    expect(errors).toContain('Ситуация bad: нет группы nowhere')
    expect(errors).toContain('Ситуация bad: нет фото no-photo')
    expect(errors).toContain('Ситуация bad: нет фото ghost-photo')
    expect(errors).toContain('Ситуация bad: нет фото ghost2')
    expect(errors).toContain('Ситуация bad: повторяется вариант v')
    expect(errors).toContain('Ситуация bad: нет термина в словаре: nope')
    expect(errors).toContain('Ситуация bad: нет термина в словаре: nope2')
  })
  it('every photo has a file and credits', () => {
    for (const p of photos) {
      expect(existsSync(`public/img/${p.id}.webp`), p.id).toBe(true)
      expect(p.creator && p.license && p.source, p.id).toBeTruthy()
    }
  })
  it('has video situations and variants for most situations', () => {
    expect(situations.filter((s) => s.group === 'video').length).toBeGreaterThanOrEqual(4)
    expect(situations.filter((s) => (s.variants?.length ?? 0) >= 2).length).toBeGreaterThanOrEqual(12)
  })
})
