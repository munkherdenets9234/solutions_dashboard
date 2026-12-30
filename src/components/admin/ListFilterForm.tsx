import Link from 'next/link'
import { MAX_QUERY, type FilterOption } from '@/lib/list-filters.mjs'

const controlClass = 'h-9 rounded-md border border-input-border bg-panel px-2.5 text-[12.5px] text-body'

export interface FilterSelect {
  name: string
  label: string
  allLabel: string
  value?: string
  options: FilterOption[]
}

// Search box and dropdowns that filter a list through the page address (a
// plain GET form), so a filtered list can be reloaded, shared and paged.
export function ListFilterForm({
  basePath,
  q,
  searchLabel,
  selects,
}: {
  basePath: string
  q?: string
  searchLabel: string
  selects: FilterSelect[]
}) {
  const filtered = Boolean(q || selects.some((s) => s.value))
  // "Clear" navigates without a page load, and React keeps what the inputs
  // hold; a new key per filter state resets them.
  const stateKey = JSON.stringify([q, ...selects.map((s) => s.value)])

  return (
    <form key={stateKey} method="GET" action={basePath} className="flex flex-wrap items-center gap-2">
      <input
        type="search"
        name="q"
        defaultValue={q ?? ''}
        maxLength={MAX_QUERY}
        placeholder={searchLabel}
        aria-label={searchLabel}
        className={`${controlClass} w-64`}
      />
      {selects.map((s) => (
        <select key={s.name} name={s.name} defaultValue={s.value ?? ''} aria-label={s.label} className={controlClass}>
          <option value="">{s.allLabel}</option>
          {s.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ))}
      <button type="submit" className="h-9 rounded-md bg-ink px-3 text-[12.5px] font-semibold text-ink-contrast">
        Filter
      </button>
      {filtered ? (
        <Link href={basePath} className="text-[12.5px] text-muted underline">
          Clear
        </Link>
      ) : null}
    </form>
  )
}
