/** Избранное и недавние: чистые функции. Хранение в localStorage — в main.ts. */
export function parseFavorites(raw: string | null): string[] {
  if (!raw) return []
  try {
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) return []
    return [...new Set(data.filter((x): x is string => typeof x === 'string'))]
  } catch {
    return []
  }
}

export function toggleFavorite(list: readonly string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
}

export function pushRecent(list: readonly string[], id: string, limit: number): string[] {
  return [id, ...list.filter((x) => x !== id)].slice(0, limit)
}
