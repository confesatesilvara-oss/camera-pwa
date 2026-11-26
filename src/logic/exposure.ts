/** Тренажёр экспозиции: считает, насколько светлым выйдет кадр при выбранных настройках. */
export interface ExposureSettings {
  readonly iso: number
  readonly shutter: number
  readonly aperture: number
}

export interface Scene {
  readonly id: string
  readonly title: string
  /** Яркость сцены в ступенях EV (при ISO 100). Приблизительно. */
  readonly ev: number
  readonly photo: string
}

export const SCENES: readonly Scene[] = [
  { id: 'sun', title: 'Солнечный день', ev: 15, photo: 'sunny-normal' },
  { id: 'overcast', title: 'Пасмурно', ev: 12, photo: 'overcast-normal' },
  { id: 'golden', title: 'Перед закатом', ev: 10, photo: 'sunset-golden' },
  { id: 'room', title: 'Дома, верхний свет', ev: 6, photo: 'home-ceiling' },
  { id: 'lamp', title: 'Дома, одна лампа', ev: 4, photo: 'home-lamp' },
  { id: 'night', title: 'Ночная улица', ev: 3, photo: 'night-street' },
]

export const ISOS: readonly number[] = [200, 400, 800, 1600, 3200, 6400, 12800, 25600]
export const SHUTTERS: readonly number[] = [1 / 4000, 1 / 2000, 1 / 1000, 1 / 500, 1 / 250, 1 / 125, 1 / 60, 1 / 30, 1 / 15, 1 / 8, 1 / 4, 1 / 2, 1, 2]
const APERTURES: readonly number[] = [1.7, 2, 2.8, 3.5, 4, 5.6, 8, 11, 16]

const OK_RANGE = 0.75
/** Длиннее 1/20 с рук уже рискованно даже со стабилизатором. */
const SHAKE_RISK = 1 / 20
const SHAKE_TRIPOD = 1 / 8
const MOTION_SAFE = 1 / 250

export function aperturesFor(widest: number): number[] {
  return [...new Set([widest, ...APERTURES.filter((a) => a > widest)])]
}

export function shutterLabel(t: number): string {
  return t >= 1 ? `${t} с` : `1/${Math.round(1 / t)}`
}

export function settingsEv({ iso, shutter, aperture }: ExposureSettings): number {
  return Math.log2((aperture * aperture) / shutter) - Math.log2(iso / 100)
}

export interface Assessment {
  /** Сколько ступеней до «нормально»: минус — темно, плюс — пересвет. */
  readonly stops: number
  readonly exposure: 'dark' | 'ok' | 'bright'
  readonly shake: 'ok' | 'risk' | 'tripod'
  readonly motionBlur: boolean
  readonly noise: 'clean' | 'some' | 'heavy'
  readonly dof: 'shallow' | 'medium' | 'deep'
}

export function assess(s: ExposureSettings, scene: Scene): Assessment {
  const stops = scene.ev - settingsEv(s)
  return {
    stops,
    exposure: stops < -OK_RANGE ? 'dark' : stops > OK_RANGE ? 'bright' : 'ok',
    shake: s.shutter >= SHAKE_TRIPOD ? 'tripod' : s.shutter >= SHAKE_RISK ? 'risk' : 'ok',
    motionBlur: s.shutter > MOTION_SAFE,
    noise: s.iso <= 800 ? 'clean' : s.iso <= 3200 ? 'some' : 'heavy',
    dof: s.aperture <= 2.8 ? 'shallow' : s.aperture <= 5.6 ? 'medium' : 'deep',
  }
}
