'use client'

import { useState, useTransition } from 'react'
import { setReviewHiddenAction } from '@/app/(dashboard)/reviews/actions'

export function ReviewHiddenToggle({ id, initial }: { id: string; initial: boolean }) {
  const [hidden, setHidden] = useState(initial)
  const [error, setError] = useState(false)
  const [pending, startTransition] = useTransition()

  function toggle() {
    const next = !hidden
    setError(false)
    startTransition(async () => {
      try {
        const res = await setReviewHiddenAction(id, next)
        if (res.error) setError(true)
        else setHidden(next)
      } catch {
        setError(true)
      }
    })
  }

  return (
    <span className="inline-flex flex-col items-end gap-0.5">
      <button type="button" disabled={pending} onClick={toggle} className="text-xs font-semibold text-body hover:underline disabled:opacity-60">
        {hidden ? 'Show' : 'Hide'}
      </button>
      {error ? <span className="text-[11px] font-medium text-status-cancelled-text">Could not save</span> : null}
    </span>
  )
}
