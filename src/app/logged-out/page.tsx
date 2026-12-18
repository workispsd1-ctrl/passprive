import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PlatformFlagsProvider } from '@/lib/context/PlatformFlagsContext'
import { getPlatformFlags } from '@/lib/services/platformFlags'
import { LoggedOut } from './LoggedOut'

export const metadata: Metadata = {
  title: 'You’re logged out | PassPrivé',
  robots: { index: false },
}

/** Figma "Logout · Signed out · Desktop" — where the profile's Log out lands. */
export default async function LoggedOutPage() {
  const supabase = await createClient()
  const [{ data: { user } }, flags] = await Promise.all([supabase.auth.getUser(), getPlatformFlags()])
  // signed in again (another tab, back button): nothing to see here
  if (user) redirect('/')
  return (
    <PlatformFlagsProvider flags={flags}>
      <LoggedOut />
    </PlatformFlagsProvider>
  )
}
