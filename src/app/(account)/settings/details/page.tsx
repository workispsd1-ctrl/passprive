import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getAccountSettings } from '@/lib/services/accountSettings'
import { cn } from '@/lib/utils'
import { SETTINGS_PAGE, SETTINGS_UNIT } from '@/components/sections/settings/unit'
import { PersonalDetailsClient } from './PersonalDetailsClient'

export const metadata: Metadata = {
  title: 'Personal details | PassPrivé',
  robots: { index: false },
}

/** Account settings → Personal details — Figma "Personal details · Desktop". */
export default async function PersonalDetailsPage() {
  const settings = await getAccountSettings()
  if (!settings) redirect('/')
  return (
    <main className={cn(SETTINGS_PAGE, SETTINGS_UNIT)}>
      <PersonalDetailsClient fullName={settings.fullName} email={settings.email} phone={settings.phone} />
    </main>
  )
}
