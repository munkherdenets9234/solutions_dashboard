import type { Faq } from './types'

export const FAQ_MAX_ITEMS: number
export const FAQ_QUESTION_MAX: number
export const FAQ_ANSWER_MAX: number
export function cleanFaqs(rows: unknown): { faqs: Faq[]; error?: undefined } | { faqs?: undefined; error: string }
export function moveItem<T>(list: T[], i: number, dir: -1 | 1): T[]
