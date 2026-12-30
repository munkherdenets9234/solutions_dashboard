import Link from 'next/link'
import { DESTINATION_PAGE_MAX, listDestinations } from '@/lib/data/destinations'
import { DataTable, type Column } from '@/components/admin/DataTable'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { ErrorNotice } from '@/components/admin/ErrorNotice'
import { ListFilterForm } from '@/components/admin/ListFilterForm'
import { buttonClass } from '@/components/admin/form'
import { safeLoad } from '@/lib/api/safe'
import {
  MAX_RECORDS,
  TOUR_DURATIONS,
  TOUR_STATUSES,
  choiceParam,
  distinctOptions,
  filterTours,
  loadAllRecords,
  pageParam,
  paginate,
  queryParam,
} from '@/lib/list-filters.mjs'
import type { Destination } from '@/lib/types'

const PAGE_SIZE = 10

export default async function ToursPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const result = await safeLoad(() => loadAllRecords(listDestinations, DESTINATION_PAGE_MAX))
  if (!result.ok) return <ErrorNotice message={result.message} />
  const { data: tours, total } = result.data

  const regions = distinctOptions(tours.map((t) => t.region))
  const filters = {
    q: queryParam(sp.q),
    duration: choiceParam(sp.duration, TOUR_DURATIONS),
    region: choiceParam(sp.region, regions),
    status: choiceParam(sp.status, TOUR_STATUSES),
  }
  const filtered = Object.values(filters).some(Boolean)
  const { data, meta } = paginate(filterTours(tours, filters), pageParam(sp.page), PAGE_SIZE)

  const columns: Column<Destination>[] = [
    { header: 'Name', render: (d) => <span className="font-semibold">{d.name}</span> },
    { header: 'Region', render: (d) => d.region ?? '—' },
    { header: 'Duration', render: (d) => (d.duration_days ? `${d.duration_days} days` : '—') },
    { header: 'Status', render: (d) => <StatusBadge status={d.is_active === false ? 'inactive' : d.featured ? 'featured' : 'active'} /> },
    { header: 'Last edited by', render: (d) => d.lastEditedBy ?? '—' },
    {
      header: '',
      align: 'right',
      render: (d) => (
        <Link href={`/tours/${d.slug}/edit`} className="text-xs font-semibold text-body hover:underline">
          Edit
        </Link>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Tours</h1>
          <p className="text-[13px] text-body mt-1">Active and inactive tours — toggle Active on a tour&apos;s edit page.</p>
          {total > MAX_RECORDS ? (
            <p className="text-[13px] text-body mt-1">Only the newest {MAX_RECORDS} of {total} tours are listed.</p>
          ) : null}
        </div>
        <Link href="/tours/new" className={buttonClass}>
          + New tour
        </Link>
      </div>

      <ListFilterForm
        basePath="/tours"
        q={filters.q}
        searchLabel="Search by name"
        selects={[
          { name: 'duration', label: 'Duration', allLabel: 'Any duration', value: filters.duration, options: TOUR_DURATIONS },
          { name: 'region', label: 'Region', allLabel: 'All regions', value: filters.region, options: regions },
          { name: 'status', label: 'Status', allLabel: 'Active and inactive', value: filters.status, options: TOUR_STATUSES },
        ]}
      />

      <DataTable
        columns={columns}
        rows={data}
        getRowKey={(d) => d.id}
        meta={meta}
        basePath="/tours"
        query={filters}
        emptyMessage={filtered ? 'No tours match these filters.' : 'No tours yet.'}
      />
    </div>
  )
}
