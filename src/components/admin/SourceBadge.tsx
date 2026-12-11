import type { ReviewSource } from '@/lib/types'

const SOURCE_BADGES: Record<ReviewSource, { label: string; style: string }> = {
  website: { label: 'Website', style: 'bg-status-confirmed-bg text-status-confirmed-text' },
  tripadvisor: { label: 'TripAdvisor', style: 'bg-status-success-bg text-status-success-text' },
  google: { label: 'Google', style: 'bg-status-pending-bg text-status-pending-text' },
  other: { label: 'Other', style: 'bg-hairline-soft text-body' },
}

// An absent source is a legacy review, which the backend treats as TripAdvisor.
export function SourceBadge({ source }: { source: ReviewSource | undefined }) {
  const { label, style } = SOURCE_BADGES[source ?? 'tripadvisor'] ?? SOURCE_BADGES.other
  return (
    <span className={`inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${style}`}>
      {label}
    </span>
  )
}
