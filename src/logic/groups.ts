import type { Group, Situation } from '../data/types'

export interface GroupedSituations {
  readonly group: Group
  readonly items: readonly Situation[]
}

export function groupSituations(list: readonly Situation[], groups: readonly Group[]): GroupedSituations[] {
  return groups
    .map((group) => ({ group, items: list.filter((s) => s.group === group.id) }))
    .filter((g) => g.items.length > 0)
}

/** Другие ситуации из того же раздела — для блока «Похожие ситуации». */
export function relatedSituations(list: readonly Situation[], current: Situation, limit: number): Situation[] {
  return list.filter((s) => s.group === current.group && s.id !== current.id).slice(0, limit)
}
