import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getAccountSettings } from '@/lib/services/accountSettings'
import type { PrivacyPrefs } from '@/lib/accountPrefs'
import { cn } from '@/lib/utils'
import { PreferencesForm, type PrefGroup } from '@/components/sections/settings/PreferencesForm'
import { CARD, SETTINGS_PAGE, SETTINGS_UNIT, T_BODY, T_BODY_SEMI, T_SMALL } from '@/components/sections/settings/unit'

export const metadata: Metadata = {
  title: 'Privacy preferences | PassPrivé',
  robots: { index: false },
}

const GROUPS: PrefGroup<keyof PrivacyPrefs>[] = [
  {
    title: 'Your preferences',
    rows: [
      { key: 'personalisedOffers', label: 'Personalised offers', hint: 'Recommendations based on your activity' },
      { key: 'usageAnalytics', label: 'Usage analytics', hint: 'Share usage data to help improve the app' },
    ],
  },
]

/** Account settings → Privacy preferences — Figma "Privacy preferences · Desktop". */
export default async function PrivacyPreferencesPage() {
  const settings = await getAccountSettings()
  if (!settings) redirect('/')
  return (
    <main className={cn(SETTINGS_PAGE, SETTINGS_UNIT)}>
      <PreferencesForm
        title='Privacy preferences'
        intro={{ title: 'You’re in control', text: 'Choose how your activity helps shape your PassPrivé experience.' }}
        groups={GROUPS}
        initial={settings.privacy}
        field='privacy'
      >
        <div className={cn(CARD, 'flex flex-col gap-8 p-16')}>
          <p className={T_BODY_SEMI}>Your privacy matters</p>
          <p className={T_BODY}>These choices do not affect essential data needed to manage your account and bookings.</p>
        </div>
        <p className={T_SMALL}>You can change these preferences at any time.</p>
      </PreferencesForm>
    </main>
  )
}
