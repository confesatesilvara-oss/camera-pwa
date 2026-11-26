import { describe, it, expect } from 'vitest'
import { situations } from '../src/data/situations'
import { problems } from '../src/data/problems'
import { glossary } from '../src/data/glossary'
import type { Lens, Situation } from '../src/data/types'
import { homeView, situationSections, coverId, type HomeData } from '../src/views/home'
import { groups } from '../src/data/groups'
import type { Photo } from '../src/data/types'
import { creditsView } from '../src/views/credits'
import { schemeSvg } from '../src/views/schemes'
import type { SchemeId } from '../src/data/types'
import { situationView } from '../src/views/situation'
import { problemView, problemsView } from '../src/views/problems'
import { glossaryItems, glossaryView, termSheet } from '../src/views/glossary'
import { toolsView, checklistView, buttonsView, customModesView } from '../src/views/tools'
import { wizardView } from '../src/views/wizard'
import { exposureView, exposureResult, toSettings, DEFAULT_EXPOSURE } from '../src/views/exposure'
import { lenses } from '../src/data/lens'
import { aboutView } from '../src/views/about'
import { list, verifyBox } from '../src/views/shared'

const kit: Lens = { name: 'Kit', wideMm: 12, teleMm: 32, wideAperture: 3.5, teleAperture: 5.6 }
const fast: Lens = { name: 'Fast', wideMm: 25, teleMm: 25, wideAperture: 1.7, teleAperture: 1.7 }

function dom(html: string): HTMLElement {
  const el = document.createElement('div')
  el.innerHTML = html
  return el
}

const photo: Photo = { id: 'p1', alt: 'алт', creator: 'Автор', creatorUrl: 'https://x.test/a', license: 'CC BY 2.0', licenseUrl: 'https://cc.test', source: 'https://x.test/s' }
const homeData = (over: Partial<HomeData> = {}): HomeData => ({
  items: situations, all: situations, groups, photos: [], favorites: [], recent: [], query: '', ...over,
})

describe('homeView', () => {
  it('renders all groups as sections with all situations (nothing hidden)', () => {
    const el = dom(homeView(homeData()))
    expect(el.querySelectorAll('.card')).toHaveLength(situations.length)
    expect(el.querySelectorAll('section.group')).toHaveLength(groups.length)
    expect(el.querySelectorAll('.chip')).toHaveLength(groups.length)
  })
  it('escapes the query in the search box', () => {
    const el = dom(homeView(homeData({ items: [], query: '"><img>' })))
    expect(el.querySelector('.search ~ img')).toBeNull()
    expect(el.querySelector<HTMLInputElement>('.search')?.value).toBe('"><img>')
  })
  it('shows empty state', () => {
    expect(situationSections(homeData({ items: [] }))).toContain('Ничего не нашлось')
  })
  it('uses short difficulty badges on tiles', () => {
    const el = dom(homeView(homeData()))
    expect(el.querySelector('.card .badge-tricky')?.textContent).toBe('сложно')
  })
  it('shows favorites and recent shelves', () => {
    const el = dom(homeView(homeData({ favorites: ['night'], recent: ['portrait', 'ghost'] })))
    const shelves = el.querySelectorAll('.shelf')
    expect(shelves).toHaveLength(2)
    expect(shelves[0].textContent).toContain('Ночь')
    expect(shelves[1].querySelectorAll('.pill')).toHaveLength(1)
    expect(el.querySelector('.star-on')).not.toBeNull()
  })
  it('uses a cover photo when present', () => {
    const s = situations.find((x) => x.id === 'overcast')!
    const id = coverId(s)!
    const el = dom(homeView(homeData({ photos: [{ ...photo, id }] })))
    expect(el.querySelector(`img.card-cover[src="img/${id}.webp"]`)).not.toBeNull()
    expect(coverId({ ...s, variants: undefined })).toBeUndefined()
  })
})

