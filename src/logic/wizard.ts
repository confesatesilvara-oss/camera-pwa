import type { Situation } from '../data/types'

/** Ответы помощника «Подобрать ситуацию». */
export interface Answers {
  readonly kind?: 'photo' | 'video'
  readonly place?: 'indoor' | 'outdoor'
  readonly light?: 'bright' | 'dim' | 'dark'
  readonly subject?: 'people' | 'motion' | 'scene'
}

const MAX_RESULTS = 3

export function isComplete(a: Answers): a is Required<Answers> {
  return Boolean(a.kind && a.place && a.light && a.subject)
}

function placeScore(s: Situation, place: Required<Answers>['place']): number {
  if (s.tags.includes(place)) return 2
  return s.tags.includes('indoor') || s.tags.includes('outdoor') ? 0 : 1
}

function lightScore(s: Situation, light: Required<Answers>['light']): number {
  const low = s.tags.includes('low-light')
  if (light === 'dark') return low ? 3 : -1
  if (light === 'dim') return low ? 1 : 0
  return low ? -3 : 0
}

function subjectScore(s: Situation, subject: Required<Answers>['subject']): number {
  const people = s.tags.includes('people')
  const motion = s.tags.includes('motion')
  if (subject === 'motion') return motion ? 4 : 0
  if (subject === 'people') return people ? 2 : 0
  if (motion) return -2
  return people ? -1 : 2
}

/** Возвращает до трёх самых подходящих ситуаций; пусто, пока не отвечены все вопросы. */
export function recommend(list: readonly Situation[], a: Answers): Situation[] {
  if (!isComplete(a)) return []
  return list
    .filter((s) => s.tags.includes(a.kind))
    .map((s) => ({ s, score: placeScore(s, a.place) + lightScore(s, a.light) + subjectScore(s, a.subject) }))
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, MAX_RESULTS)
    .map((x) => x.s)
}
