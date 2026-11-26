import type { Photo, Situation } from '../data/types'
import type { Answers } from '../logic/wizard'
import { isComplete } from '../logic/wizard'
import { situationCard } from './home'
import { pageHeader } from './shared'

interface Question {
  readonly key: keyof Answers
  readonly title: string
  readonly options: readonly (readonly [string, string])[]
}

export const QUESTIONS: readonly Question[] = [
  { key: 'kind', title: 'Что снимаешь?', options: [['photo', '📷 Фото'], ['video', '🎬 Видео']] },
  { key: 'place', title: 'Где?', options: [['indoor', '🏠 В помещении'], ['outdoor', '🌳 На улице']] },
  { key: 'light', title: 'Сколько света?', options: [['bright', '☀️ Светло'], ['dim', '🌥️ Так себе'], ['dark', '🌙 Темно']] },
  { key: 'subject', title: 'Кого или что?', options: [['people', '🧑 Людей, спокойно'], ['motion', '🏃 Что-то быстрое'], ['scene', '🏞️ Вид или предмет']] },
]

export function wizardView(answers: Answers, results: readonly Situation[], photos: readonly Photo[]): string {
  const questions = QUESTIONS.map(
    (q) => `<section class="question"><h2>${q.title}</h2><div class="options">${q.options
      .map(([value, label]) => `<button type="button" class="chip" data-q="${q.key}" data-a="${value}" aria-pressed="${answers[q.key] === value}">${label}</button>`)
      .join('')}</div></section>`,
  ).join('')
  const done = isComplete(answers)
  const out = !done
    ? '<p class="empty">Ответь на все четыре вопроса — и я подскажу карточку.</p>'
    : results.length === 0
      ? '<p class="empty">Точного совпадения нет — посмотри раздел «Ситуации».</p>'
      : `<h2>Тебе подойдёт</h2><div class="grid wizard-results">${results.map((s) => situationCard(s, photos)).join('')}</div>`
  return `${pageHeader('🧭 Подобрать ситуацию', '#/tools')}${questions}<section id="wizard-out" class="group">${out}</section>
    ${done ? '<p><button type="button" class="chip" data-reset>Начать заново</button></p>' : ''}`
}
