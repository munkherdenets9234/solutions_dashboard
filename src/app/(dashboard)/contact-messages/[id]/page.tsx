import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getContactMessage } from '@/lib/data/contact-messages'
import { updateContactMessageStatusAction } from '../actions'
import { ErrorNotice } from '@/components/admin/ErrorNotice'
import { StatusActions } from '@/components/admin/StatusActions'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { ApiError } from '@/lib/api/client'
import { safeLoad } from '@/lib/api/safe'
import { CONTACT_FLOW, mailtoHref } from '@/lib/contact-messages.mjs'
import { formatDateTime } from '@/lib/format'
import { isGuideId as isObjectId } from '@/lib/guide-ids.mjs'

export default async function ContactMessagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isObjectId(id)) notFound()

  const result = await safeLoad(async () => {
    try {
      return (await getContactMessage(id)).data
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null
      throw err
    }
  })
  if (!result.ok) return <ErrorNotice message={result.message} />
  const message = result.data
  if (!message) notFound()

  return (
    <div className="flex flex-col gap-5 max-w-2xl">
      <Link href="/contact-messages" className="text-xs font-semibold text-body hover:underline w-fit">
        ← Contact messages
      </Link>

      <div className="flex items-start justify-between gap-4">
        <h1 className="text-[26px] font-extrabold tracking-tight min-w-0 break-words">{message.subject || '(no subject)'}</h1>
        <StatusBadge status={message.status} />
      </div>

      {/* Opening the page leaves the status alone; only these buttons change it. */}
      <StatusActions
        status={message.status}
        action={updateContactMessageStatusAction.bind(null, message.id)}
        flow={CONTACT_FLOW}
      />

      <div className="border border-hairline rounded-[10px] bg-panel p-5 grid grid-cols-2 gap-4">
        <Field label="Name" value={message.name} />
        <Field
          label="Email"
          value={
            <a href={mailtoHref(message.email)} className="font-semibold hover:underline">
              {message.email}
            </a>
          }
        />
        <Field label="Received" value={message.created_at ? formatDateTime(message.created_at) : '—'} />
        <Field label="Handled by" value={message.lastEditedBy || '—'} />
      </div>

      <div className="border border-hairline rounded-[10px] bg-panel p-5">
        <h2 className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Message</h2>
        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{message.message}</p>
      </div>
    </div>
  )
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="text-[11px] font-semibold text-muted uppercase tracking-wide">{label}</div>
      <div className="text-sm mt-0.5 break-words">{value}</div>
    </div>
  )
}
