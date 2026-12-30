import { apiGet } from '@/lib/api/client'
import { requireToken } from '@/lib/auth/session'
import type { Blog } from '@/lib/types'

// Admin list — drafts and published posts alike, newest first. The API resets
// a `limit` above BLOG_PAGE_MAX to 10.
// The Go backend serializes an empty result set as `null`, not `[]`.
export const BLOG_PAGE_MAX = 50

export async function listBlogs(page: number, limit = 10) {
  const token = await requireToken()
  const res = await apiGet<Blog[] | null>('/admin/blogs', { page, limit }, token)
  return { ...res, data: res.data ?? [] }
}

// /admin/blogs/:id takes the Mongo id, not the slug (a slug 400s with
// "invalid id").
export async function getBlogById(id: string) {
  const token = await requireToken()
  return apiGet<Blog>(`/admin/blogs/${id}`, undefined, token)
}
