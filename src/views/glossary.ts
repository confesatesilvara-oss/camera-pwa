import type { GlossaryTerm, Lens } from '../data/types'
import { applyLens } from '../logic/lens'
import { escapeHtml, richToHtml } from '../logic/rich'

export function glossaryItems(terms: readonly GlossaryTerm[], lens: Lens, openId?: string): string {
  if (terms.length === 0) return '<p class="empty">Такого термина пока нет.</p>'
  return terms
    .map((t) => {
      const aka = t.aka?.length ? `<span class="aka">${escapeHtml(t.aka.join(', '))}</span>` : ''
      return `<details class="term-item" id="term-${escapeHtml(t.id)}"${t.id === openId ? ' open' : ''}>
        <summary><span class="term-name">${escapeHtml(t.term)}</span>${aka}<span class="term-short">${richToHtml(applyLens(t.short, lens))}</span></summary>
        <p>${richToHtml(applyLens(t.body, lens))}</p>
      </details>`
    })
    .join('')
}

export function glossaryView(terms: readonly GlossaryTerm[], lens: Lens, query: string, openId?: string): string {
  return `<header class="page-header"><h1>Словарик</h1></header>
    <p class="lead">Термины простыми словами. Нажми, чтобы раскрыть.</p>
    <input class="search" type="search" placeholder="Поиск: ISO, выдержка…" value="${escapeHtml(query)}" aria-label="Поиск термина" />
    <div id="terms">${glossaryItems(terms, lens, openId)}</div>`
}

/** Содержимое всплывающего окошка с термином (открывается поверх карточки). */
export function termSheet(t: GlossaryTerm, lens: Lens): string {
  return `<h2>${escapeHtml(t.term)}</h2>
    <p class="term-short">${richToHtml(applyLens(t.short, lens))}</p>
    <p>${richToHtml(applyLens(t.body, lens))}</p>
    <div class="sheet-actions"><a class="pill" href="#/glossary/${encodeURIComponent(t.id)}" data-close>Открыть в словарике</a><button type="button" class="chip" data-close>Закрыть</button></div>`
}
