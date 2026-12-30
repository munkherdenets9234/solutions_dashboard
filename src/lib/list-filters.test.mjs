import test from 'node:test'
import assert from 'node:assert/strict'
import {
  BLOG_STATUSES,
  MAX_QUERY,
  TOUR_DURATIONS,
  choiceParam,
  distinctOptions,
  filterBlogs,
  filterTours,
  loadAllRecords,
  pageParam,
  paginate,
  queryParam,
} from './list-filters.mjs'

const TOURS = [
  { name: 'Gobi Classic', region: 'Gobi', duration_days: 5, is_active: true },
  { name: 'Taiga Ride', region: 'north', duration_days: 6, is_active: false },
  { name: 'Grand Gobi', region: ' gobi', duration_days: 10, is_active: true },
  { name: 'Festival', region: 'west', duration_days: 11, is_active: true },
  { name: 'Custom', is_active: true },
]
const names = (filters) => filterTours(TOURS, filters).map((t) => t.name)

test('tours: no filter keeps every tour', () => {
  assert.equal(filterTours(TOURS, {}).length, TOURS.length)
})

test('tours: name search ignores case', () => {
  assert.deepEqual(names({ q: 'gObI' }), ['Gobi Classic', 'Grand Gobi'])
})

test('tours: duration ranges include their edges and skip tours without a duration', () => {
  assert.deepEqual(names({ duration: '1-5' }), ['Gobi Classic'])
  assert.deepEqual(names({ duration: '6-10' }), ['Taiga Ride', 'Grand Gobi'])
  assert.deepEqual(names({ duration: '11+' }), ['Festival'])
})

test('tours: region, status and combined filters', () => {
  assert.deepEqual(names({ region: 'gobi' }), ['Gobi Classic', 'Grand Gobi'])
  assert.deepEqual(names({ status: 'inactive' }), ['Taiga Ride'])
  assert.deepEqual(names({ status: 'active', region: 'gobi', duration: '6-10', q: 'grand' }), ['Grand Gobi'])
})

const BLOGS = [
  { title: { en: 'Naadam 2027', mn: 'Наадам 2027' }, status: 'published', category: 'Festivals' },
  { title: { en: 'Visa guide' }, status: 'draft', category: 'Planning' },
  { title: { mn: 'Говь' }, status: 'draft' },
]
const titles = (filters) => filterBlogs(BLOGS, filters).map((b) => b.title.en ?? b.title.mn)

test('blogs: title search covers every language', () => {
  assert.deepEqual(titles({ q: 'наадам' }), ['Naadam 2027'])
  assert.deepEqual(titles({ q: 'visa' }), ['Visa guide'])
})

test('blogs: status and category', () => {
  assert.deepEqual(titles({ status: 'draft' }), ['Visa guide', 'Говь'])
  assert.deepEqual(titles({ category: 'festivals' }), ['Naadam 2027'])
  assert.deepEqual(titles({ status: 'draft', category: 'festivals' }), [])
})

test('options: case and space variants are one option, blanks are dropped', () => {
  assert.deepEqual(distinctOptions(TOURS.map((t) => t.region)), [
    { value: 'gobi', label: 'Gobi' },
    { value: 'north', label: 'north' },
    { value: 'west', label: 'west' },
  ])
})

test('params: unknown, repeated and oversized values', () => {
  assert.equal(choiceParam('11+', TOUR_DURATIONS), '11+')
  assert.equal(choiceParam('99', TOUR_DURATIONS), undefined)
  assert.equal(choiceParam(['draft', 'published'], BLOG_STATUSES), 'draft')
  assert.equal(queryParam('  '), undefined)
  assert.equal(queryParam('x'.repeat(500)).length, MAX_QUERY)
  for (const bad of [undefined, '', '0', '-3', 'abc', 'Infinity']) assert.equal(pageParam(bad), 1, String(bad))
  assert.equal(pageParam('3'), 3)
})

test('paginate: slices, and clamps a page past the end', () => {
  const rows = Array.from({ length: 23 }, (_, i) => i)
  assert.deepEqual(paginate(rows, 3, 10), { data: [20, 21, 22], meta: { total: 23, page: 3, limit: 10 } })
  assert.equal(paginate(rows, 9, 10).meta.page, 3)
  assert.deepEqual(paginate([], 4, 10), { data: [], meta: { total: 0, page: 1, limit: 10 } })
})

function fakeList(total, calls = []) {
  return async (page, limit) => {
    calls.push(page)
    const start = (page - 1) * limit
    const data = Array.from({ length: Math.max(0, Math.min(limit, total - start)) }, (_, i) => start + i)
    return { data, meta: { total, page, limit } }
  }
}

test('loadAllRecords: reads every page in order', async () => {
  const calls = []
  const res = await loadAllRecords(fakeList(230, calls), 100)
  assert.deepEqual(calls, [1, 2, 3])
  assert.deepEqual(res.data, Array.from({ length: 230 }, (_, i) => i))
})

test('loadAllRecords: stops at 500 and reports the real total', async () => {
  const calls = []
  const res = await loadAllRecords(fakeList(720, calls), 50)
  assert.equal(calls.length, 10)
  assert.equal(res.data.length, 500)
  assert.equal(res.total, 720)
})

test('loadAllRecords: an empty list is one request', async () => {
  const calls = []
  assert.deepEqual(await loadAllRecords(fakeList(0, calls), 100), { data: [], total: 0 })
  assert.deepEqual(calls, [1])
})
