'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { buttonClass, errorClass, secondaryButtonClass } from '@/components/admin/form'
import { connectGoogle, disconnectGoogle, syncGoogleNow } from '@/app/(dashboard)/settings/google-actions'
import type { GoogleStatus } from '@/lib/data/google-reviews'

export function GoogleReviewsCard({ status, notice }: { status: GoogleStatus; notice?: string }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  function run(fn: () => Promise<{ error?: string; message?: string } | void>) {
    setError(null)
    setMessage(null)
    startTransition(async () => {
      try {
        const res = await fn()
        if (res?.error) setError(res.error)
        else if (res?.message) setMessage(res.message)
        router.refresh()
      } catch {
        setError('Something went wrong. Please try again.')
      }
    })
  }

  const connectButton = (label: string) => (
    <button type="button" disabled={pending} className={buttonClass} onClick={() => run(() => connectGoogle())}>
      {label}
    </button>
  )

  const disconnectButton = (
    <button
      type="button"
      disabled={pending}
      className={secondaryButtonClass}
      onClick={() => {
        if (!window.confirm('Disconnect Google? Imported reviews stay, but syncing stops.')) return
        run(() => disconnectGoogle())
      }}
    >
      Disconnect
    </button>
  )

  return (
    <div className="border border-hairline rounded-[10px] bg-panel p-5 flex flex-col gap-3">
      <div className="font-bold text-[15px]">Google reviews</div>

      {notice ? <div className={errorClass}>{notice}</div> : null}
      {status.needs_reconnect ? (
        <div className={errorClass}>Google access was lost or revoked. Reconnect to keep syncing reviews.</div>
      ) : null}
      {error ? <div className={errorClass}>{error}</div> : null}
      {message ? <p className="text-[13px] text-body">{message}</p> : null}

      {!status.connected ? (
        <>
          <p className="text-[13px] text-body">Connect your Google Business Profile to show Google reviews on the site.</p>
          <div>{connectButton('Connect Google')}</div>
        </>
      ) : !status.location_selected ? (
        <>
          <p className="text-[13px] text-body">Google is connected but no business location is chosen yet.</p>
          <div className="flex gap-2">
            {connectButton('Choose location')}
            {disconnectButton}
          </div>
        </>
      ) : (
        <>
          <dl className="text-[13px] text-body grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="font-semibold">Location</dt>
            <dd className="break-all">{status.location_id}</dd>
            <dt className="font-semibold">Last sync</dt>
            <dd>
              {status.last_sync_at ? new Date(status.last_sync_at).toLocaleString() : 'Never'}
              {status.last_sync_at ? (status.last_sync_ok ? ` (${status.last_synced_count} reviews)` : ' (failed)') : ''}
            </dd>
          </dl>
          {!status.last_sync_ok && status.last_sync_at && !status.needs_reconnect ? (
            <div className={errorClass}>The last sync failed. It will be retried automatically.</div>
          ) : null}
          <div className="flex flex-wrap gap-2">
            {status.needs_reconnect ? connectButton('Reconnect') : null}
            <button
              type="button"
              disabled={pending || status.needs_reconnect}
              className={buttonClass}
              onClick={() => run(() => syncGoogleNow())}
            >
              {pending ? 'Working…' : 'Sync now'}
            </button>
            {disconnectButton}
          </div>
        </>
      )}
    </div>
  )
}
