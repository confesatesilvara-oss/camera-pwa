import { describe, it, expect } from 'vitest'
import { shortValue, quickSummary } from '../src/logic/summary'
import type { Lens, Setting } from '../src/data/types'

const kit: Lens = { name: 'Kit', wideMm: 12, teleMm: 32, wideAperture: 3.5, teleAperture: 5.6 }

describe('shortValue', () => {
  it('strips markup and cuts explanations', () => {
    expect(shortValue('[[mode-a|A]] — приоритет диафрагмы')).toBe('A')
    expect(shortValue('f/3.5 (самое маленькое число)')).toBe('f/3.5')
    expect(shortValue('камера сама; следи, чтобы была не длиннее 1/60')).toBe('камера сама')
    expect(shortValue('AUTO, потолок 3200')).toBe('AUTO, потолок 3200')
    expect(shortValue('**не** AWB')).toBe('не AWB')
  })
  it('truncates long values', () => {
    expect(shortValue('очень длинное значение без разделителей совсем', 12)).toBe('очень длинн…')
  })
})

describe('quickSummary', () => {
  const settings: Setting[] = [
    { label: 'Режим', value: '[[mode-a|A]]' },
    { label: 'Диафрагма', value: '{wideAperture} (самое маленькое число)' },
    { label: 'ISO', value: 'AUTO, потолок 3200' },
    { label: 'Фокус', value: 'AFS' },
    { label: 'Баланс белого', value: '[[wb|AWB]]; если жёлто — лампа' },
  ]
  it('keeps only key rows in fixed order with short labels', () => {
    expect(quickSummary(settings, kit)).toEqual([
      { label: 'Диафрагма', value: 'f/3.5' },
      { label: 'ISO', value: 'AUTO, потолок 3200' },
      { label: 'ББ', value: 'AWB' },
    ])
  })
  it('returns empty list when no key rows', () => {
    expect(quickSummary([{ label: 'С рук', value: 'x' }], kit)).toEqual([])
  })
})
