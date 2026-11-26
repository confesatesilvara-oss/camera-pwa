import type { Advice, Lens } from '../data/types'

/** Светосильным считаем объектив, у которого диафрагма открывается до f/2.8 или сильнее. */
const BRIGHT_LIMIT = 2.8

export function formatAperture(f: number): string {
  return `f/${f}`
}

export function isBrightLens(lens: Lens): boolean {
  return lens.wideAperture <= BRIGHT_LIMIT
}

export function applyLens(text: string, lens: Lens): string {
  const values: Record<string, string> = {
    wideAperture: formatAperture(lens.wideAperture),
    teleAperture: formatAperture(lens.teleAperture),
    wideMm: String(lens.wideMm),
    teleMm: String(lens.teleMm),
    lens: lens.name,
  }
  return text.replace(/\{(\w+)\}/g, (whole, key: string) => values[key] ?? whole)
}

export function pickForLens(advice: Advice, lens: Lens): string {
  if (typeof advice === 'string') return applyLens(advice, lens)
  const chosen = isBrightLens(lens) && advice.bright ? advice.bright : advice.text
  return applyLens(chosen, lens)
}
