import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  NOTIFICATION_PREFS_KEY, PRIVACY_PREFS_KEY, readNotificationPrefs, readPrivacyPrefs,
} from '@/lib/accountPrefs'

/**
 * Account settings → Notifications / Privacy preferences. Saved on the
 * member's auth profile (see accountPrefs.ts); push is mirrored to
 * users.notifications_enabled for the app's push service.
 */
export async function PUT(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { notifications?: unknown; privacy?: unknown }
  if (body.notifications === undefined && body.privacy === undefined) {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Your session has expired. Please log in again.' }, { status: 401 })

  const data: Record<string, unknown> = {}
  const notifications = body.notifications !== undefined ? readNotificationPrefs(body.notifications) : null
  if (notifications) data[NOTIFICATION_PREFS_KEY] = notifications
  if (body.privacy !== undefined) data[PRIVACY_PREFS_KEY] = readPrivacyPrefs(body.privacy)

  const { error } = await supabase.auth.updateUser({ data })
  if (error) {
    console.error('[settings/preferences]', error.message)
    return NextResponse.json({ error: 'Failed to save your preferences. Please try again.' }, { status: 500 })
  }

  if (notifications) {
    const { error: rowError } = await supabase
      .from('users')
      .update({ notifications_enabled: notifications.push, updated_at: new Date().toISOString() })
      .eq('id', user.id)
    if (rowError) console.error('[settings/preferences] notifications_enabled:', rowError.message)
  }
  return NextResponse.json({ ok: true })
}
