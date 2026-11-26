import type { GlossaryTerm, Problem, Situation, Tag } from '../data/types'

export function normalize(s: string): string {
  return s.trim().toLowerCase().replace(/ё/g, 'е')
}

export function filterSituations(
  list: readonly Situation[],
  query: string,
  tag: Tag | null,
): Situation[] {
  const q = normalize(query)
  return list.filter((s) => {
    if (tag && !s.tags.includes(tag)) return false
    if (!q) return true
    const extra = [...(s.variants ?? []).flatMap((v) => [v.title, v.hint]), ...(s.ideas ?? []).map((i) => i.title)]
    return normalize([s.title, s.subtitle, ...extra].join(' ')).includes(q)
  })
}

export function searchGlossary(terms: readonly GlossaryTerm[], query: string): GlossaryTerm[] {
  const q = normalize(query)
  const found = q
    ? terms.filter((t) => normalize([t.term, ...(t.aka ?? []), t.short, t.body].join(' ')).includes(q))
    : [...terms]
  return [...found].sort((a, b) => a.term.localeCompare(b.term, 'ru'))
}

/** Поиск по разделу «Что пошло не так». Пустой запрос — ничего (это добавка к основному поиску). */
export function filterProblems(list: readonly Problem[], query: string): Problem[] {
  const q = normalize(query)
  return q ? list.filter((p) => normalize(p.title).includes(q)) : []
}
