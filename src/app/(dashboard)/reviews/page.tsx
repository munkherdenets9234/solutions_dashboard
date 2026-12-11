import Link from 'next/link'
import { listReviews } from '@/lib/data/reviews'
import { DataTable, type Column } from '@/components/admin/DataTable'
import { ErrorNotice } from '@/components/admin/ErrorNotice'
import { buttonClass } from '@/components/admin/form'
import { safeLoad } from '@/lib/api/safe'
import { ReviewHiddenToggle } from '@/components/admin/ReviewHiddenToggle'
import { SourceBadge } from '@/components/admin/SourceBadge'
import { localeText, type Review, type ReviewSource } from '@/lib/types'

const SOURCE_FILTERS: { value: ReviewSource | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'website', label: 'Website' },
  { value: 'tripadvisor', label: 'TripAdvisor' },
  { value: 'google', label: 'Google' },
  { value: 'other', label: 'Other' },
]

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; tour?: string; source?: string }>
}) {
  const { page: pageParam, tour, source: sourceParam } = await searchParams
  const source = SOURCE_FILTERS.find((f) => f.value && f.value === sourceParam)?.value || undefined
  const page = Math.max(1, Number(pageParam) || 1)
  const result = await safeLoad(() => listReviews(page, 10, { tour, source }))
  if (!result.ok) return <ErrorNotice message={result.message} />
  const { data, meta } = result.data

  const columns: Column<Review>[] = [
    { header: 'Rating', render: (r) => <span className="font-semibold">{'★'.repeat(r.star)}</span> },
    { header: 'Review', render: (r) => <span className="line-clamp-2">{localeText(r.review)}</span> },
    {
      header: 'Source',
      render: (r) => (
        <span className="flex flex-col items-start gap-1">
          <SourceBadge source={r.source} />
          {r.hidden ? <span className="text-[10.5px] font-semibold text-body">Hidden</span> : null}
          {r.google_removed ? <span className="text-[10.5px] font-semibold text-body">Removed on Google</span> : null}
        </span>
      ),
    },
    {
      header: 'Customer',
      render: (r) => (
        <span className="flex items-center gap-2">
          {r.google_reviewer_photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={r.google_reviewer_photo_url} alt="" width={24} height={24} referrerPolicy="no-referrer" className="h-6 w-6 rounded-full object-cover" />
          ) : null}
          {r.related_customer ?? '—'}
        </span>
      ),
    },
    { header: 'Tour', render: (r) => r.related_tour ?? '—' },
    {
      header: '',
      align: 'right',
      render: (r) => (
        <span className="inline-flex items-center gap-3">
          <ReviewHiddenToggle id={r.id} initial={!!r.hidden} />
          <Link href={`/reviews/${r.id}/edit`} className="text-xs font-semibold text-body hover:underline">
            Edit
          </Link>
        </span>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Reviews</h1>
          <p className="text-[13px] text-body mt-1">
            Customer reviews shown on the public site, optionally linked to a tour.
          </p>
        </div>
        <Link href="/reviews/new" className={buttonClass}>
          + New review
        </Link>
      </div>
      <nav aria-label="Source" className="flex flex-wrap gap-2">
        {SOURCE_FILTERS.map((f) => {
          const active = (f.value || undefined) === source
          const qs = new URLSearchParams()
          if (f.value) qs.set('source', f.value)
          if (tour) qs.set('tour', tour)
          const href = qs.size ? `/reviews?${qs.toString()}` : '/reviews'
          return (
            <Link
              key={f.label}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`rounded-full border px-3 py-1 text-[12px] font-semibold ${
                active ? 'border-transparent bg-body text-panel' : 'border-input-border text-body hover:bg-hairline-soft'
              }`}
            >
              {f.label}
            </Link>
          )
        })}
      </nav>
      <DataTable
        columns={columns}
        rows={data}
        getRowKey={(r) => r.id}
        meta={meta}
        basePath="/reviews"
        query={{ tour, source }}
        emptyMessage={source ? 'No reviews match this filter.' : 'No reviews yet.'}
      />
    </div>
  )
}
