/** Объектив: от светосилы зависят советы. Поменять — в src/data/lens.ts. */
export interface Lens {
  readonly name: string
  readonly wideMm: number
  readonly teleMm: number
  /** Самая открытая диафрагма на широком конце (у кита 12-32 это 3.5). */
  readonly wideAperture: number
  /** Самая открытая диафрагма на длинном конце (у кита 12-32 это 5.6). */
  readonly teleAperture: number
}

/**
 * Текст совета. Строка — один вариант для любого объектива.
 * Объект — `text` для тёмного (китового) объектива и `bright` для светосильного (f/2.8 и светлее).
 * В тексте можно писать {wideAperture} {teleAperture} {wideMm} {teleMm} {lens},
 * термины словаря [[id|подпись]] и **жирный**.
 */
export type Advice = string | { readonly text: string; readonly bright?: string }

export type Tag = 'photo' | 'video' | 'indoor' | 'outdoor' | 'low-light' | 'people' | 'motion' | 'tricky'

export type Difficulty = 'easy' | 'medium' | 'tricky'

export interface Setting {
  readonly label: string
  readonly value: Advice
  readonly note?: Advice
}

export type GroupId = 'home' | 'outdoor' | 'people' | 'evening' | 'video'

export interface Group {
  readonly id: GroupId
  readonly title: string
  readonly emoji: string
  readonly hint?: string
}

/** Вариант той же ситуации: «еле пасмурно», «тучи» и т.д. Настройки с тем же label заменяют базовые. */
export interface Variant {
  readonly id: string
  readonly title: string
  /** Как узнать, что это ваш случай. */
  readonly hint: string
  /** id фото из src/data/photos.json */
  readonly image?: string
  readonly settings?: readonly Setting[]
  readonly tips?: readonly Advice[]
}

/** Схемы света рисуются картинкой-схемой (вид сверху). */
export type SchemeId =
  | 'window-side'
  | 'window-front'
  | 'window-behind'
  | 'lamp-45'
  | 'lamp-bounce'
  | 'rembrandt'
  | 'rim'
  | 'open-shade'
  | 'sun-behind'
  | 'top-down'
  | 'candle'
  | 'flash-fill'

/** Идея: схема света («как поставить свет») или идея кадра («как это может выглядеть»). */
export interface Idea {
  readonly id: string
  readonly kind: 'light' | 'shot'
  readonly title: string
  readonly text: Advice
  readonly image?: string
  readonly scheme?: SchemeId
}

export interface Situation {
  readonly id: string
  readonly group: GroupId
  readonly title: string
  readonly subtitle: string
  readonly emoji: string
  readonly tags: readonly Tag[]
  readonly difficulty: Difficulty
  /** Положение колеса режимов: iA, P, A, S, M. */
  readonly mode: string
  readonly modeWhy: Advice
  readonly settings: readonly Setting[]
  /** Куда нажимать на GX80, по шагам. */
  readonly steps: readonly Advice[]
  /** «Как докрутить»: если X — сделай Y. */
  readonly tweak: readonly Advice[]
  /** Что стоит проверить на своей камере (не уверены в названии пункта меню и т.п.). */
  readonly verify: readonly string[]
  readonly intro?: Advice
  readonly variants?: readonly Variant[]
  readonly ideas?: readonly Idea[]
  /** Обложка карточки на главной (id фото). Если нет — фото первого варианта. */
  readonly cover?: string
}

export interface Photo {
  readonly id: string
  readonly alt: string
  readonly creator: string
  readonly creatorUrl?: string
  readonly license: string
  readonly licenseUrl?: string
  readonly source: string
}

export interface Problem {
  readonly id: string
  readonly title: string
  readonly emoji: string
  readonly why: Advice
  readonly fixes: readonly Advice[]
  readonly related: readonly string[]
  readonly verify?: readonly string[]
}

export interface GlossaryTerm {
  readonly id: string
  readonly term: string
  readonly aka?: readonly string[]
  readonly short: string
  readonly body: string
}
