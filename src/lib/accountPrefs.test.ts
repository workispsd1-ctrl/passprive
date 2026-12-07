import { describe, expect, it } from 'vitest'
import { DEFAULT_NOTIFICATIONS, DEFAULT_PRIVACY, isEmail, memberLabel, readNotificationPrefs, readPrivacyPrefs } from './accountPrefs'

describe('account prefs', () => {
  it('falls back to the defaults for missing or bad values', () => {
    expect(readNotificationPrefs(undefined)).toEqual(DEFAULT_NOTIFICATIONS)
    expect(readNotificationPrefs({ sms: false, push: 'no' })).toEqual({ ...DEFAULT_NOTIFICATIONS, sms: false })
    expect(readPrivacyPrefs(null)).toEqual(DEFAULT_PRIVACY)
    expect(readPrivacyPrefs({ usageAnalytics: true })).toEqual({ personalisedOffers: true, usageAnalytics: true })
  })
  it('checks emails', () => {
    expect(isEmail('sonam.khanna@gmail.com')).toBe(true)
    expect(isEmail('sonam@gmail')).toBe(false)
    expect(isEmail('a b@c.com')).toBe(false)
  })
  it('names the membership', () => {
    expect(memberLabel('Privé Plus')).toBe('Privé Plus member')
    expect(memberLabel('Privé Black')).toBe('Privé Black member')
    expect(memberLabel('none')).toBe('PassPrivé member')
    expect(memberLabel(null)).toBe('PassPrivé member')
  })
})
