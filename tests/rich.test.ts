import { describe, it, expect } from 'vitest'
import { parseRich, richToHtml, escapeHtml } from '../src/logic/rich'

describe('escapeHtml', () => {
  it('escapes dangerous characters', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;')
  })
})

describe('parseRich', () => {
  it('returns a single text segment for plain text', () => {
    expect(parseRich('просто текст')).toEqual([{ kind: 'text', text: 'просто текст' }])
  })
  it('extracts glossary links with label', () => {
    expect(parseRich('Подними [[iso|ISO]] до 1600')).toEqual([
      { kind: 'text', text: 'Подними ' },
      { kind: 'term', id: 'iso', text: 'ISO' },
      { kind: 'text', text: ' до 1600' },
    ])
  })
  it('uses id as label when label is missing', () => {
    expect(parseRich('[[iso]]')).toEqual([{ kind: 'term', id: 'iso', text: 'iso' }])
  })
  it('extracts bold segments', () => {
    expect(parseRich('это **важно**!')).toEqual([
      { kind: 'text', text: 'это ' },
      { kind: 'bold', text: 'важно' },
      { kind: 'text', text: '!' },
    ])
  })
  it('returns empty list for empty string', () => {
    expect(parseRich('')).toEqual([])
  })
})

describe('richToHtml', () => {
  it('renders term links and escapes text', () => {
    expect(richToHtml('<b> [[iso|ISO]] **x**')).toBe(
      '&lt;b&gt; <a class="term" href="#/glossary/iso">ISO</a> <strong>x</strong>',
    )
  })
})

describe('termIds', () => {
  it('lists all referenced glossary ids', async () => {
    const { termIds } = await import('../src/logic/rich')
    expect(termIds('[[iso]] и [[wb|ББ]] и снова [[iso]]')).toEqual(['iso', 'wb', 'iso'])
  })
})
