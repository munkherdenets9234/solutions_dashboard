import type { Blog, Destination } from './types'

export interface FilterOption {
  value: string
  label: string
}
type RawParam = string | string[] | undefined
interface Meta {
  total: number
  page: number
  limit: number
}

export const MAX_RECORDS: number
export const MAX_QUERY: number
export const TOUR_DURATIONS: FilterOption[]
export const TOUR_STATUSES: FilterOption[]
export const BLOG_STATUSES: FilterOption[]
export function firstParam(value: RawParam): string | undefined
export function pageParam(value: RawParam): number
export function queryParam(value: RawParam): string | undefined
export function choiceParam(value: RawParam, options: FilterOption[]): string | undefined
export function distinctOptions(values: (string | undefined)[]): FilterOption[]
export function filterTours(
  tours: Destination[],
  filters: { q?: string; duration?: string; region?: string; status?: string }
): Destination[]
export function filterBlogs(blogs: Blog[], filters: { q?: string; status?: string; category?: string }): Blog[]
export function paginate<T>(rows: T[], page: number, limit: number): { data: T[]; meta: Meta }
export function loadAllRecords<T>(
  loadPage: (page: number, limit: number) => Promise<{ data: T[]; meta?: Meta }>,
  pageSize: number
): Promise<{ data: T[]; total: number }>
