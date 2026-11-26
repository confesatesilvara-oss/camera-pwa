import type { Advice, Difficulty, Lens, Photo } from '../data/types'
import { photoSrc } from '../data/photos'
import { pickForLens } from '../logic/lens'
import { escapeHtml, richToHtml } from '../logic/rich'

/** Совет → безопасный HTML с учётом объектива и разметки. */
export function adv(a: Advice, lens: Lens): string {
  return richToHtml(pickForLens(a, lens))
}

export function list(items: readonly Advice[], lens: Lens, tag: 'ul' | 'ol' = 'ul'): string {
  if (items.length === 0) return ''
  return `<${tag} class="list">${items.map((i) => `<li>${adv(i, lens)}</li>`).join('')}</${tag}>`
}

export function verifyBox(items: readonly string[] | undefined): string {
  if (!items || items.length === 0) return ''
  return `<aside class="verify">
    <h3>⚠️ Проверить на своей камере</h3>
    <ul>${items.map((v) => `<li>${escapeHtml(v)}</li>`).join('')}</ul>
  </aside>`
}

const DIFFICULTY: Record<Difficulty, string> = {
  easy: 'просто',
  medium: 'средне',
  tricky: 'сложно: как подступиться',
}

export function difficultyBadge(d: Difficulty, short = false): string {
  const text = short ? DIFFICULTY[d].split(':')[0] : DIFFICULTY[d]
  return `<span class="badge badge-${d}">${text}</span>`
}

export function pageHeader(title: string, backHref?: string, extra = ''): string {
  const back = backHref ? `<a class="back" href="${backHref}" aria-label="Назад">‹</a>` : ''
  return `<header class="page-header">${back}<h1>${escapeHtml(title)}</h1>${extra}</header>`
}

/** Фото с подписью автора. Пустая строка, если фото не найдено. */
export function figure(photo: Photo | undefined, className = 'photo'): string {
  if (!photo) return ''
  return `<figure class="${className}">
    <img src="${photoSrc(photo.id)}" alt="${escapeHtml(photo.alt)}" loading="lazy" decoding="async" />
    <figcaption>Фото: ${escapeHtml(photo.creator)}, ${escapeHtml(photo.license)} · <a href="#/credits">источник</a></figcaption>
  </figure>`
}

export function findPhoto(photos: readonly Photo[], id: string | undefined): Photo | undefined {
  return id ? photos.find((p) => p.id === id) : undefined
}
