// Сетка превью кандидатов: node scripts/preview-candidates.mjs "query" <out.jpg> [page]
// Печатает JSON строк с индексами; превью качаются в отдельную папку рядом с out.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import sharp from 'sharp'

const [q, out, page = '1'] = process.argv.slice(2)
const url = new URL('https://api.openverse.org/v1/images/')
url.search = new URLSearchParams({ q, page, page_size: '12', license: 'cc0,pdm,by,by-sa,by-nc,by-nc-sa', mature: 'false' }).toString()
const data = await (await fetch(url)).json()
const dir = join(dirname(out), 'cand-raw')
mkdirSync(dir, { recursive: true })
const tiles = []
for (const [i, r] of data.results.entries()) {
  try {
    const res = await fetch(r.thumbnail)
    if (!res.ok) continue
    const f = join(dir, `${i}.bin`)
    writeFileSync(f, Buffer.from(await res.arrayBuffer()))
    const img = await sharp(f).resize(240, 180, { fit: 'cover' }).toBuffer()
    const lbl = Buffer.from(`<svg width="40" height="24"><rect width="40" height="24" fill="#000"/><text x="6" y="18" font-size="16" fill="#ff0" font-family="Arial">${i}</text></svg>`)
    tiles.push({ input: img, left: (tiles.length / 2 % 4) * 240, top: Math.floor(tiles.length / 2 / 4) * 180 }, { input: lbl, left: (tiles.length / 2 % 4) * 240, top: Math.floor(tiles.length / 2 / 4) * 180 })
    console.log(JSON.stringify({ i, url: r.url, title: r.title, creator: r.creator, creator_url: r.creator_url, license: `${r.license} ${r.license_version ?? ''}`.trim(), license_url: r.license_url, source: r.foreign_landing_url }))
  } catch { /* пропустить битое превью */ }
}
await sharp({ create: { width: 960, height: 540, channels: 3, background: '#222' } }).composite(tiles).jpeg({ quality: 75 }).toFile(out)
