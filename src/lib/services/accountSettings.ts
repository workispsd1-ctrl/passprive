import { createClient } from '@/lib/supabase/server'
import {
  NOTIFICATION_PREFS_KEY, PRIVACY_PREFS_KEY, memberLabel, readNotificationPrefs, readPrivacyPrefs,
  type NotificationPrefs, type PrivacyPrefs,
} from '@/lib/accountPrefs'

export type AccountSettings = {
  fullName: string
  email: string
  phone: string
  /** "Privé Plus member" */
  member: string
  notifications: NotificationPrefs
  privacy: PrivacyPrefs
}

/** What the Account settings pages show, null when signed out. */
export async function getAccountSettings(): Promise<AccountSettings | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: row } = await supabase
    .from('users')
    .select('full_name, phone, email, membership_tier, membership_expiry')
    .eq('id', user.id)
    .maybeSingle()

  const expired = row?.membership_expiry != null && new Date(row.membership_expiry) < new Date()
  const meta = user.user_metadata ?? {}
  return {
    fullName: row?.full_name || (meta.full_name as string | undefined) || '',
    email: user.email || row?.email || '',
    phone: row?.phone || user.phone || '',
    member: memberLabel(expired ? 'none' : row?.membership_tier),
    notifications: readNotificationPrefs(meta[NOTIFICATION_PREFS_KEY]),
    privacy: readPrivacyPrefs(meta[PRIVACY_PREFS_KEY]),
  }
}
