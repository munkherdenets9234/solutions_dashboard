import Link from 'next/link'
import { BLOG_PAGE_MAX, listBlogs } from '@/lib/data/blogs'
import { DataTable, type Column } from '@/components/admin/DataTable'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { ErrorNotice } from '@/components/admin/ErrorNotice'
import { ListFilterForm } from '@/components/admin/ListFilterForm'
import { buttonClass } from '@/components/admin/form'
import { safeLoad } from '@/lib/api/safe'
import {
  BLOG_STATUSES,
  MAX_RECORDS,
  choiceParam,
  distinctOptions,
  filterBlogs,
  loadAllRecords,
  pageParam,
  paginate,
  queryParam,
} from '@/lib/list-filters.mjs'
import { localeText, type Blog } from '@/lib/types'

const PAGE_SIZE = 10

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const result = await safeLoad(() => loadAllRecords(listBlogs, BLOG_PAGE_MAX))
  if (!result.ok) return <ErrorNotice message={result.message} />
  const { data: posts, total } = result.data

  const categories = distinctOptions(posts.map((b) => b.category))
  const filters = {
    q: queryParam(sp.q),
    status: choiceParam(sp.status, BLOG_STATUSES),
    category: choiceParam(sp.category, categories),
  }
  const filtered = Object.values(filters).some(Boolean)
  const { data, meta } = paginate(filterBlogs(posts, filters), pageParam(sp.page), PAGE_SIZE)

  const columns: Column<Blog>[] = [
    { header: 'Title', render: (b) => <span className="font-semibold">{localeText(b.title)}</span> },
    { header: 'Category', render: (b) => b.category ?? '—' },
    { header: 'Date', render: (b) => b.date ?? '—' },
    { header: 'Status', render: (b) => <StatusBadge status={b.status} /> },
    { header: 'Last edited by', render: (b) => (b.lastEditedBy ?? '—') },
    {
      header: '',
      align: 'right',
      render: (b) => (
        <Link href={`/blog/${b.id}/edit`} className="text-xs font-semibold text-body hover:underline">
          Edit
        </Link>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Blog</h1>
          <p className="text-[13px] text-body mt-1">
            Drafts and published posts. A new post is a draft until you publish it from its edit page.
          </p>
          {total > MAX_RECORDS ? (
            <p className="text-[13px] text-body mt-1">Only the newest {MAX_RECORDS} of {total} posts are listed.</p>
          ) : null}
        </div>
        <Link href="/blog/new" className={buttonClass}>
          + New post
        </Link>
      </div>

      <ListFilterForm
        basePath="/blog"
        q={filters.q}
        searchLabel="Search by title"
        selects={[
          { name: 'status', label: 'Status', allLabel: 'Published and drafts', value: filters.status, options: BLOG_STATUSES },
          { name: 'category', label: 'Category', allLabel: 'All categories', value: filters.category, options: categories },
        ]}
      />

      <DataTable
        columns={columns}
        rows={data}
        getRowKey={(b) => b.id}
        meta={meta}
        basePath="/blog"
        query={filters}
        emptyMessage={filtered ? 'No posts match these filters.' : 'No posts yet.'}
      />
    </div>
  )
}
