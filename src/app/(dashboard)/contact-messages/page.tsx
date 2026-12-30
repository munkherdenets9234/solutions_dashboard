import Link from 'next/link'
import { listContactMessages } from '@/lib/data/contact-messages'
import { updateContactMessageStatusAction } from './actions'
import { DataTable, type Column } from '@/components/admin/DataTable'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { StatusActions } from '@/components/admin/StatusActions'
import { ErrorNotice } from '@/components/admin/ErrorNotice'
import { safeLoad } from '@/lib/api/safe'
import { CONTACT_FLOW } from '@/lib/contact-messages.mjs'
import type { ContactMessage } from '@/lib/types'

export default async function ContactMessagesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams
  const page = Math.max(1, Number(pageParam) || 1)
  const result = await safeLoad(() => listContactMessages(page, 10))
  if (!result.ok) return <ErrorNotice message={result.message} />
  const { data, meta } = result.data

  const columns: Column<ContactMessage>[] = [
    {
      header: 'From',
      render: (m) => (
        <div>
          <div className="font-semibold">{m.name}</div>
          <div className="text-muted text-[11px]">{m.email}</div>
        </div>
      ),
    },
    {
      header: 'Subject',
      render: (m) => (
        <Link href={`/contact-messages/${m.id}`} className="font-semibold hover:underline">
          {m.subject || '(no subject)'}
        </Link>
      ),
    },
    { header: 'Message', render: (m) => <span className="line-clamp-2 text-body">{m.message}</span> },
    { header: 'Status', render: (m) => <StatusBadge status={m.status} /> },
    { header: 'Handled by', render: (m) => m.lastEditedBy ?? '—' },
    {
      header: '',
      align: 'right',
      render: (m) => (
        <StatusActions status={m.status} action={updateContactMessageStatusAction.bind(null, m.id)} flow={CONTACT_FLOW} />
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[26px] font-extrabold tracking-tight">Contact Messages</h1>
        <p className="text-[13px] text-body mt-1">{meta?.total ?? data.length} messages total.</p>
      </div>
      <DataTable
        columns={columns}
        rows={data}
        getRowKey={(m) => m.id}
        meta={meta}
        basePath="/contact-messages"
        emptyMessage="No contact messages yet."
      />
    </div>
  )
}
