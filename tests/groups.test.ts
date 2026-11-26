import { describe, it, expect } from 'vitest'
import { groupSituations } from '../src/logic/groups'
import type { Group, Situation } from '../src/data/types'

const groups: Group[] = [
  { id: 'home', title: 'Дома', emoji: '🏠' },
  { id: 'outdoor', title: 'Улица', emoji: '🌤️' },
  { id: 'video', title: 'Видео', emoji: '🎬' },
]
const mk = (id: string, group: Situation['group']) =>
  ({ id, group, title: id, subtitle: '', emoji: '', tags: [], difficulty: 'easy', mode: 'A', modeWhy: '', settings: [], steps: [], tweak: [], verify: [] }) as Situation

describe('groupSituations', () => {
  it('groups in group order and keeps item order', () => {
    const res = groupSituations([mk('v', 'video'), mk('a', 'home'), mk('b', 'home')], groups)
    expect(res.map((g) => [g.group.id, g.items.map((i) => i.id)])).toEqual([
      ['home', ['a', 'b']],
      ['video', ['v']],
    ])
  })
  it('returns empty list when nothing matches', () => {
    expect(groupSituations([], groups)).toEqual([])
  })
})
