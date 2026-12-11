'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { buttonClass, errorClass } from '@/components/admin/form'
import { selectGoogleLocation } from '@/app/(dashboard)/settings/google-actions'
import type { GoogleLocation } from '@/lib/data/google-reviews'

export function GoogleLocationPicker({ locations }: { locations: GoogleLocation[] }) {
  const router = useRouter()
  const [selected, setSelected] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function save() {
    const loc = locations[selected]
    if (!loc) return
    setError(null)
    startTransition(async () => {
      try {
        const res = await selectGoogleLocation(loc.account_id, loc.location_id)
        if (res.error) setError(res.error)
        else router.push('/settings')
      } catch {
        setError('Something went wrong. Please try again.')
      }
    })
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? <div className={errorClass}>{error}</div> : null}
      <fieldset className="flex flex-col gap-2">
        <legend className="text-[13px] text-body mb-1">Choose the business location to import reviews from.</legend>
        {locations.map((l, i) => (
          <label key={`${l.account_id}/${l.location_id}`} className="flex items-center gap-2 text-sm">
            <input type="radio" name="location" checked={selected === i} onChange={() => setSelected(i)} />
            {l.title || l.location_id}
          </label>
        ))}
      </fieldset>
      <div>
        <button type="button" disabled={pending} className={buttonClass} onClick={save}>
          {pending ? 'Saving…' : 'Use this location'}
        </button>
      </div>
    </div>
  )
}
