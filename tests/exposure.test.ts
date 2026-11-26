import { describe, it, expect } from 'vitest'
import { settingsEv, assess, shutterLabel, aperturesFor, SCENES } from '../src/logic/exposure'

describe('settingsEv', () => {
  it('matches the sunny 16 rule', () => {
    expect(settingsEv({ iso: 100, shutter: 1 / 100, aperture: 16 })).toBeCloseTo(14.6, 1)
  })
  it('drops one stop per ISO doubling', () => {
    const a = settingsEv({ iso: 200, shutter: 1 / 60, aperture: 4 })
    const b = settingsEv({ iso: 400, shutter: 1 / 60, aperture: 4 })
    expect(a - b).toBeCloseTo(1)
  })
})

describe('assess', () => {
  const sun = SCENES.find((s) => s.id === 'sun')!
  const lamp = SCENES.find((s) => s.id === 'lamp')!
  it('reports good exposure near the scene value', () => {
    const r = assess({ iso: 200, shutter: 1 / 1000, aperture: 8 }, sun)
    expect(r.exposure).toBe('ok')
    expect(r.shake).toBe('ok')
    expect(r.noise).toBe('clean')
    expect(r.dof).toBe('deep')
  })
  it('reports dark photo indoors with daylight settings', () => {
    const r = assess({ iso: 200, shutter: 1 / 500, aperture: 8 }, lamp)
    expect(r.exposure).toBe('dark')
    expect(r.stops).toBeLessThan(-3)
  })
  it('reports overexposure, shake, noise and shallow dof', () => {
    const r = assess({ iso: 6400, shutter: 1 / 4, aperture: 1.7 }, sun)
    expect(r.exposure).toBe('bright')
    expect(r.shake).toBe('tripod')
    expect(r.noise).toBe('heavy')
    expect(r.dof).toBe('shallow')
  })
  it('has intermediate levels', () => {
    const r = assess({ iso: 1600, shutter: 1 / 15, aperture: 4 }, lamp)
    expect(r.shake).toBe('risk')
    expect(r.noise).toBe('some')
    expect(r.dof).toBe('medium')
    expect(r.motionBlur).toBe(true)
  })
})

describe('helpers', () => {
  it('formats shutter speeds', () => {
    expect(shutterLabel(1 / 250)).toBe('1/250')
    expect(shutterLabel(2)).toBe('2 с')
  })
  it('limits apertures by lens', () => {
    expect(aperturesFor(3.5)[0]).toBe(3.5)
    expect(aperturesFor(1.7)[0]).toBe(1.7)
    expect(aperturesFor(3.5)).not.toContain(2.8)
  })
})
