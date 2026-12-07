/**
 * Account settings — notification and privacy choices (Figma: Account
 * settings → Notifications / Privacy preferences). There is no preferences
 * table, so they are kept on the member's auth profile (`user_metadata`);
 * push also goes to `users.notifications_enabled`, the flag the app's push
 * service already reads (services/pushNotifications.js).
 *
 * Booking updates and important account emails are always on — the app's
 * NotificationPreferenceSheet locks the same channels.
 */
export type NotificationPrefs = { push: boolean; email: boolean; sms: boolean }
export type PrivacyPrefs = { personalisedOffers: boolean; usageAnalytics: boolean }

/** app parity: NotificationPreferenceSheet starts every channel on */
export const DEFAULT_NOTIFICATIONS: NotificationPrefs = { push: true, email: true, sms: true }
/** analytics is opt-in */
export const DEFAULT_PRIVACY: PrivacyPrefs = { personalisedOffers: true, usageAnalytics: false }

const bool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback)

export function readNotificationPrefs(raw: unknown): NotificationPrefs {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  return {
    push: bool(r.push, DEFAULT_NOTIFICATIONS.push),
    email: bool(r.email, DEFAULT_NOTIFICATIONS.email),
    sms: bool(r.sms, DEFAULT_NOTIFICATIONS.sms),
  }
}

export function readPrivacyPrefs(raw: unknown): PrivacyPrefs {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  return {
    personalisedOffers: bool(r.personalisedOffers, DEFAULT_PRIVACY.personalisedOffers),
    usageAnalytics: bool(r.usageAnalytics, DEFAULT_PRIVACY.usageAnalytics),
  }
}

/** user_metadata keys */
export const NOTIFICATION_PREFS_KEY = 'notification_prefs'
export const PRIVACY_PREFS_KEY = 'privacy_prefs'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const isEmail = (v: string) => EMAIL_RE.test(v.trim())

/** Supabase auth errors on an email change → what the member reads. */
export function describeEmailError(message: string) {
  const m = message.toLowerCase()
  if (m.includes('already') && (m.includes('registered') || m.includes('exists'))) return 'That email address is already used by another account.'
  if (m.includes('rate') || m.includes('security purposes') || m.includes('too many')) return 'Please wait a minute before asking for another code.'
  if (m.includes('expired') || m.includes('invalid')) return 'That code is incorrect or has expired. Please try again.'
  return 'Something went wrong. Please try again.'
}

/** "Privé Plus member" from the users.membership_tier text. */
export function memberLabel(tier: string | null | undefined) {
  const t = String(tier ?? '').trim().toLowerCase()
  if (!t || t === 'none') return 'PassPrivé member'
  if (t.includes('black')) return 'Privé Black member'
  if (t.includes('plus') || t.includes('premium') || t.includes('premiere')) return 'Privé Plus member'
  return 'PassPrivé member'
}
