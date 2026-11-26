import type { Advice, Setting, Situation, Variant } from '../data/types'

export function mergeSettings(base: readonly Setting[], overrides: readonly Setting[] | undefined): Setting[] {
  if (!overrides || overrides.length === 0) return [...base]
  const byLabel = new Map(overrides.map((o) => [o.label, o]))
  const replaced = base.map((b) => byLabel.get(b.label) ?? b)
  const baseLabels = new Set(base.map((b) => b.label))
  return [...replaced, ...overrides.filter((o) => !baseLabels.has(o.label))]
}

export interface Resolved {
  readonly variant?: Variant
  readonly settings: readonly Setting[]
  readonly tips: readonly Advice[]
}

/** Выбирает вариант ситуации (по умолчанию первый) и собирает итоговые настройки и советы. */
export function resolveVariant(s: Situation, variantId?: string): Resolved {
  const variants = s.variants ?? []
  const variant = variants.find((v) => v.id === variantId) ?? variants[0]
  return {
    variant,
    settings: mergeSettings(s.settings, variant?.settings),
    tips: [...(variant?.tips ?? []), ...s.tweak],
  }
}
