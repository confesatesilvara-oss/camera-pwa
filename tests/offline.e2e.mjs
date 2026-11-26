// E2E-проверка офлайна: npm run build && npm run preview, затем node tests/offline.e2e.mjs
import { chromium } from 'playwright-core'

const URL = process.env.APP_URL ?? 'http://localhost:4173/'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true })
const page = await ctx.newPage()
try {
  await page.goto(URL)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await ctx.setOffline(true)
  const checks = []
  for (const hash of ['#/', '#/s/motion', '#/problems/blurry', '#/glossary/iso', '#/tools', '#/tools/checklist', '#/tools/custom', '#/tools/buttons']) {
    await page.goto(URL + hash)
    await page.waitForSelector('h1')
    checks.push(`${hash} → ${await page.textContent('h1')}`)
  }
  await page.goto(URL + '#/s/overcast/heavy')
  await page.waitForSelector('.hero img')
  const loaded = await page.$eval('.hero img', (img) => img.decode().then(() => img.naturalWidth > 0).catch(() => false))
  checks.push(`фото офлайн: ${loaded ? 'загрузилось' : 'НЕ загрузилось'}`)
  if (!loaded) throw new Error('photo not cached')
  await page.goto(URL + '#/s/evening-home')
  await page.click('a.term')
  await page.waitForSelector('dialog#term-sheet[open] h2')
  checks.push(`окошко термина: ${await page.textContent('dialog#term-sheet h2')}`)
  await page.click('dialog#term-sheet button[data-close]')
  if (!page.url().includes('#/s/evening-home')) throw new Error('term click navigated away')
  await page.goto(URL + '#/tools/wizard')
  for (const [q, a] of [['kind', 'photo'], ['place', 'indoor'], ['light', 'dark'], ['subject', 'people']]) await page.click(`[data-q="${q}"][data-a="${a}"]`)
  checks.push(`помощник: ${(await page.textContent('.wizard-results .card-title'))?.trim()}`)
  await page.goto(URL + '#/tools/exposure')
  await page.fill('input[name="isoIdx"]', '7')
  checks.push(`тренажёр: ${(await page.textContent('.exp-values'))?.trim()}`)
  await page.goto(URL + '#/about')
  await page.selectOption('#lens-select', 'lumix-25-17')
  await page.goto(URL + '#/s/portrait')
  checks.push(`объектив 25/1.7 в карточке: ${(await page.textContent('.summary'))?.includes('f/1.7') ? 'да' : 'НЕТ'}`)
  await page.goto(URL + '#/about')
  await page.waitForSelector('h1')
  checks.push(`статус: ${(await page.textContent('main'))?.includes('офлайн') ? 'офлайн' : 'онлайн'}`)
  await page.screenshot({ path: process.env.SHOT ?? 'offline.png' })
  console.log('OFFLINE OK\n' + checks.join('\n'))
} catch (e) {
  console.error('OFFLINE FAIL', e)
  process.exitCode = 1
} finally {
  await browser.close()
}
