// Limits and clean-up for a tour's questions and answers. Shared by the form
// (to explain a problem before saving) and the server action. The backend
// enforces the same limits (internal/service/destination_faqs.go).

export const FAQ_MAX_ITEMS = 15
export const FAQ_QUESTION_MAX = 200
export const FAQ_ANSWER_MAX = 1000

const LANGS = ['en', 'mn', 'ko']

function cleanText(map) {
  const out = {}
  for (const lang of LANGS) {
    const text = typeof map?.[lang] === 'string' ? map[lang].trim() : ''
    if (text) out[lang] = text
  }
  return out
}

const isBlank = (map) => Object.keys(map).length === 0
const tooLong = (map, max) => Object.values(map).some((text) => [...text].length > max)

// Returns { faqs } ready to send, or { error } naming the first problem.
// Items left completely empty are dropped; numbering follows the form.
export function cleanFaqs(rows) {
  if (!Array.isArray(rows)) return { error: 'The questions and answers could not be read. Reload the page and try again.' }
  const faqs = []
  for (const [i, row] of rows.entries()) {
    const question = cleanText(row?.question)
    const answer = cleanText(row?.answer)
    if (isBlank(question) && isBlank(answer)) continue
    if (!question.en || !answer.en) return { error: `Question ${i + 1} needs an English question and an English answer.` }
    if (tooLong(question, FAQ_QUESTION_MAX)) return { error: `Question ${i + 1} is longer than ${FAQ_QUESTION_MAX} characters.` }
    if (tooLong(answer, FAQ_ANSWER_MAX)) return { error: `The answer to question ${i + 1} is longer than ${FAQ_ANSWER_MAX} characters.` }
    faqs.push({ question, answer })
  }
  if (faqs.length > FAQ_MAX_ITEMS) return { error: `A tour can have at most ${FAQ_MAX_ITEMS} questions.` }
  return { faqs }
}

// Swaps an item with its neighbour; returns the same list at either end.
export function moveItem(list, i, dir) {
  const j = i + dir
  if (j < 0 || j >= list.length) return list
  const next = [...list]
  ;[next[i], next[j]] = [next[j], next[i]]
  return next
}
