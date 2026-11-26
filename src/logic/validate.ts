import type { Advice, GlossaryTerm, Group, Photo, Problem, Situation } from '../data/types'
import { termIds } from './rich'

interface Content {
  readonly situations: readonly Situation[]
  readonly problems: readonly Problem[]
  readonly glossary: readonly GlossaryTerm[]
  readonly photos: readonly Photo[]
  readonly groups: readonly Group[]
}

function adviceTexts(a: Advice | undefined): string[] {
  if (a === undefined) return []
  if (typeof a === 'string') return [a]
  return a.bright ? [a.text, a.bright] : [a.text]
}

function situationTexts(s: Situation): string[] {
  const settingTexts = (list: Situation['settings']) =>
    list.flatMap((x) => [...adviceTexts(x.value), ...adviceTexts(x.note)])
  return [
    ...adviceTexts(s.intro),
    ...adviceTexts(s.modeWhy),
    ...settingTexts(s.settings),
    ...s.steps.flatMap(adviceTexts),
    ...s.tweak.flatMap(adviceTexts),
    ...(s.variants ?? []).flatMap((v) => [v.hint, ...settingTexts(v.settings ?? []), ...(v.tips ?? []).flatMap(adviceTexts)]),
    ...(s.ideas ?? []).flatMap((i) => adviceTexts(i.text)),
  ]
}

function situationImages(s: Situation): string[] {
  return [
    ...(s.cover ? [s.cover] : []),
    ...(s.variants ?? []).flatMap((v) => (v.image ? [v.image] : [])),
    ...(s.ideas ?? []).flatMap((i) => (i.image ? [i.image] : [])),
  ]
}

function duplicates(ids: readonly string[]): string[] {
  return [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))]
}

function missingTerms(texts: readonly string[], known: ReadonlySet<string>): string[] {
  return [...new Set(texts.flatMap(termIds))].filter((id) => !known.has(id))
}

function situationErrors(s: Situation, terms: ReadonlySet<string>, photoIds: ReadonlySet<string>, groupIds: ReadonlySet<string>): string[] {
  const p = `Ситуация ${s.id}:`
  return [
    ...(groupIds.has(s.group) ? [] : [`${p} нет группы ${s.group}`]),
    ...duplicates((s.variants ?? []).map((v) => v.id)).map((v) => `${p} повторяется вариант ${v}`),
    ...duplicates((s.ideas ?? []).map((v) => v.id)).map((v) => `${p} повторяется идея ${v}`),
    ...[...new Set(situationImages(s))].filter((id) => !photoIds.has(id)).map((id) => `${p} нет фото ${id}`),
    ...missingTerms(situationTexts(s), terms).map((t) => `${p} нет термина в словаре: ${t}`),
  ]
}

/** Проверяет контент: уникальные id, ссылки на словарь, фото, группы и ситуации существуют. Возвращает список ошибок. */
export function validateContent({ situations, problems, glossary, photos, groups }: Content): string[] {
  const terms = new Set(glossary.map((g) => g.id))
  const sitIds = new Set(situations.map((s) => s.id))
  const photoIds = new Set(photos.map((p) => p.id))
  const groupIds = new Set<string>(groups.map((g) => g.id))
  return [
    ...duplicates(situations.map((s) => s.id)).map((id) => `Повторяется id ситуации: ${id}`),
    ...duplicates(problems.map((p) => p.id)).map((id) => `Повторяется id проблемы: ${id}`),
    ...duplicates(glossary.map((g) => g.id)).map((id) => `Повторяется id термина: ${id}`),
    ...situations.flatMap((s) => situationErrors(s, terms, photoIds, groupIds)),
    ...problems.flatMap((p) => [
      ...missingTerms([...adviceTexts(p.why), ...p.fixes.flatMap(adviceTexts)], terms).map(
        (t) => `Проблема ${p.id}: нет термина в словаре: ${t}`,
      ),
      ...p.related.filter((r) => !sitIds.has(r)).map((r) => `Проблема ${p.id}: нет ситуации: ${r}`),
    ]),
    ...glossary.flatMap((g) =>
      missingTerms([g.short, g.body], terms).map((t) => `Термин ${g.id}: нет термина в словаре: ${t}`),
    ),
  ]
}
