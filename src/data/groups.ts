import type { Group } from './types'

/** Разделы главного экрана, в этом порядке. */
export const groups: readonly Group[] = [
  { id: 'home', title: 'Дома и в помещении', emoji: '🏠' },
  { id: 'outdoor', title: 'Улица и погода', emoji: '🌤️' },
  { id: 'people', title: 'Люди и движение', emoji: '🧑' },
  { id: 'evening', title: 'Закат и ночь', emoji: '🌙' },
  { id: 'video', title: 'Видео', emoji: '🎬', hint: 'Для видео свои правила: выдержка привязана к частоте кадров.' },
]
