import type { Lens } from './types'

export type LensPreset = Lens & { readonly id: string }

/**
 * Объективы на выбор (меняется в приложении: «Ещё» → «Настройки»).
 * Чтобы добавить свой — допишите строку: фокусные (мм) и самые открытые диафрагмы на концах зума.
 */
export const lenses: readonly LensPreset[] = [
  { id: 'lumix-12-32', name: 'Lumix 12-32 мм f/3.5-5.6 (китовый)', wideMm: 12, teleMm: 32, wideAperture: 3.5, teleAperture: 5.6 },
  { id: 'lumix-14-42', name: 'Lumix 14-42 мм f/3.5-5.6', wideMm: 14, teleMm: 42, wideAperture: 3.5, teleAperture: 5.6 },
  { id: 'lumix-14-140', name: 'Lumix 14-140 мм f/3.5-5.6', wideMm: 14, teleMm: 140, wideAperture: 3.5, teleAperture: 5.6 },
  { id: 'lumix-45-150', name: 'Lumix 45-150 мм f/4-5.6', wideMm: 45, teleMm: 150, wideAperture: 4, teleAperture: 5.6 },
  { id: 'lumix-25-17', name: 'Lumix 25 мм f/1.7 (светосильный)', wideMm: 25, teleMm: 25, wideAperture: 1.7, teleAperture: 1.7 },
  { id: 'lumix-20-17', name: 'Lumix 20 мм f/1.7 (светосильный)', wideMm: 20, teleMm: 20, wideAperture: 1.7, teleAperture: 1.7 },
]

export const DEFAULT_LENS_ID = 'lumix-12-32'

export function lensById(id: string | null | undefined): LensPreset {
  return lenses.find((l) => l.id === id) ?? (lenses.find((l) => l.id === DEFAULT_LENS_ID) as LensPreset)
}
