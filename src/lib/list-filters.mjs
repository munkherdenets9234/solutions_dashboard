// Pure filter logic behind the Tours and Blog lists. Plain JS so `node --test`
// can run it without a build step (see list-filters.test.mjs).

// The API has no search on these lists and caps `limit` per request, so a list
// is read in full up to this many records and filtered in memory.
export const MAX_RECORDS = 500
export const MAX_QUERY = 100

export const TOUR_DURATIONS = [
  { value: '1-5', label: '1–5 days', min: 1, max: 5 },
  { value: '6-10', label: '6–10 days', min: 6, max: 10 },
  { value: '11+', label: '11+ days', min: 11, max: Infinity },
]
export const TOUR_STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
]
export const BLOG_STATUSES = [
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
]

// A repeated query param arrives as string[]; take the first, ignore the rest.
export function firstParam(value) {
  const x = Array.isArray(value) ? value[0] : value
  return typeof x === 'string' ? x : undefined
}

export function pageParam(value) {
  const n = Math.floor(Number(firstParam(value)))
  return Number.isFinite(n) && n > 1 ? n : 1
}

export function queryParam(value) {
  return firstParam(value)?.trim().slice(0, MAX_QUERY) || undefined
}

// The param if it is one of the options, else undefined: an unknown value in
// the address is ignored, so the form always shows the filter that applies.
export function choiceParam(value, options) {
  const x = firstParam(value)
  return options.some((o) => o.value === x) ? x : undefined
}

const norm = (s) => (s ?? '').trim().toLowerCase()

// Distinct non-blank values as options, sorted. Free-text values that differ
// only in case or outer spaces are one option, labelled as first seen.
export function distinctOptions(values) {
  const seen = new Map()
  for (const v of values) {
    const key = norm(v)
    if (key && !seen.has(key)) seen.set(key, v.trim())
  }
  return [...seen].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label))
}

export function filterTours(tours, { q, duration, region, status }) {
  const needle = norm(q)
  const range = TOUR_DURATIONS.find((d) => d.value === duration)
  return tours.filter((t) => {
    if (needle && !norm(t.name).includes(needle)) return false
    if (range && !(t.duration_days >= range.min && t.duration_days <= range.max)) return false
    if (region && norm(t.region) !== region) return false
    if (status && (t.is_active === false ? 'inactive' : 'active') !== status) return false
    return true
  })
}

// The title matches in any language.
export function filterBlogs(blogs, { q, status, category }) {
  const needle = norm(q)
  return blogs.filter((b) => {
    if (needle && !Object.values(b.title ?? {}).some((title) => norm(title).includes(needle))) return false
    if (status && b.status !== status) return false
    if (category && norm(b.category) !== category) return false
    return true
  })
}

// One page of rows. A page past the end shows the last page.
export function paginate(rows, page, limit) {
  const lastPage = Math.max(1, Math.ceil(rows.length / limit))
  const current = Math.min(page, lastPage)
  return { data: rows.slice((current - 1) * limit, current * limit), meta: { total: rows.length, page: current, limit } }
}

// Reads a paged list in full, up to MAX_RECORDS. `total` is the server's count,
// so a caller can tell when records were left out.
export async function loadAllRecords(loadPage, pageSize) {
  const first = await loadPage(1, pageSize)
  const total = first.meta?.total ?? first.data.length
  const pages = Math.ceil(Math.min(total, MAX_RECORDS) / pageSize)
  const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, i) => loadPage(i + 2, pageSize)))
  return { data: [first, ...rest].flatMap((r) => r.data).slice(0, MAX_RECORDS), total }
}
