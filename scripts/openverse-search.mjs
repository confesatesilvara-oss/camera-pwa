// Поиск фото со свободной лицензией: node scripts/openverse-search.mjs "query" [page]
const [q, page = '1'] = process.argv.slice(2)
const url = new URL('https://api.openverse.org/v1/images/')
url.search = new URLSearchParams({ q, page, page_size: '20', license: 'cc0,pdm,by,by-sa,by-nc,by-nc-sa', mature: 'false' }).toString()
const res = await fetch(url)
if (!res.ok) { console.error('HTTP', res.status); process.exit(1) }
const data = await res.json()
for (const r of data.results) {
  console.log(JSON.stringify({ url: r.url, thumb: r.thumbnail, title: r.title, creator: r.creator, creator_url: r.creator_url, license: `${r.license} ${r.license_version ?? ''}`.trim(), license_url: r.license_url, source: r.foreign_landing_url, w: r.width, h: r.height }))
}
