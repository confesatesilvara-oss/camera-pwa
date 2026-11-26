/** Мини-разметка контента: [[id|подпись]] — ссылка на словарь, **текст** — жирный. */
export type RichSegment =
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'bold'; readonly text: string }
  | { readonly kind: 'term'; readonly id: string; readonly text: string }

const TOKEN = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\*\*(.+?)\*\*/g

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function parseRich(input: string): RichSegment[] {
  const out: RichSegment[] = []
  let last = 0
  for (const m of input.matchAll(TOKEN)) {
    const start = m.index ?? 0
    if (start > last) out.push({ kind: 'text', text: input.slice(last, start) })
    if (m[1] !== undefined) out.push({ kind: 'term', id: m[1], text: m[2] ?? m[1] })
    else out.push({ kind: 'bold', text: m[3] })
    last = start + m[0].length
  }
  if (last < input.length) out.push({ kind: 'text', text: input.slice(last) })
  return out
}

export function richToHtml(input: string): string {
  return parseRich(input)
    .map((seg) => {
      if (seg.kind === 'term')
        return `<a class="term" href="#/glossary/${encodeURIComponent(seg.id)}">${escapeHtml(seg.text)}</a>`
      if (seg.kind === 'bold') return `<strong>${escapeHtml(seg.text)}</strong>`
      return escapeHtml(seg.text)
    })
    .join('')
}

export function termIds(input: string): string[] {
  return parseRich(input).flatMap((seg) => (seg.kind === 'term' ? [seg.id] : []))
}
