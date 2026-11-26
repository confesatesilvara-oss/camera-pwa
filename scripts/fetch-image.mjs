// Скачать и сжать фото: node scripts/fetch-image.mjs <slot-id> <image-url>
// Сырой файл кладётся в отдельную пустую папку scripts/.raw/<slot>/, результат — public/img/<slot>.webp (до 800px, webp).
import { mkdirSync, writeFileSync, statSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'

const [slot, src] = process.argv.slice(2)
if (!/^[a-z0-9-]+$/.test(slot ?? '') || !/^https:\/\//.test(src ?? '')) {
  console.error('usage: <slot-id> <https-url>'); process.exit(1)
}
const rawDir = join('scripts', '.raw', slot)
rmSync(rawDir, { recursive: true, force: true })
mkdirSync(rawDir, { recursive: true })
const res = await fetch(src, { headers: { 'User-Agent': 'camera-pwa-image-fetch/1.0' } })
if (!res.ok) { console.error('HTTP', res.status); process.exit(1) }
const raw = join(rawDir, 'source.bin')
writeFileSync(raw, Buffer.from(await res.arrayBuffer()))
const out = join('public', 'img', `${slot}.webp`)
const info = await sharp(raw).rotate().resize({ width: 800, height: 800, fit: 'inside', withoutEnlargement: true }).webp({ quality: 62 }).toFile(out)
console.log(JSON.stringify({ out, width: info.width, height: info.height, kb: Math.round(statSync(out).size / 1024) }))
