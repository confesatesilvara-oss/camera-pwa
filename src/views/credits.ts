import type { Photo } from '../data/types'
import { photoSrc } from '../data/photos'
import { escapeHtml } from '../logic/rich'
import { pageHeader } from './shared'

function link(url: string | undefined, text: string): string {
  return url && /^https?:\/\//.test(url) ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(text)}</a>` : escapeHtml(text)
}

export function creditsView(photos: readonly Photo[]): string {
  const rows = photos
    .map(
      (p) => `<li class="credit">
        <img src="${photoSrc(p.id)}" alt="" loading="lazy" decoding="async" />
        <span>${escapeHtml(p.alt)}<br/><small>${link(p.creatorUrl, p.creator)} · ${link(p.licenseUrl, p.license)} · ${link(p.source, 'оригинал')}</small></span>
      </li>`,
    )
    .join('')
  return `${pageHeader('Авторы фото', '#/about')}
    <p class="lead">Фото взяты из открытых источников (Openverse: Flickr, Wikimedia Commons) по свободным лицензиям Creative Commons. Спасибо авторам!</p>
    <ul class="credits">${rows}</ul>`
}
