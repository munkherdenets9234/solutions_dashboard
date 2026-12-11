import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth/session'
import { tokenRole } from '@/lib/token-role.mjs'
import { completeGoogleCallback } from '@/app/(dashboard)/settings/google-actions'
import { GoogleLocationPicker } from '@/components/admin/GoogleLocationPicker'
import { buttonClass } from '@/components/admin/form'

// Google redirects here with ?code&state. The code is single use, so this page
// must not be reloaded; the values are only forwarded to the service, never
// logged or shown.
export default async function GoogleCallbackPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; state?: string; error?: string }>
}) {
  const { code, state, error } = await searchParams
  const session = await getSession()
  if (!session || tokenRole(session.token) !== 'admin') redirect('/settings')
  if (error || !code || !state) redirect('/settings?google=denied')

  const locations = await completeGoogleCallback(code, state)
  if (locations === null) redirect('/settings?google=error')

  return (
    <div className="flex flex-col gap-5 max-w-lg">
      <h1 className="text-[26px] font-extrabold tracking-tight">Connect Google</h1>
      <div className="border border-hairline rounded-[10px] bg-panel p-5">
        {locations.length === 0 ? (
          <div className="flex flex-col gap-3">
            <p className="text-[13px] text-body">No business locations were found on this Google account.</p>
            <div>
              <Link href="/settings" className={`${buttonClass} inline-flex items-center`}>
                Back to settings
              </Link>
            </div>
          </div>
        ) : (
          <GoogleLocationPicker locations={locations} />
        )}
      </div>
    </div>
  )
}
