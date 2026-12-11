'use client'

import { useState, useTransition } from 'react'
import { buttonClass, errorClass, inputClass, labelClass } from '@/components/admin/form'
import { saveGooglePlaceId } from '@/app/(dashboard)/settings/google-actions'

// Convenience check only; the server is the authority.
const PLACE_ID_RE = /^[A-Za-z0-9_-]{10,200}$/

export function GooglePlaceCard({ placeId }: { placeId: string }) {
  const [pending, startTransition] = useTransition()
  const [value, setValue] = useState(placeId)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  function save() {
    setError(null)
    setMessage(null)
    const v = value.trim()
    if (v !== '' && !PLACE_ID_RE.test(v)) {
      setError('Use 10-200 letters, digits, underscores or hyphens (it usually starts with ChIJ).')
      return
    }
    startTransition(async () => {
      try {
        const res = await saveGooglePlaceId(v)
        if (res.error) setError(res.error)
        else {
          setValue(v)
          setMessage(v === '' ? 'Cleared.' : 'Saved.')
        }
      } catch {
        setError('Something went wrong. Please try again.')
      }
    })
  }

  return (
    <div className="border border-hairline rounded-[10px] bg-panel p-5 flex flex-col gap-3">
      <div className="font-bold text-[15px]">Google place (rating, reviews and map on the site)</div>
      {error ? <div className={errorClass}>{error}</div> : null}
      {message ? <p className="text-[13px] text-body">{message}</p> : null}
      <div className="flex flex-col gap-1">
        <label htmlFor="google_place_id" className={labelClass}>Google place ID</label>
        <input
          id="google_place_id"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          maxLength={200}
          placeholder="ChIJ..."
          autoComplete="off"
          className={inputClass}
        />
      </div>
      <p className="text-[12px] text-body">
        Find it with Google&apos;s Place ID Finder (search your business and copy the ID, which looks like ChIJ...).
        Setting it enables the Google rating, up to 5 Google reviews, a map on the reviews page and the
        &quot;Post it on Google too&quot; step on the storefront. Leave it empty to turn these off.
      </p>
      <div>
        <button type="button" disabled={pending} className={buttonClass} onClick={save}>
          {pending ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  )
}
