import { describe, it, expect } from 'vitest'
import { applyLens, isBrightLens, formatAperture, pickForLens } from '../src/logic/lens'
import type { Lens } from '../src/data/types'

const kit: Lens = { name: 'Lumix 12-32 мм', wideMm: 12, teleMm: 32, wideAperture: 3.5, teleAperture: 5.6 }
const prime: Lens = { name: 'Lumix 20 мм', wideMm: 20, teleMm: 20, wideAperture: 1.7, teleAperture: 1.7 }

describe('formatAperture', () => {
  it('formats numbers as f/x', () => {
    expect(formatAperture(3.5)).toBe('f/3.5')
    expect(formatAperture(8)).toBe('f/8')
  })
})

describe('isBrightLens', () => {
  it('treats f/2.8 and brighter as bright', () => {
    expect(isBrightLens(prime)).toBe(true)
    expect(isBrightLens({ ...kit, wideAperture: 2.8 })).toBe(true)
  })
  it('treats kit zoom as dark', () => {
    expect(isBrightLens(kit)).toBe(false)
  })
})

describe('applyLens', () => {
  it('replaces lens placeholders', () => {
    expect(applyLens('Открой до {wideAperture} на {wideMm} мм ({lens})', kit)).toBe(
      'Открой до f/3.5 на 12 мм (Lumix 12-32 мм)',
    )
  })
  it('replaces tele placeholders and repeats', () => {
    expect(applyLens('{teleAperture}/{teleMm}/{teleAperture}', kit)).toBe('f/5.6/32/f/5.6')
  })
  it('leaves unknown placeholders untouched', () => {
    expect(applyLens('{nope}', kit)).toBe('{nope}')
  })
})

describe('pickForLens', () => {
  it('returns plain strings as is', () => {
    expect(pickForLens('ISO 200', kit)).toBe('ISO 200')
  })
  it('picks the bright variant for bright lens', () => {
    expect(pickForLens({ text: 'A', bright: 'B' }, prime)).toBe('B')
  })
  it('falls back to default text when no bright variant', () => {
    expect(pickForLens({ text: 'A' }, prime)).toBe('A')
    expect(pickForLens({ text: 'A', bright: 'B' }, kit)).toBe('A')
  })
  it('applies placeholders in the picked text', () => {
    expect(pickForLens({ text: '{wideAperture}' }, kit)).toBe('f/3.5')
  })
})