describe('situationView', () => {
  const s = situations.find((x) => x.id === 'portrait') as Situation
  it('renders mode, settings, steps, tweaks and verify box', () => {
    const el = dom(situationView(s, kit))
    expect(el.querySelector('.mode-dial')?.textContent).toBe('A')
    expect(el.querySelectorAll('.settings .row')).toHaveLength(s.settings.length)
    expect(el.querySelectorAll('ol.list li')).toHaveLength(s.steps.length)
    expect(el.querySelector('.verify')).not.toBeNull()
    expect(el.textContent).toContain('f/5.6')
  })
  it('adapts to a bright lens', () => {
    const text = dom(situationView(s, fast)).textContent ?? ''
    expect(text).toContain('f/1.7')
    expect(text).not.toContain('китового объектива')
  })
  it('links glossary terms', () => {
    const el = dom(situationView(s, kit))
    expect(el.querySelector('a.term[href^="#/glossary/"]')).not.toBeNull()
  })
  it('shows variant picker, selected variant settings and tips', () => {
    const o = situations.find((x) => x.id === 'overcast')!
    const el = dom(situationView(o, kit, { variantId: 'heavy' }))
    expect(el.querySelectorAll('.variant-tile')).toHaveLength(o.variants!.length)
    expect(el.querySelector('.variant-tile[aria-current="true"]')?.getAttribute('data-variant')).toBe('heavy')
    expect(el.querySelector('.variant-hint')?.textContent).toContain('Тяжёлые тучи')
    expect(el.textContent).toContain('драматичное небо')
  })
  it('renders light schemes and shot ideas with photos', () => {
    const p = situations.find((x) => x.id === 'portrait')!
    const close = p.ideas!.find((i) => i.id === 'close')!
    const el = dom(situationView(p, kit, { photos: [{ ...photo, id: close.image! }] }))
    expect(el.querySelectorAll('.idea svg.scheme').length).toBeGreaterThan(0)
    expect(el.querySelector(`.idea img[src="img/${close.image}.webp"]`)).not.toBeNull()
    expect(el.textContent).toContain('Как поставить свет')
  })
  it('shows a quick summary strip and related links', () => {
    const o = situations.find((x) => x.id === 'evening-home')!
    const el = dom(situationView(o, kit, { related: [situations[1]] }))
    const chips = [...el.querySelectorAll('.sum-chip')].map((c) => c.textContent)
    expect(chips[0]).toBe('РежимA')
    expect(chips).toContain('Диафрагмаf/3.5')
    expect(el.querySelectorAll('.pills .pill').length).toBeGreaterThanOrEqual(2)
    expect(el.querySelector('.pill-warn')?.getAttribute('href')).toBe('#/problems')
  })
  it('shows favorite state', () => {
    const p = situations.find((x) => x.id === 'portrait')!
    expect(dom(situationView(p, kit, { favorite: true })).querySelector('.fav')?.getAttribute('aria-pressed')).toBe('true')
    expect(dom(situationView(p, kit)).querySelector('.fav')?.textContent).toBe('☆')
  })
  it('renders intro when present and omits empty verify', () => {
    const night = situations.find((x) => x.id === 'night') as Situation
    expect(dom(situationView(night, kit)).querySelector('.intro')).not.toBeNull()
    const sunny = situations.find((x) => x.id === 'sunny-street') as Situation
    expect(dom(situationView(sunny, kit)).querySelector('.verify')).toBeNull()
    const basics = situations.find((x) => x.id === 'video') as Situation
    expect(dom(situationView(basics, kit)).querySelector('.variants')).toBeNull()
  })
})

describe('problems views', () => {
  it('lists all problems', () => {
    expect(dom(problemsView(problems)).querySelectorAll('.card')).toHaveLength(problems.length)
  })
  it('renders a problem with related situations', () => {
    const p = problems.find((x) => x.id === 'dark')!
    const el = dom(problemView(p, situations, kit))
    expect(el.querySelectorAll('.pill')).toHaveLength(p.related.length)
    expect(el.textContent).toContain('f/3.5')
  })
  it('omits related section when empty', () => {
    const p = problems.find((x) => x.id === 'wont-shoot')!
    expect(dom(problemView(p, situations, kit)).querySelector('.pills')).toBeNull()
  })
})

describe('glossary views', () => {
  it('opens the requested term and fills lens numbers', () => {
    const el = dom(glossaryView(glossary, kit, '', 'aperture'))
    expect(el.querySelector('#term-aperture')?.hasAttribute('open')).toBe(true)
    expect(el.querySelector('#term-aperture')?.textContent).toContain('f/3.5')
  })
  it('shows empty state', () => {
    expect(glossaryItems([], kit)).toContain('нет')
  })
})

describe('aboutView', () => {
  it('describes lens and online state', () => {
    expect(aboutView(kit, { online: true })).toContain('онлайн')
    expect(aboutView(fast, { online: false })).toContain('офлайн')
    expect(aboutView(fast, { online: false })).toContain('светосильный')
  })
})

describe('shared helpers', () => {
  it('list returns empty string for no items', () => {
    expect(list([], kit)).toBe('')
  })
  it('verifyBox escapes text', () => {
    expect(verifyBox(['<b>'])).toContain('&lt;b&gt;')
    expect(verifyBox(undefined)).toBe('')
  })
})

describe('home search extras', () => {
  it('shows matching problems and terms', () => {
    const el = dom(homeView(homeData({ items: [], query: 'шум', foundProblems: [problems[2]], foundTerms: [glossary[0]] })))
    expect(el.querySelector('.pill-warn')?.getAttribute('href')).toBe(`#/problems/${problems[2].id}`)
    expect(el.textContent).toContain('Ещё нашлось')
    expect(el.textContent).not.toContain('Ничего не нашлось')
  })
})

