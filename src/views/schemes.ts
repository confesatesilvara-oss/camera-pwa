import type { SchemeId } from '../data/types'

/**
 * Схемы света «вид сверху»: человек в центре, камера внизу, источник света — где указано.
 * Рисуются inline-SVG, цвета берутся из CSS-переменных темы.
 */
type Light =
  | { readonly kind: 'window'; readonly x: number; readonly y: number; readonly w: number; readonly h: number }
  | { readonly kind: 'lamp' | 'sun' | 'candle' | 'flash'; readonly x: number; readonly y: number }
  | { readonly kind: 'reflector'; readonly x: number; readonly y: number; readonly w: number; readonly h: number }

interface Spec {
  readonly lights: readonly Light[]
  readonly rays: readonly (readonly [number, number])[]
  readonly labels: readonly (readonly [number, number, string])[]
  readonly shade?: boolean
  readonly table?: boolean
}

const PERSON: readonly [number, number] = [120, 70]
const CAMERA: readonly [number, number] = [120, 150]

const SPECS: Record<SchemeId, Spec> = {
  'window-side': {
    lights: [{ kind: 'window', x: 6, y: 62, w: 8, h: 80 }],
    rays: [[14, 85], [14, 125]],
    labels: [[20, 30, 'окно сбоку-спереди, ~45°']],
  },
  'window-front': {
    lights: [{ kind: 'window', x: 40, y: 172, w: 160, h: 8 }],
    rays: [[70, 172], [170, 172]],
    labels: [[40, 166, 'окно за фотографом']],
  },
  'window-behind': {
    lights: [{ kind: 'window', x: 60, y: 6, w: 120, h: 8 }],
    rays: [[90, 14], [150, 14]],
    labels: [[66, 30, 'окно за объектом'], [150, 120, 'белый лист']],
    shade: false,
  },
  'lamp-45': {
    lights: [{ kind: 'lamp', x: 52, y: 118 }],
    rays: [[52, 118]],
    labels: [[16, 142, 'лампа под 45°']],
  },
  'lamp-bounce': {
    lights: [{ kind: 'lamp', x: 52, y: 70 }, { kind: 'reflector', x: 6, y: 30, w: 8, h: 80 }],
    rays: [[14, 50], [14, 90]],
    labels: [[34, 100, 'лампа → в стену'], [20, 22, 'светлая стена']],
  },
  rembrandt: {
    lights: [{ kind: 'lamp', x: 58, y: 108 }],
    rays: [[58, 108]],
    labels: [[16, 134, 'лампа под 45°'], [16, 146, 'и выше лица ↑']],
  },
  rim: {
    lights: [{ kind: 'lamp', x: 168, y: 18 }],
    rays: [[168, 18]],
    labels: [[176, 50, 'свет'], [176, 62, 'сзади']],
  },
  'open-shade': {
    lights: [{ kind: 'sun', x: 30, y: 18 }],
    rays: [],
    labels: [[150, 32, 'тень дерева'], [12, 172, 'светлая улица — сюда смотрит лицо']],
    shade: true,
  },
  'sun-behind': {
    lights: [{ kind: 'sun', x: 120, y: 16 }, { kind: 'reflector', x: 30, y: 100, w: 36, h: 6 }],
    rays: [[120, 16]],
    labels: [[138, 20, 'солнце за спиной'], [8, 120, 'отражатель']],
  },
  'top-down': {
    lights: [{ kind: 'window', x: 6, y: 30, w: 8, h: 80 }],
    rays: [[14, 60]],
    labels: [[150, 140, 'камера сверху'], [22, 124, 'окно сбоку']],
    table: true,
  },
  candle: {
    lights: [{ kind: 'candle', x: 106, y: 100 }],
    rays: [[106, 100]],
    labels: [[16, 112, 'свеча / гирлянда'], [16, 124, '30–50 см от лица']],
  },
  'flash-fill': {
    lights: [{ kind: 'sun', x: 120, y: 16 }, { kind: 'flash', x: 120, y: 138 }],
    rays: [[120, 16], [120, 138]],
    labels: [[138, 20, 'яркий фон'], [140, 134, 'вспышка']],
  },
}

function lightSvg(l: Light): string {
  switch (l.kind) {
    case 'window':
      return `<rect x="${l.x}" y="${l.y}" width="${l.w}" height="${l.h}" rx="2" class="s-window"/>`
    case 'reflector':
      return `<rect x="${l.x}" y="${l.y}" width="${l.w}" height="${l.h}" rx="2" class="s-reflector"/>`
    case 'sun':
      return `<circle cx="${l.x}" cy="${l.y}" r="9" class="s-sun"/><circle cx="${l.x}" cy="${l.y}" r="14" class="s-glow"/>`
    case 'candle':
      return `<path d="M${l.x} ${l.y - 9} q5 6 0 10 q-5 -4 0 -10z" class="s-sun"/><rect x="${l.x - 2}" y="${l.y + 1}" width="4" height="8" class="s-reflector"/>`
    case 'flash':
      return `<path d="M${l.x - 4} ${l.y - 6} l8 0 l-3 5 l5 0 l-9 9 l2 -6 l-5 0z" class="s-sun"/>`
    default:
      return `<circle cx="${l.x}" cy="${l.y}" r="8" class="s-sun"/><circle cx="${l.x}" cy="${l.y}" r="13" class="s-glow"/>`
  }
}

export function schemeSvg(id: SchemeId, title: string): string {
  const spec = SPECS[id]
  const [px, py] = PERSON
  const [cx, cy] = CAMERA
  const rays = spec.rays
    .map(([x, y]) => `<line x1="${x}" y1="${y}" x2="${px}" y2="${py}" class="s-ray"/>`)
    .join('')
  const labels = spec.labels.map(([x, y, t]) => `<text x="${x}" y="${y}" class="s-label">${t}</text>`).join('')
  const shade = spec.shade ? `<ellipse cx="${px + 10}" cy="${py - 14}" rx="62" ry="44" class="s-shade"/>` : ''
  const subject = spec.table
    ? `<rect x="${px - 34}" y="${py - 24}" width="68" height="48" rx="6" class="s-table"/><circle cx="${px}" cy="${py}" r="14" class="s-plate"/>`
    : `<ellipse cx="${px}" cy="${py + 4}" rx="20" ry="11" class="s-body"/><circle cx="${px}" cy="${py}" r="9" class="s-head"/><path d="M${px - 4} ${py + 7} l4 5 l4 -5" class="s-nose"/>`
  const camera = `<rect x="${cx - 13}" y="${cy - 8}" width="26" height="16" rx="3" class="s-camera"/><circle cx="${cx}" cy="${cy - 1}" r="5" class="s-lens"/><line x1="${cx}" y1="${cy - 10}" x2="${px}" y2="${py + 18}" class="s-view"/>`
  return `<svg class="scheme" viewBox="0 0 240 180" role="img" aria-label="Схема света: ${title}">
    <rect x="1" y="1" width="238" height="178" rx="10" class="s-room"/>
    ${shade}${rays}${spec.lights.map(lightSvg).join('')}${subject}${camera}${labels}
  </svg>`
}
