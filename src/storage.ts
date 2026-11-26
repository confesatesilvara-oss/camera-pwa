import { parseFavorites } from './logic/favorites'

/** Безопасная работа с localStorage: в приватном режиме он может быть недоступен. */
export function loadList(key: string): string[] {
  try {
    return parseFavorites(localStorage.getItem(key))
  } catch {
    return []
  }
}

export function saveList(key: string, list: readonly string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(list))
  } catch {
    // Хранилище недоступно — избранное просто не сохранится между запусками.
  }
}

export function loadString(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function saveString(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Хранилище недоступно — настройка не сохранится между запусками.
  }
}