describe('tools views', () => {
  it('lists tools and settings', () => {
    const el = dom(toolsView())
    expect(el.querySelectorAll('.card').length).toBe(6)
    expect(el.querySelector('a[href="#/tools/wizard"]')).not.toBeNull()
  })
  it('renders checklist with checkboxes', () => {
    expect(dom(checklistView()).querySelectorAll('input[type="checkbox"]').length).toBeGreaterThan(8)
  })
  it('renders buttons page with pad scheme and verify box', () => {
    const el = dom(buttonsView())
    expect(el.querySelector('svg.pad')).not.toBeNull()
    expect(el.querySelector('.verify')).not.toBeNull()
  })
  it('renders custom modes with lens numbers', () => {
    const el = dom(customModesView(kit))
    expect(el.textContent).toContain('C1')
    expect(el.textContent).toContain('f/3.5')
  })
})

describe('wizardView', () => {
  it('asks four questions and waits for answers', () => {
    const el = dom(wizardView({ kind: 'photo' }, [], []))
    expect(el.querySelectorAll('.question')).toHaveLength(4)
    expect(el.querySelector('[data-q="kind"][aria-pressed="true"]')?.getAttribute('data-a')).toBe('photo')
    expect(el.textContent).toContain('Ответь на все')
    expect(el.querySelector('[data-reset]')).toBeNull()
  })
  it('shows results or a fallback when complete', () => {
    const done = { kind: 'photo', place: 'indoor', light: 'dark', subject: 'people' } as const
    const el = dom(wizardView(done, [situations[0]], []))
    expect(el.querySelectorAll('.wizard-results .card')).toHaveLength(1)
    expect(el.querySelector('[data-reset]')).not.toBeNull()
    expect(wizardView(done, [], [])).toContain('Точного совпадения нет')
  })
})

describe('exposureView', () => {
  it('renders sliders limited by lens and a preview', () => {
    const el = dom(exposureView(DEFAULT_EXPOSURE, kit))
    expect(el.querySelectorAll('input[type="range"]')).toHaveLength(3)
    expect(el.querySelector('.exp-preview img')).not.toBeNull()
    expect(el.textContent).toContain('f/3.5')
    expect(toSettings({ ...DEFAULT_EXPOSURE, apertureIdx: 99, isoIdx: -5 }, fast)).toMatchObject({ aperture: 16, iso: 200 })
  })
  it('explains dark, bright and risky settings', () => {
    expect(exposureResult({ sceneId: 'lamp', isoIdx: 0, shutterIdx: 0, apertureIdx: 5 }, kit)).toContain('Темно')
    const bright = exposureResult({ sceneId: 'sun', isoIdx: 7, shutterIdx: 12, apertureIdx: 0 }, fast)
    expect(bright).toContain('Пересвет')
    expect(bright).toContain('штатива')
    expect(bright).toContain('Фон размоется')
    const mid = exposureResult({ sceneId: 'nope', isoIdx: 3, shutterIdx: 8, apertureIdx: 1 }, kit)
    expect(mid).toContain('рискованно')
    expect(mid).toContain('терпимо')
    expect(exposureResult({ sceneId: 'sun', isoIdx: 0, shutterIdx: 2, apertureIdx: 3 }, kit)).toContain('Яркость в порядке')
    expect(exposureResult({ sceneId: 'overcast', isoIdx: 0, shutterIdx: 5, apertureIdx: 2 }, kit)).toContain('смажется')
  })
})

describe('termSheet and settings', () => {
  it('renders a term with lens numbers and close controls', () => {
    const t = glossary.find((g) => g.id === 'aperture')!
    const el = dom(termSheet(t, kit))
    expect(el.textContent).toContain('f/3.5')
    expect(el.querySelectorAll('[data-close]')).toHaveLength(2)
  })
  it('shows lens picker and big text toggle', () => {
    const el = dom(aboutView(kit, { online: true, lenses, lensId: 'lumix-25-17', bigText: true }))
    expect(el.querySelector<HTMLSelectElement>('#lens-select')?.value).toBe('lumix-25-17')
    expect(el.querySelector<HTMLInputElement>('#big-text')?.checked).toBe(true)
  })
})

describe('creditsView', () => {
  it('lists photos with safe links only', () => {
    const el = dom(creditsView([photo, { ...photo, id: 'p2', creatorUrl: 'javascript:alert(1)' }]))
    expect(el.querySelectorAll('.credit')).toHaveLength(2)
    expect(el.querySelector('a[href^="javascript"]')).toBeNull()
    expect(el.textContent).toContain('CC BY 2.0')
  })
})

describe('schemeSvg', () => {
  const ids: SchemeId[] = ['window-side', 'window-front', 'window-behind', 'lamp-45', 'lamp-bounce', 'rembrandt', 'rim', 'open-shade', 'sun-behind', 'top-down', 'candle', 'flash-fill']
  it.each(ids)('renders %s', (id) => {
    const el = dom(schemeSvg(id, 'тест'))
    expect(el.querySelector('svg')?.getAttribute('aria-label')).toContain('тест')
  })
})
