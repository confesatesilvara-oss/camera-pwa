import type { Lens } from '../data/types'
import { photoSrc } from '../data/photos'
import { formatAperture } from '../logic/lens'
import { ISOS, SCENES, SHUTTERS, aperturesFor, assess, shutterLabel, type Assessment, type ExposureSettings } from '../logic/exposure'
import { pageHeader } from './shared'

export interface ExposureState {
  readonly sceneId: string
  readonly isoIdx: number
  readonly shutterIdx: number
  readonly apertureIdx: number
}

export const DEFAULT_EXPOSURE: ExposureState = { sceneId: 'room', isoIdx: 3, shutterIdx: 6, apertureIdx: 0 }

const clampIdx = (i: number, len: number): number => Math.min(Math.max(i, 0), len - 1)

export function toSettings(state: ExposureState, lens: Lens): ExposureSettings {
  const apertures = aperturesFor(lens.wideAperture)
  return {
    iso: ISOS[clampIdx(state.isoIdx, ISOS.length)],
    shutter: SHUTTERS[clampIdx(state.shutterIdx, SHUTTERS.length)],
    aperture: apertures[clampIdx(state.apertureIdx, apertures.length)],
  }
}

function verdicts(a: Assessment): string[] {
  const n = Math.abs(a.stops).toFixed(1)
  const exposure =
    a.exposure === 'ok'
      ? '✅ Яркость в порядке.'
      : a.exposure === 'dark'
        ? `🌑 Темно: не хватает примерно ${n} ступени света. Открой диафрагму, удлини выдержку или подними ISO.`
        : `⬜ Пересвет: лишние ${n} ступени. Короче выдержка, меньше ISO или прикрой диафрагму.`
  const shake =
    a.shake === 'tripod'
      ? '📷 Выдержка очень длинная — только со штатива или опоры.'
      : a.shake === 'risk'
        ? '🤚 С рук рискованно: упрись и замри, иначе будет смаз.'
        : a.motionBlur
          ? '🏃 Неподвижное выйдет резким, но бегущий ребёнок смажется (нужно 1/250 и короче).'
          : '✅ Движение заморозится.'
  const noise = a.noise === 'clean' ? '✅ Шума почти нет.' : a.noise === 'some' ? '🌫️ Шум заметен, но терпимо.' : '🌫️ Шумно — ISO очень высокое.'
  const dof = a.dof === 'shallow' ? '🎯 Фон размоется, в резкости мало — фокусируйся точно.' : a.dof === 'medium' ? '🎯 Фон слегка размыт.' : '🏞️ В резкости почти всё.'
  return [exposure, shake, noise, dof]
}

export function exposureResult(state: ExposureState, lens: Lens): string {
  const scene = SCENES.find((s) => s.id === state.sceneId) ?? SCENES[0]
  const settings = toSettings(state, lens)
  const a = assess(settings, scene)
  const brightness = Math.min(Math.max(2 ** a.stops, 0.06), 5).toFixed(2)
  const blur = a.shake === 'tripod' ? 4 : a.shake === 'risk' ? 1.5 : 0
  const grain = a.noise === 'heavy' ? 0.5 : a.noise === 'some' ? 0.22 : 0
  return `<div class="exp-preview">
      <img src="${photoSrc(scene.photo)}" alt="Пример: ${scene.title}" style="filter:brightness(${brightness}) blur(${blur}px)" />
      <span class="grain" style="opacity:${grain}"></span>
    </div>
    <p class="exp-values"><strong>ISO ${settings.iso}</strong> · <strong>${shutterLabel(settings.shutter)}</strong> · <strong>${formatAperture(settings.aperture)}</strong></p>
    <ul class="list verdicts">${verdicts(a).map((v) => `<li>${v}</li>`).join('')}</ul>`
}

function slider(name: string, label: string, max: number, value: number, hint: string): string {
  return `<label class="slider"><span>${label}<small>${hint}</small></span>
    <input type="range" name="${name}" min="0" max="${max}" step="1" value="${clampIdx(value, max + 1)}" /></label>`
}

export function exposureView(state: ExposureState, lens: Lens): string {
  const scenes = SCENES.map((s) => `<button type="button" class="chip" data-scene="${s.id}" aria-pressed="${s.id === state.sceneId}">${s.title}</button>`).join('')
  const apertures = aperturesFor(lens.wideAperture)
  return `${pageHeader('🎚️ Тренажёр', '#/tools')}
    <p class="lead">Выбери, где снимаешь, и крути ползунки. Картинка покажет, что получится. Это упрощённая модель — чтобы почувствовать связь, а не точный расчёт.</p>
    <div class="chips chips-wrap">${scenes}</div>
    <div id="exp-out">${exposureResult(state, lens)}</div>
    ${slider('isoIdx', 'ISO', ISOS.length - 1, state.isoIdx, 'вправо — светлее, но шумнее')}
    ${slider('shutterIdx', 'Выдержка', SHUTTERS.length - 1, state.shutterIdx, 'вправо — длиннее: светлее, но смаз')}
    ${slider('apertureIdx', 'Диафрагма', apertures.length - 1, state.apertureIdx, `вправо — закрываем: темнее, резче вглубь. Минимум у объектива — ${formatAperture(lens.wideAperture)}`)}`
}
