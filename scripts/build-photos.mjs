// Собирает scripts/credits-*.json в src/data/photos.json (только фото, у которых есть файл).
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'

const files = readdirSync('scripts').filter((f) => /^credits-.*\.json$/.test(f))
const all = [...files].reverse().flatMap((f) => JSON.parse(readFileSync(`scripts/${f}`, 'utf8')))
const seen = new Set()
const photos = all
  .filter((p) => existsSync(`public/img/${p.id}.webp`))
  .filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)))
  .map(({ id, alt, creator, creatorUrl, license, licenseUrl, source }) => ({ id, alt, creator, creatorUrl, license, licenseUrl, source }))
  .sort((a, b) => a.id.localeCompare(b.id))
writeFileSync('src/data/photos.json', JSON.stringify(photos, null, 2) + '\n')
console.log(`photos: ${photos.length} (from ${files.join(', ') || 'no files'})`)
