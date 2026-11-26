import type { GlossaryTerm, Group, Photo, Problem, Situation } from '../data/types'
import { groupSituations } from '../logic/groups'
import { escapeHtml } from '../logic/rich'
import { routeHref } from '../logic/router'
import { photoSrc } from '../data/photos'
import { difficultyBadge, findPhoto } from './shared'

export interface HomeData {
  readonly items: readonly Situation[]
  readonly all: readonly Situation[]
  readonly groups: readonly Group[]
  readonly photos: readonly Photo[]
  readonly favorites: readonly string[]
  readonly recent: readonly string[]
  readonly query: string
  /** Что ещё нашлось по запросу: проблемы и термины словаря. */
  readonly foundProblems?: readonly Problem[]
  readonly foundTerms?: readonly GlossaryTerm[]
}

export function coverId(s: Situation): string | undefined {
  return s.cover ?? s.variants?.find((v) => v.image)?.image
}

export function situationCard(s: Situation, photos: readonly Photo[], favorite = false): string {
  const photo = findPhoto(photos, coverId(s))
  const cover = photo
    ? `<img class="card-cover" src="${photoSrc(photo.id)}" alt="" loading="lazy" decoding="async" />`
    : `<span class="card-cover card-cover-empty" aria-hidden="true">${s.emoji}</span>`
  const variants = s.variants?.length ? `<span class="variants-count">${s.variants.length} ${s.variants.length >= 5 ? 'вариантов' : 'варианта'}</span>` : ''
  return `<a class="card card-tile" href="${routeHref({ name: 'situation', id: s.id })}">
    ${cover}
    <span class="card-body">
      <span class="card-title">${s.emoji} ${escapeHtml(s.title)}${favorite ? ' <span class="star-on" aria-label="в избранном">★</span>' : ''}</span>
      <span class="card-sub">${escapeHtml(s.subtitle)}</span>
      <span class="card-meta"><span class="mode-chip">${escapeHtml(s.mode)}</span>${difficultyBadge(s.difficulty, true)}${variants}</span>
    </span>
  </a>`
}

function shelf(title: string, ids: readonly string[], d: HomeData): string {
  const items = ids.flatMap((id) => d.all.filter((s) => s.id === id))
  if (items.length === 0) return ''
  const links = items
    .map((s) => `<a class="pill" href="${routeHref({ name: 'situation', id: s.id })}">${s.emoji} ${escapeHtml(s.title)}</a>`)
    .join('')
  return `<section class="shelf"><h2>${title}</h2><div class="pills pills-scroll">${links}</div></section>`
}

function alsoFound(d: HomeData): string {
  const links = [
    ...(d.foundProblems ?? []).map((p) => `<a class="pill pill-warn" href="${routeHref({ name: 'problem', id: p.id })}">${p.emoji} ${escapeHtml(p.title)}</a>`),
    ...(d.foundTerms ?? []).map((t) => `<a class="pill" href="${routeHref({ name: 'glossary', term: t.id })}">📖 ${escapeHtml(t.term)}</a>`),
  ]
  return links.length ? `<section class="shelf"><h2>Ещё нашлось</h2><div class="pills">${links.join('')}</div></section>` : ''
}

export function situationSections(d: HomeData): string {
  const grouped = groupSituations(d.items, d.groups)
  const extra = alsoFound(d)
  if (grouped.length === 0) return extra || '<p class="empty">Ничего не нашлось. Попробуйте другое слово.</p>'
  return extra + grouped
    .map(
      ({ group, items }) => `<section class="group" id="group-${group.id}">
        <h2>${group.emoji} ${escapeHtml(group.title)}</h2>
        ${group.hint ? `<p class="group-hint">${escapeHtml(group.hint)}</p>` : ''}
        <div class="grid">${items.map((s) => situationCard(s, d.photos, d.favorites.includes(s.id))).join('')}</div>
      </section>`,
    )
    .join('')
}

export function homeView(d: HomeData): string {
  const chips = d.groups
    .map((g) => `<button type="button" class="chip" data-group="${g.id}">${g.emoji} ${escapeHtml(g.title)}</button>`)
    .join('')
  return `<header class="page-header home-header">
      <h1>Шпаргалка GX80</h1>
      <p class="lead">Выбери, что снимаешь, — подскажу, что крутить.</p>
    </header>
    <input class="search" type="search" placeholder="Поиск: вечер, дети, салют, дождь…" value="${escapeHtml(d.query)}" aria-label="Поиск ситуации" />
    <nav class="chips" aria-label="Разделы">${chips}</nav>
    ${shelf('★ Избранное', d.favorites, d)}
    ${shelf('🕘 Недавно смотрели', d.recent, d)}
    <div id="sections">${situationSections(d)}</div>
    <a class="banner" href="${routeHref({ name: 'tool', id: 'wizard' })}">🧭 Не знаешь, какую выбрать? <span>Подобрать ›</span></a>
    <a class="banner" href="${routeHref({ name: 'problems' })}">😕 Фото получилось не так? <span>Разобраться ›</span></a>`
}
