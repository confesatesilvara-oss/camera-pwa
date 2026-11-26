import type { Lens } from '../data/types'
import type { LensPreset } from '../data/lens'
import { formatAperture, isBrightLens } from '../logic/lens'
import { escapeHtml } from '../logic/rich'
import { pageHeader } from './shared'

export interface AboutOptions {
  readonly online: boolean
  readonly lenses?: readonly LensPreset[]
  readonly lensId?: string
  readonly bigText?: boolean
}

export function aboutView(lens: Lens, { online, lenses = [], lensId, bigText = false }: AboutOptions): string {
  const options = lenses.map((l) => `<option value="${escapeHtml(l.id)}"${l.id === lensId ? ' selected' : ''}>${escapeHtml(l.name)}</option>`).join('')
  const picker = lenses.length
    ? `<label class="field"><span>Мой объектив</span><select id="lens-select">${options}</select></label>
       <label class="field field-row"><input type="checkbox" id="big-text"${bigText ? ' checked' : ''} /><span>Крупный текст</span></label>`
    : ''
  return `${pageHeader('Настройки', '#/tools')}
    <section>${picker}</section>
    <section class="mode-box">
      <p><strong>Объектив:</strong> ${escapeHtml(lens.name)}<br/>
      Самая открытая диафрагма: ${formatAperture(lens.wideAperture)} на ${lens.wideMm} мм, ${formatAperture(lens.teleAperture)} на ${lens.teleMm} мм.
      ${isBrightLens(lens) ? 'Объектив светосильный.' : 'Объектив «тёмный» — в карточках это учтено.'}</p>
    </section>
    <section>
      <h2>Как пользоваться</h2>
      <ul class="list">
        <li>Карточка даёт <strong>хорошую стартовую точку</strong>, а не идеальные цифры. Сделай кадр, посмотри и докрути по подсказкам.</li>
        <li>Пометка ⚠️ — пункт, который стоит сверить с камерой: названия меню могут отличаться в зависимости от прошивки.</li>
        <li>Две самые частые ситуации можно сохранить в режим C на колесе камеры.</li>
      </ul>
    </section>
    <section>
      <h2>Без интернета</h2>
      <p>Сейчас: ${online ? '🟢 онлайн' : '📴 офлайн'}. После первого открытия шпаргалка работает и без сети.</p>
      <p>Поставить на экран «Домой»: на iPhone — Safari → «Поделиться» → «На экран Домой»; на Android — Chrome → меню ⋮ → «Установить приложение».</p>
    </section>
    <section>
      <h2>Фото</h2>
      <p>Примеры снимков — из открытых источников по свободным лицензиям. <a href="#/credits">Авторы и лицензии ›</a></p>
    </section>`
}
