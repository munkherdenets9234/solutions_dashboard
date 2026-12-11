import { apiGet, ApiError } from '@/lib/api/client'
import { requireToken } from '@/lib/auth/session'

export interface GoogleStatus {
  connected: boolean
  location_selected: boolean
  account_id?: string
  location_id?: string
  place_id?: string
  last_sync_at?: string
  last_sync_ok: boolean
  last_error?: string
  last_synced_count: number
  needs_reconnect: boolean
}

export interface GoogleLocation {
  account_id: string
  location_id: string
  title: string
  place_id?: string
}

// Returns null when the integration is not available: 404 means the feature is
// off in the service; 403 means the caller is not an admin. The card is hidden
// in both cases.
export async function getGoogleStatus(): Promise<GoogleStatus | null> {
  const token = await requireToken()
  try {
    const { data } = await apiGet<GoogleStatus>('/admin/integrations/google', undefined, token)
    return data
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) return null
    throw err
  }
}
