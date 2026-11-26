import './style.css'
import { registerSW } from 'virtual:pwa-register'
import { glossary } from './data/glossary'
import { groups } from './data/groups'
import { lensById, lenses } from './data/lens'
import { photos } from './data/photos'
import { problems } from './data/problems'
import { situations } from './data/situations'
import { ISOS, SHUTTERS, aperturesFor } from './logic/exposure'
import { pushRecent, toggleFavorite } from './logic/favorites'
import { relatedSituations } from './logic/groups'
import { parseRoute, type Route } from './logic/router'
import { filterProblems, filterSituations, searchGlossary } from './logic/search'
import { recommend, type Answers } from './logic/wizard'
import { loadList, loadString, saveList, saveString } from './storage'
import { aboutView } from './views/about'
import { creditsView } from './views/credits'
import { DEFAULT_EXPOSURE, exposureResult, exposureView, type ExposureState } from './views/exposure'
import { glossaryItems, glossaryView, termSheet } from './views/glossary'
import { homeView, situationSections, type HomeData } from './views/home'
import { problemView, problemsView } from './views/problems'
import { situationView } from './views/situation'
import { pageHeader } from './views/shared'
import { buttonsView, checklistView, customModesView, toolsView } from './views/tools'
import { wizardView } from './views/wizard'

const FAV_KEY = 'gx80.favorites'
const RECENT_KEY = 'gx80.recent'
const LENS_KEY = 'gx80.lens'
const BIG_TEXT_KEY = 'gx80.bigText'
const RECENT_LIMIT = 5
const RELATED_LIMIT = 3
const MAX_FOUND_TERMS = 4

interface UiState {
  readonly query: string
  readonly termQuery: string
  readonly favorites: readonly string[]
  readonly recent: readonly string[]
  readonly lensId: string
  readonly bigText: boolean
  readonly wizard: Answers
  readonly exposure: ExposureState
}

let ui: UiState = {
  query: '',
  termQuery: '',
  favorites: loadList(FAV_KEY),
  recent: loadList(RECENT_KEY),
  lensId: lensById(loadString(LENS_KEY)).id,
  bigText: loadString(BIG_TEXT_KEY) === '1',
  wizard: {},
  exposure: DEFAULT_EXPOSURE,
}
let lastPage: string | undefined
const app = document.getElementById('app') as HTMLElement
const sheet = document.getElementById('term-sheet') as HTMLDialogElement

const lens = () => lensById(ui.lensId)
const notFound = `${pageHeader('Не нашлось', '#/')}<p class="lead">Такой страницы нет. <a href="#/">На главную</a></p>`

function homeData(): HomeData {
  return {
    items: filterSituations(situations, ui.query, null),
    all: situations,
    groups,
    photos,
    favorites: ui.favorites,
    recent: ui.recent.filter((id) => !ui.favorites.includes(id)),
    query: ui.query,
    foundProblems: filterProblems(problems, ui.query),
    foundTerms: ui.query.trim() ? searchGlossary(glossary, ui.query).slice(0, MAX_FOUND_TERMS) : [],
  }
}

function toolView(id: string): string {
  switch (id) {
    case 'wizard':
      return wizardView(ui.wizard, recommend(situations, ui.wizard), photos)
    case 'exposure':
      return exposureView(ui.exposure, lens())
    case 'buttons':
      return buttonsView()
    case 'checklist':
      return checklistView()
    case 'custom':
      return customModesView(lens())
    default:
      return notFound
  }
}

function viewFor(route: Route): string {
  switch (route.name) {
    case 'home':
      return homeView(homeData())
    case 'situation': {
      const s = situations.find((x) => x.id === route.id)
      if (!s) return notFound
      return situationView(s, lens(), {
        photos,
        variantId: route.variant,
        favorite: ui.favorites.includes(s.id),
        related: relatedSituations(situations, s, RELATED_LIMIT),
      })
    }
    case 'problems':
      return problemsView(problems)
    case 'problem': {
      const p = problems.find((x) => x.id === route.id)
      return p ? problemView(p, situations, lens()) : notFound
    }
    case 'glossary': {
      const q = route.term ? '' : ui.termQuery
      return glossaryView(searchGlossary(glossary, q), lens(), q, route.term)
    }
    case 'tools':
      return toolsView()
    case 'tool':
      return toolView(route.id)
    case 'about':
      return aboutView(lens(), { online: navigator.onLine, lenses, lensId: ui.lensId, bigText: ui.bigText })
    case 'credits':
      return creditsView(photos)
    default:
      return notFound
  }
}

function tabOf(route: Route): string {
  if (route.name === 'problem') return 'problems'
  if (route.name === 'situation') return 'home'
  if (route.name === 'credits' || route.name === 'about' || route.name === 'tool') return 'tools'
  return route.name
}

