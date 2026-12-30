import test from 'node:test'
import assert from 'node:assert/strict'
import { cleanFaqs, moveItem } from './tour-faqs.mjs'

const item = (q = 'Q', a = 'A') => ({ question: { en: q }, answer: { en: a } })

test('trims text and drops blank translations and blank items', () => {
  const rows = [
    { question: { en: ' Q ', mn: ' ' }, answer: { en: 'A', ko: '답' } },
    { question: { en: '' }, answer: {} },
  ]
  assert.deepEqual(cleanFaqs(rows), { faqs: [{ question: { en: 'Q' }, answer: { en: 'A', ko: '답' } }] })
})

test('only known languages and fields are sent', () => {
  const rows = [{ id: 3, question: { en: 'Q', fr: 'x' }, answer: { en: 'A' } }]
  assert.deepEqual(cleanFaqs(rows), { faqs: [item()] })
})

test('English question and answer are required, numbered as in the form', () => {
  assert.match(cleanFaqs([{ question: {}, answer: {} }, { question: { mn: 'А' }, answer: { en: 'A' } }]).error, /^Question 2 needs/)
  assert.match(cleanFaqs([{ question: { en: 'Q' }, answer: { mn: 'Х' } }]).error, /^Question 1 needs/)
})

test('limits', () => {
  assert.equal(cleanFaqs([item('ө'.repeat(200), 'a'.repeat(1000))]).error, undefined)
  assert.match(cleanFaqs([item('q'.repeat(201))]).error, /200/)
  assert.match(cleanFaqs([item('Q', 'a'.repeat(1001))]).error, /1000/)
  assert.equal(cleanFaqs(Array(15).fill(item())).faqs.length, 15)
  assert.match(cleanFaqs(Array(16).fill(item())).error, /at most 15/)
})

test('input that is not a list is an error, never an empty list', () => {
  for (const bad of [undefined, null, {}, 'x']) assert.ok(cleanFaqs(bad).error)
})

test('moveItem swaps neighbours and stops at the ends', () => {
  const list = ['a', 'b', 'c']
  assert.deepEqual(moveItem(list, 1, -1), ['b', 'a', 'c'])
  assert.deepEqual(moveItem(list, 1, 1), ['a', 'c', 'b'])
  assert.equal(moveItem(list, 0, -1), list)
  assert.equal(moveItem(list, 2, 1), list)
})
