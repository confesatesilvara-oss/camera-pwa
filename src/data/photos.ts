import type { Photo } from './types'
import raw from './photos.json'

/** Фото со свободными лицензиями (Openverse: Flickr, Wikimedia). Файлы — public/img/<id>.webp. */
export const photos: readonly Photo[] = raw

export function photoSrc(id: string): string {
  return `img/${id}.webp`
}
