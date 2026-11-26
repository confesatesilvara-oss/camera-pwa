import type { Idea, Lens, Photo, Situation } from '../data/types'
import { escapeHtml } from '../logic/rich'
import { routeHref } from '../logic/router'
import { resolveVariant } from '../logic/variant'
import { quickSummary } from '../logic/summary'
import { photoSrc } from '../data/photos'
import { schemeSvg } from './schemes'
import { adv, difficultyBadge, figure, findPhoto, list, pageHeader, verifyBox } from './shared'

function variantPicker(s: Situation, activeId: string | undefined, photos: readonly Photo[]): string {
  if (!s.variants?.length) return ''
  const tiles = s.variants
    .map((v) => {
      const photo = findPhoto(photos, v.image)
      const img = photo ? `<img src="${photoSrc(photo.id)}" alt="" loading="lazy" decoding="async" />` : `<span class="tile-empty">${s.emoji}</span>`
      const active = v.id === activeId
      return `<a class="variant-tile" href="${routeHref({ name: 'situation', id: s.id, variant: v.id })}" aria-current="${active ? 'true' : 'false'}" data-variant="${escapeHtml(v.id)}">
        ${img}<span>${escapeHtml(v.title)}</span>
      </a>`
    })
    .join('')
  return `<section class="variants"><h2>Какой у тебя случай?</h2><div class="variant-row">${tiles}</div></section>`
}

function ideaCard(i: Idea, lens: Lens, photos: readonly Photo[]): string {
  const visual = [i.scheme ? schemeSvg(i.scheme, i.title) : '', figure(findPhoto(photos, i.image), 'photo idea-photo')].join('')
  return `<article class="idea">
    ${visual}
    <h3>${escapeHtml(i.title)}</h3>
    <p>${adv(i.text, lens)}</p>
  </article>`
}

function ideasSection(title: string, ideas: readonly Idea[], lens: Lens, photos: readonly Photo[]): string {
  if (ideas.length === 0) return ''
  return `<section><h2>${title}</h2><div class="ideas">${ideas.map((i) => ideaCard(i, lens, photos)).join('')}</div></section>`
}

function summaryStrip(mode: string, items: readonly { label: string; value: string }[]): string {
  const chips = items.map((i) => `<span class="sum-chip"><small>${escapeHtml(i.label)}</small>${escapeHtml(i.value)}</span>`).join('')
  return `<div class="summary" aria-label="Коротко"><span class="sum-chip sum-mode"><small>Режим</small>${escapeHtml(mode)}</span>${chips}</div>`
}

function relatedSection(related: readonly Situation[]): string {
  const links = related
    .map((r) => `<a class="pill" href="${routeHref({ name: 'situation', id: r.id })}">${r.emoji} ${escapeHtml(r.title)}</a>`)
    .join('')
  return `<section><h2>Что дальше</h2><div class="pills">${links}<a class="pill pill-warn" href="${routeHref({ name: 'problems' })}">😕 Фото вышло не так?</a></div></section>`
}

export interface SituationOptions {
  readonly photos?: readonly Photo[]
  readonly variantId?: string
  readonly favorite?: boolean
  readonly related?: readonly Situation[]
}

export function situationView(s: Situation, lens: Lens, opts: SituationOptions = {}): string {
  const { photos = [], variantId, favorite = false, related = [] } = opts
  const r = resolveVariant(s, variantId)
  const rows = r.settings
    .map(
      (x) => `<div class="row">
        <dt>${escapeHtml(x.label)}</dt>
        <dd>${adv(x.value, lens)}${x.note ? `<small>${adv(x.note, lens)}</small>` : ''}</dd>
      </div>`,
    )
    .join('')
  const v = r.variant
  const hero = v ? `${figure(findPhoto(photos, v.image), 'photo hero')}<p class="variant-hint"><strong>${escapeHtml(v.title)}.</strong> ${escapeHtml(v.hint)}</p>` : ''
  const ideas = s.ideas ?? []
  const star = `<button type="button" class="fav" aria-pressed="${favorite}" data-fav="${escapeHtml(s.id)}" aria-label="${favorite ? 'Убрать из избранного' : 'В избранное'}">${favorite ? '★' : '☆'}</button>`
  return `${pageHeader(`${s.emoji} ${s.title}`, '#/', star)}
    <p class="sub">${escapeHtml(s.subtitle)} ${difficultyBadge(s.difficulty)}</p>
    ${s.intro ? `<p class="intro">${adv(s.intro, lens)}</p>` : ''}
    ${variantPicker(s, v?.id, photos)}
    <div id="variant-body">
    ${hero}
    ${summaryStrip(s.mode, quickSummary(r.settings, lens))}
    <section class="mode-box">
      <div class="mode-dial" aria-label="Колесо режимов">${escapeHtml(s.mode)}</div>
      <p>${adv(s.modeWhy, lens)}</p>
    </section>
    <section><h2>Стартовые настройки</h2><dl class="settings">${rows}</dl></section>
    <section><h2>Куда нажимать на GX80</h2>${list(s.steps, lens, 'ol')}</section>
    <section><h2>Как докрутить</h2>${list(r.tips, lens)}</section>
    </div>
    ${ideasSection('💡 Как поставить свет', ideas.filter((i) => i.kind === 'light'), lens, photos)}
    ${ideasSection('🖼️ Как это может выглядеть', ideas.filter((i) => i.kind === 'shot'), lens, photos)}
    ${verifyBox(s.verify)}
    ${relatedSection(related)}
    <p class="lens-note">Советы для объектива: ${escapeHtml(lens.name)}. <a href="#/about">Другой объектив?</a></p>`
}
