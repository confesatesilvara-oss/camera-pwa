import { describe, it, expect } from 'vitest'
import { mergeSettings, resolveVariant } from '../src/logic/variant'
import type { Situation } from '../src/data/types'

const sit: Situation = {
  id: 'overcast', title: 'Пасмурно', subtitle: '', emoji: '☁️', tags: ['photo'], group: 'outdoor',
  difficulty: 'easy', mode: 'A', modeWhy: '', steps: [], tweak: ['base tip'], verify: [],
  settings: [
    { label: 'Режим', value: 'A' },
    { label: 'ISO', value: 'AUTO ≤1600' },
  ],
  variants: [
    { id: 'light', title: 'Светло', hint: '', settings: [{ label: 'ISO', value: '200' }], tips: ['light tip'] },
    { id: 'heavy', title: 'Тучи', hint: '', settings: [{ label: 'Компенсация', value: '+1/3' }] },
  ],
}

describe('mergeSettings', () => {
  it('replaces rows with the same label and appends new ones', () => {
    const merged = mergeSettings(sit.settings, [{ label: 'ISO', value: '200' }, { label: 'Вспышка', value: 'нет' }])
    expect(merged.map((s) => [s.label, s.value])).toEqual([
      ['Режим', 'A'],
      ['ISO', '200'],
      ['Вспышка', 'нет'],
    ])
  })
  it('does not mutate inputs', () => {
    const before = JSON.stringify(sit.settings)
    mergeSettings(sit.settings, [{ label: 'ISO', value: 'x' }])
    expect(JSON.stringify(sit.settings)).toBe(before)
  })
  it('returns base when no overrides', () => {
    expect(mergeSettings(sit.settings, undefined)).toEqual(sit.settings)
  })
})

describe('resolveVariant', () => {
  it('defaults to the first variant', () => {
    const r = resolveVariant(sit)
    expect(r.variant?.id).toBe('light')
    expect(r.settings.find((s) => s.label === 'ISO')?.value).toBe('200')
    expect(r.tips).toEqual(['light tip', 'base tip'])
  })
  it('picks the requested variant', () => {
    const r = resolveVariant(sit, 'heavy')
    expect(r.variant?.id).toBe('heavy')
    expect(r.settings.map((s) => s.label)).toEqual(['Режим', 'ISO', 'Компенсация'])
    expect(r.tips).toEqual(['base tip'])
  })
  it('falls back to the first variant for unknown id', () => {
    expect(resolveVariant(sit, 'nope').variant?.id).toBe('light')
  })
  it('works for situations without variants', () => {
    const plain = { ...sit, variants: undefined }
    const r = resolveVariant(plain, 'light')
    expect(r.variant).toBeUndefined()
    expect(r.settings).toEqual(sit.settings)
    expect(r.tips).toEqual(['base tip'])
  })
})
