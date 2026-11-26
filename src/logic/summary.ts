import type { Lens, Setting } from '../data/types'
import { pickForLens } from './lens'
import { parseRich } from './rich'

/** Какие строки настроек попадают в короткую выжимку и как их подписать. */
const KEY_ROWS: readonly (readonly [string, string])[] = [
  ['Диафрагма', 'Диафрагма'],
  ['Выдержка', 'Выдержка'],
  ['ISO', 'ISO'],
  ['Баланс белого', 'ББ'],
  ['Компенсация', '±'],
]

const DEFAULT_MAX = 26

/** Убирает разметку и пояснения: «A — приоритет диафрагмы» → «A». */
export function shortValue(text: string, max = DEFAULT_MAX): string {
  const plain = parseRich(text).map((s) => s.text).join('')
  const cut = plain.split(/ — | \(|;/)[0].trim()
  return cut.length > max ? `${cut.slice(0, max - 1).trimEnd()}…` : cut
}

export interface SummaryItem {
  readonly label: string
  readonly value: string
}

export function quickSummary(settings: readonly Setting[], lens: Lens): SummaryItem[] {
  return KEY_ROWS.flatMap(([label, short]) => {
    const row = settings.find((s) => s.label === label)
    return row ? [{ label: short, value: shortValue(pickForLens(row.value, lens)) }] : []
  })
}
