import type { Lens, Problem, Situation } from '../data/types'
import { escapeHtml } from '../logic/rich'
import { routeHref } from '../logic/router'
import { adv, list, pageHeader, verifyBox } from './shared'

export function problemsView(items: readonly Problem[]): string {
  const cards = items
    .map(
      (p) => `<a class="card card-row" href="${routeHref({ name: 'problem', id: p.id })}">
        <span class="card-emoji" aria-hidden="true">${p.emoji}</span>
        <span class="card-title">${escapeHtml(p.title)}</span>
      </a>`,
    )
    .join('')
  return `${pageHeader('Что пошло не так?')}
    <p class="lead">Выбери, что не понравилось в снимке.</p>
    <div class="grid">${cards}</div>`
}

export function problemView(p: Problem, situations: readonly Situation[], lens: Lens): string {
  const related = situations.filter((s) => p.related.includes(s.id))
  const links = related
    .map((s) => `<a class="pill" href="${routeHref({ name: 'situation', id: s.id })}">${s.emoji} ${escapeHtml(s.title)}</a>`)
    .join('')
  return `${pageHeader(`${p.emoji} ${p.title}`, '#/problems')}
    <section class="mode-box"><p><strong>Почему так:</strong> ${adv(p.why, lens)}</p></section>
    <section><h2>Что поправить</h2>${list(p.fixes, lens)}</section>
    ${links ? `<section><h2>Смотри также</h2><div class="pills">${links}</div></section>` : ''}
    ${verifyBox(p.verify)}`
}
