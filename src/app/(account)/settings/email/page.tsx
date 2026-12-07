import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getAccountSettings } from '@/lib/services/accountSettings'
import { cn } from '@/lib/utils'
import { SETTINGS_PAGE, SETTINGS_UNIT } from '@/components/sections/settings/unit'
import { ChangeEmailClient } from './ChangeEmailClient'

export const metadata: Metadata = {
  title: 'Change email | PassPrivé',
  robots: { index: false },
}

/** Account settings → Change email → Verify email → Email updated. */
export default async function ChangeEmailPage() {
  const settings = await getAccountSettings()
  if (!settings) redirect('/')
  return (
    <main className={cn(SETTINGS_PAGE, SETTINGS_UNIT)}>
      <ChangeEmailClient currentEmail={settings.email} />
    </main>
  )
}
