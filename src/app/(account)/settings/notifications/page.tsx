import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getAccountSettings } from '@/lib/services/accountSettings'
import type { NotificationPrefs } from '@/lib/accountPrefs'
import { cn } from '@/lib/utils'
import { PreferencesForm, type PrefGroup } from '@/components/sections/settings/PreferencesForm'
import { SETTINGS_PAGE, SETTINGS_UNIT } from '@/components/sections/settings/unit'

export const metadata: Metadata = {
  title: 'Notifications | PassPrivé',
  robots: { index: false },
}

const GROUPS: PrefGroup<keyof NotificationPrefs>[] = [
  {
    title: 'Your bookings',
    // always on — app parity: NotificationPreferenceSheet locks account/booking channels
    rows: [{ key: null, label: 'Booking updates', hint: 'Confirmations, reminders and changes' }],
    note: 'Important account and booking emails are always enabled.',
  },
  {
    title: 'Offers & rewards',
    rows: [
      { key: 'push', label: 'Push notifications', hint: 'Rewards and offers on your device' },
      { key: 'email', label: 'Email updates', hint: 'New experiences and member benefits' },
      { key: 'sms', label: 'SMS updates', hint: 'Occasional offers by text message' },
    ],
  },
]

/** Account settings → Notifications — Figma "Notifications · Desktop". */
export default async function NotificationsPage() {
  const settings = await getAccountSettings()
  if (!settings) redirect('/')
  return (
    <main className={cn(SETTINGS_PAGE, SETTINGS_UNIT)}>
      <PreferencesForm
        title='Notifications'
        intro={{ title: 'Stay in the loop', text: 'Choose which updates you’d like to receive from PassPrivé.' }}
        groups={GROUPS}
        initial={settings.notifications}
        field='notifications'
      />
    </main>
  )
}
