// Сохранить выбранный кандидат и записать автора: node scripts/pick.mjs <slot> <candidates.txt> <index> "<alt по-русски>"
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const [slot, file, index, alt] = process.argv.slice(2)
const c = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).find((x) => x.i === Number(index))
if (!c) throw new Error('candidate not found')
console.log(execFileSync('node', ['scripts/fetch-image.mjs', slot, c.url], { encoding: 'utf8' }).trim())
const out = 'scripts/credits-D.json'
const list = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : []
const license = c.license.replace(/^(\S+)/, (m) => (m === 'cc0' ? 'CC0' : m === 'pdm' ? 'Public Domain' : `CC ${m.toUpperCase()}`))
const entry = { id: slot, alt, creator: c.creator || 'неизвестен', creatorUrl: c.creator_url ?? undefined, license, licenseUrl: c.license_url, source: c.source }
writeFileSync(out, JSON.stringify([...list.filter((x) => x.id !== slot), entry], null, 2) + '\n')
