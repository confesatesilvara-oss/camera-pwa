import type { Situation } from '../types'
import { eveningSituations } from './evening'
import { homeSituations } from './home'
import { outdoorSituations } from './outdoor'
import { peopleSituations } from './people'
import { videoSituations } from './video'

/**
 * Все ситуации. Чтобы добавить новую — скопируйте карточку в файле нужного раздела и поменяйте текст.
 * Разметка: [[id|подпись]] — ссылка на словарь, **жирный**, {wideAperture} и т.п. — цифры объектива.
 * `verify` — то, в чём мы не уверены на 100% для GX80: покажется пометкой «проверить на камере».
 */
export const situations: readonly Situation[] = [
  ...homeSituations,
  ...outdoorSituations,
  ...peopleSituations,
  ...eveningSituations,
  ...videoSituations,
]
