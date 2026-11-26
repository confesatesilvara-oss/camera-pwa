import { describe, it, expect } from 'vitest'
import { recommend, isComplete, type Answers } from '../src/logic/wizard'
import { situations } from '../src/data/situations'

const ids = (a: Answers) => recommend(situations, a).map((s) => s.id)

describe('isComplete', () => {
  it('requires all four answers', () => {
    expect(isComplete({})).toBe(false)
    expect(isComplete({ kind: 'photo', place: 'indoor', light: 'dark' })).toBe(false)
    expect(isComplete({ kind: 'photo', place: 'indoor', light: 'dark', subject: 'people' })).toBe(true)
  })
})

describe('recommend', () => {
  it('returns nothing until complete', () => {
    expect(recommend(situations, { kind: 'photo' })).toEqual([])
  })
  it('suggests evening home for dark indoor people photos', () => {
    expect(ids({ kind: 'photo', place: 'indoor', light: 'dark', subject: 'people' })[0]).toBe('evening-home')
  })
  it('suggests motion card for moving subjects outdoors', () => {
    expect(ids({ kind: 'photo', place: 'outdoor', light: 'bright', subject: 'motion' })[0]).toBe('motion')
  })
  it('suggests sunny/landscape for bright outdoor scenes', () => {
    const r = ids({ kind: 'photo', place: 'outdoor', light: 'bright', subject: 'scene' })
    expect(r).toContain('sunny-street')
    expect(r).not.toContain('night')
  })
  it('suggests night for dark outdoor scenes', () => {
    expect(ids({ kind: 'photo', place: 'outdoor', light: 'dark', subject: 'scene' })[0]).toBe('night')
  })
  it('only suggests video cards for video', () => {
    const r = recommend(situations, { kind: 'video', place: 'indoor', light: 'dim', subject: 'people' })
    expect(r.length).toBeGreaterThan(0)
    expect(r.every((s) => s.group === 'video')).toBe(true)
    expect(r[0].id).toBe('video-home')
  })
  it('returns at most three results', () => {
    expect(ids({ kind: 'photo', place: 'outdoor', light: 'dim', subject: 'people' }).length).toBeLessThanOrEqual(3)
  })
})
