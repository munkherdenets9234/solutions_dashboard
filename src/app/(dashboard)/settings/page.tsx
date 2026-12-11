import { getSession } from '@/lib/auth/session'
import { tokenRole } from '@/lib/token-role.mjs'
import { ChangePasswordForm } from '@/components/admin/ChangePasswordForm'
import { GoogleReviewsCard } from '@/components/admin/GoogleReviewsCard'
import { GooglePlaceCard } from '@/components/admin/GooglePlaceCard'
import { getGoogleStatus, getGooglePlaceId } from '@/lib/data/google-reviews'
import { safeLoad } from '@/lib/api/safe'

const NOTICES: Record<string, string> = {
  denied: 'Google sign-in was cancelled or not completed.',
  error: 'Could not connect to Google. Please try again.',
}

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ google?: string }> }) {
  const session = await getSession()
  const { google } = await searchParams
  const isAdmin = !!session && tokenRole(session.token) === 'admin'
  // null = feature off (404) or not allowed: the card is hidden. A load failure
  // also hides it rather than breaking the password form.
  const loaded = isAdmin ? await safeLoad(() => getGoogleStatus()) : null
  const status = loaded && loaded.ok ? loaded.data : null
  // The place id setting is independent of OAuth: hidden only on 403/404/failure.
  const placeLoaded = isAdmin ? await safeLoad(() => getGooglePlaceId()) : null
  const placeId = placeLoaded && placeLoaded.ok ? placeLoaded.data : null

  return (
    <div className="flex flex-col gap-5 max-w-lg">
      <div>
        <h1 className="text-[26px] font-extrabold tracking-tight">Settings</h1>
        <p className="text-[13px] text-body mt-1">Signed in as {session?.email}.</p>
      </div>

      {status ? <GoogleReviewsCard status={status} notice={google ? NOTICES[google] : undefined} /> : null}

      {placeId !== null ? <GooglePlaceCard placeId={placeId} /> : null}

      <div className="border border-hairline rounded-[10px] bg-panel p-5">
        <div className="font-bold text-[15px] mb-4">Change password</div>
        <ChangePasswordForm />
      </div>
    </div>
  )
}
