'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { apiDelete, apiGet, apiPost, apiPut, ApiError } from '@/lib/api/client'
import { requireToken } from '@/lib/auth/session'
import { tokenRole } from '@/lib/token-role.mjs'
import type { GoogleLocation } from '@/lib/data/google-reviews'

export interface GoogleActionState {
  error?: string
  message?: string
}

// Generic text only: upstream messages, codes and states never reach the page.
const GENERIC = 'Something went wrong. Please try again.'

async function adminToken(): Promise<string> {
  const token = await requireToken()
  if (tokenRole(token) !== 'admin') throw new ApiError(403, 'forbidden')
  return token
}

function fail(err: unknown): GoogleActionState {
  if (err instanceof ApiError && err.status === 409) return { error: 'Google needs to be reconnected, or a sync is already running.' }
  return { error: GENERIC }
}

// Fetches Google's consent URL from the service and sends the browser there.
// Google then returns to /settings/google/callback.
export async function connectGoogle() {
  let url = ''
  try {
    const token = await adminToken()
    const { data } = await apiGet<{ url: string }>('/admin/integrations/google/auth-url', undefined, token)
    url = data.url
  } catch {
    redirect('/settings?google=error')
  }
  // Only ever send the browser to Google's own sign-in host.
  let ok = false
  try {
    const u = new URL(url)
    ok = u.protocol === 'https:' && u.hostname === 'accounts.google.com'
  } catch {
    ok = false
  }
  if (!ok) redirect('/settings?google=error')
  redirect(url)
}

// Exchanges the OAuth return values for the list of locations. Called by the
// callback page; code and state are passed through and never logged.
export async function completeGoogleCallback(code: string, state: string): Promise<GoogleLocation[] | null> {
  try {
    const token = await adminToken()
    const { data } = await apiPost<{ locations: GoogleLocation[] | null }>(
      '/admin/integrations/google/callback',
      { code, state },
      token
    )
    return data.locations ?? []
  } catch {
    return null
  }
}

export async function selectGoogleLocation(accountId: string, locationId: string): Promise<GoogleActionState> {
  try {
    const token = await adminToken()
    await apiPut('/admin/integrations/google/location', { account_id: accountId, location_id: locationId }, token)
  } catch (err) {
    return fail(err)
  }
  revalidatePath('/settings')
  return {}
}

export async function syncGoogleNow(): Promise<GoogleActionState> {
  try {
    const token = await adminToken()
    const { data } = await apiPost<{ imported: number; updated: number; linked: number; removed: number }>(
      '/admin/integrations/google/sync',
      {},
      token
    )
    revalidatePath('/settings')
    revalidatePath('/reviews')
    return { message: `Synced: ${data.imported} new, ${data.updated} updated, ${data.removed} removed.` }
  } catch (err) {
    if (err instanceof ApiError && err.status === 409) return fail(err)
    return { error: 'The sync failed. Please try again later.' }
  }
}

export async function disconnectGoogle(): Promise<GoogleActionState> {
  try {
    const token = await adminToken()
    await apiDelete('/admin/integrations/google', token)
  } catch (err) {
    return fail(err)
  }
  revalidatePath('/settings')
  return {}
}

// Saves (or, with an empty string, clears) the Google place id. Independent of
// the OAuth connection.
export async function saveGooglePlaceId(placeId: string): Promise<GoogleActionState> {
  try {
    const token = await adminToken()
    await apiPut('/admin/integrations/google/place', { place_id: placeId.trim() }, token)
  } catch (err) {
    if (err instanceof ApiError && err.status === 422) return { error: 'That does not look like a valid Google place ID.' }
    return { error: GENERIC }
  }
  revalidatePath('/settings')
  revalidatePath('/reviews')
  return { message: 'Saved.' }
}