function bindHome(): void {
  const box = app.querySelector<HTMLElement>('#sections')
  app.querySelector<HTMLInputElement>('.search')?.addEventListener('input', (e) => {
    ui = { ...ui, query: (e.target as HTMLInputElement).value }
    if (box) box.innerHTML = situationSections(homeData())
  })
  app.querySelectorAll<HTMLButtonElement>('.chip[data-group]').forEach((btn) =>
    btn.addEventListener('click', () => {
      document.getElementById(`group-${btn.dataset.group}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }),
  )
}

function bindSituation(id: string): void {
  app.querySelector<HTMLButtonElement>('.fav')?.addEventListener('click', () => {
    ui = { ...ui, favorites: toggleFavorite(ui.favorites, id) }
    saveList(FAV_KEY, ui.favorites)
    render()
  })
  app.querySelector('.variant-tile[aria-current="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' })
}

function bindGlossary(openId?: string): void {
  const box = app.querySelector<HTMLElement>('#terms')
  app.querySelector<HTMLInputElement>('.search')?.addEventListener('input', (e) => {
    ui = { ...ui, termQuery: (e.target as HTMLInputElement).value }
    if (box) box.innerHTML = glossaryItems(searchGlossary(glossary, ui.termQuery), lens())
  })
  if (openId) document.getElementById(`term-${openId}`)?.scrollIntoView({ block: 'center' })
}

function bindWizard(): void {
  app.querySelectorAll<HTMLButtonElement>('[data-q]').forEach((btn) =>
    btn.addEventListener('click', () => {
      ui = { ...ui, wizard: { ...ui.wizard, [btn.dataset.q as string]: btn.dataset.a } }
      render()
    }),
  )
  app.querySelector('[data-reset]')?.addEventListener('click', () => {
    ui = { ...ui, wizard: {} }
    render()
  })
}

function bindExposure(): void {
  const out = app.querySelector<HTMLElement>('#exp-out')
  const limits: Record<string, number> = {
    isoIdx: ISOS.length,
    shutterIdx: SHUTTERS.length,
    apertureIdx: aperturesFor(lens().wideAperture).length,
  }
  app.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach((input) =>
    input.addEventListener('input', () => {
      if (!(input.name in limits)) return
      const value = Math.min(Math.max(Number(input.value) || 0, 0), limits[input.name] - 1)
      ui = { ...ui, exposure: { ...ui.exposure, [input.name]: value } }
      if (out) out.innerHTML = exposureResult(ui.exposure, lens())
    }),
  )
  app.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((btn) =>
    btn.addEventListener('click', () => {
      ui = { ...ui, exposure: { ...ui.exposure, sceneId: btn.dataset.scene as string } }
      render()
    }),
  )
}

function bindAbout(): void {
  app.querySelector<HTMLSelectElement>('#lens-select')?.addEventListener('change', (e) => {
    ui = { ...ui, lensId: lensById((e.target as HTMLSelectElement).value).id, exposure: DEFAULT_EXPOSURE }
    saveString(LENS_KEY, ui.lensId)
    render()
  })
  app.querySelector<HTMLInputElement>('#big-text')?.addEventListener('change', (e) => {
    ui = { ...ui, bigText: (e.target as HTMLInputElement).checked }
    saveString(BIG_TEXT_KEY, ui.bigText ? '1' : '0')
    applyTextSize()
  })
}

function applyTextSize(): void {
  document.documentElement.classList.toggle('big-text', ui.bigText)
}

/** Термины из карточек открываются в окошке поверх страницы, а не уводят в словарик. */
function bindTermSheet(): void {
  app.addEventListener('click', (e) => {
    const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a.term')
    if (!link || parseRoute(location.hash).name === 'glossary') return
    const id = parseRoute(link.getAttribute('href') ?? '')
    const term = id.name === 'glossary' ? glossary.find((t) => t.id === id.term) : undefined
    if (!term || typeof sheet.showModal !== 'function') return
    e.preventDefault()
    sheet.innerHTML = termSheet(term, lens())
    sheet.showModal()
  })
  sheet.addEventListener('click', (e) => {
    const target = e.target as HTMLElement
    if (target === sheet || target.closest('[data-close]')) sheet.close()
  })
}

function pageKey(route: Route): string {
  return 'id' in route ? `${route.name}:${route.id}` : route.name
}

function render(): void {
  const route = parseRoute(location.hash)
  const key = pageKey(route)
  const samePage = key === lastPage
  const scrollY = window.scrollY
  if (sheet.open) sheet.close()
  app.innerHTML = viewFor(route)
  document.querySelectorAll<HTMLAnchorElement>('.tabbar a').forEach((a) => {
    a.setAttribute('aria-current', a.dataset.tab === tabOf(route) ? 'page' : 'false')
  })
  if (route.name === 'home') bindHome()
  if (route.name === 'glossary') bindGlossary(route.term)
  if (route.name === 'about') bindAbout()
  if (route.name === 'tool' && route.id === 'wizard') bindWizard()
  if (route.name === 'tool' && route.id === 'exposure') bindExposure()
  if (route.name === 'situation') {
    bindSituation(route.id)
    if (!samePage) {
      ui = { ...ui, recent: pushRecent(ui.recent, route.id, RECENT_LIMIT) }
      saveList(RECENT_KEY, ui.recent)
    }
  }
  lastPage = key
  if (samePage) window.scrollTo(0, scrollY)
  else if (!(route.name === 'glossary' && route.term)) window.scrollTo(0, 0)
}

applyTextSize()
bindTermSheet()
window.addEventListener('hashchange', render)
window.addEventListener('online', render)
window.addEventListener('offline', render)
render()
registerSW({ immediate: true })
