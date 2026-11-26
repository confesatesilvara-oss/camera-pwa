import type { Lens } from '../data/types'
import { buttons, buttonsVerify, checklists, customPresets, customSteps, customVerify, tools } from '../data/tools'
import { applyLens } from '../logic/lens'
import { escapeHtml, richToHtml } from '../logic/rich'
import { routeHref } from '../logic/router'
import { pageHeader, verifyBox } from './shared'

export function toolsView(): string {
  const cards = tools
    .map(
      (t) => `<a class="card card-row" href="${routeHref({ name: 'tool', id: t.id })}">
        <span class="card-emoji" aria-hidden="true">${t.emoji}</span>
        <span class="card-body"><span class="card-title">${escapeHtml(t.title)}</span><span class="card-sub">${escapeHtml(t.text)}</span></span>
      </a>`,
    )
    .join('')
  return `${pageHeader('Ещё')}
    <p class="lead">Инструменты, которые помогают разобраться.</p>
    <div class="grid">${cards}
      <a class="card card-row" href="#/about"><span class="card-emoji" aria-hidden="true">⚙️</span>
        <span class="card-body"><span class="card-title">Настройки и о шпаргалке</span><span class="card-sub">Объектив, размер текста, авторы фото.</span></span></a>
    </div>`
}

export function checklistView(): string {
  const blocks = checklists
    .map(
      (c) => `<section><h2>${escapeHtml(c.title)}</h2><ul class="checks">${c.items
        .map((i) => `<li><label><input type="checkbox" /><span>${escapeHtml(i)}</span></label></li>`)
        .join('')}</ul></section>`,
    )
    .join('')
  return `${pageHeader('✅ Чек-лист', '#/tools')}
    <p class="lead">Отмечай галочками. При следующем открытии список снова чистый.</p>${blocks}`
}

const PAD = `<svg class="scheme pad" viewBox="0 0 240 200" role="img" aria-label="Крестовина GX80: вверх ISO, вправо баланс белого, влево режим фокуса, вниз протяжка">
  <rect x="1" y="1" width="238" height="198" rx="10" class="s-room"/>
  <circle cx="120" cy="100" r="62" class="pad-ring"/>
  <circle cx="120" cy="100" r="24" class="pad-center"/>
  <text x="120" y="97" text-anchor="middle" class="pad-key">MENU</text>
  <text x="120" y="110" text-anchor="middle" class="pad-key">SET</text>
  <text x="120" y="58" text-anchor="middle" class="pad-dir">▲ ISO</text>
  <text x="120" y="152" text-anchor="middle" class="pad-dir">▼ протяжка</text>
  <text x="74" y="104" text-anchor="middle" class="pad-dir">◀ AF</text>
  <text x="166" y="104" text-anchor="middle" class="pad-dir">WB ▶</text>
  <text x="120" y="22" text-anchor="middle" class="s-label">чувствительность</text>
  <text x="120" y="188" text-anchor="middle" class="s-label">один кадр / серия / таймер / 4K</text>
  <text x="26" y="100" text-anchor="middle" class="s-label">куда</text>
  <text x="26" y="112" text-anchor="middle" class="s-label">фокус</text>
  <text x="214" y="100" text-anchor="middle" class="s-label">цвет</text>
  <text x="214" y="112" text-anchor="middle" class="s-label">света</text>
</svg>`

export function buttonsView(): string {
  const rows = buttons.map((b) => `<div class="row"><dt>${escapeHtml(b.name)}</dt><dd>${escapeHtml(b.text)}</dd></div>`).join('')
  return `${pageHeader('🎛️ Кнопки GX80', '#/tools')}
    <p class="lead">Крестовина на задней панели — четыре самые нужные кнопки.</p>
    <div class="idea">${PAD}</div>
    <section><h2>Остальное</h2><dl class="settings settings-wide">${rows}</dl></section>
    ${verifyBox(buttonsVerify)}`
}

export function customModesView(lens: Lens): string {
  const presets = customPresets
    .map(
      (p) => `<article class="idea">
        <h3><span class="mode-chip">${p.slot}</span> ${escapeHtml(p.title)}</h3>
        <p class="card-sub">${escapeHtml(p.why)}</p>
        <ul class="list">${p.settings.map((s) => `<li>${escapeHtml(applyLens(s, lens))}</li>`).join('')}</ul>
      </article>`,
    )
    .join('')
  return `${pageHeader('💾 Свои режимы C', '#/tools')}
    <p class="lead">Камера умеет запоминать наборы настроек. Один поворот колеса на C — и всё выставлено.</p>
    <section><h2>Что сохранить</h2><div class="ideas">${presets}</div></section>
    <section><h2>Как сохранить</h2><ol class="list">${customSteps.map((s) => `<li>${richToHtml(s)}</li>`).join('')}</ol></section>
    ${verifyBox(customVerify)}`
}
