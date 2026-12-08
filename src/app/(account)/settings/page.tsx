import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Bell, ChevronRight, Settings, SunMoon, User, type LucideIcon } from 'lucide-react'
import { getAccountSettings } from '@/lib/services/accountSettings'
import { cn } from '@/lib/utils'
import { SavedToast, SettingsIntro, SettingsTopNav } from '@/components/sections/settings/SettingsUi'
import {
  CARD, DIVIDER, SETTINGS_BODY, SETTINGS_INTRO, SETTINGS_PAGE, SETTINGS_PANEL, SETTINGS_UNIT,
  T_BODY, T_BODY_SEMI, T_H4, T_SMALL,
} from '@/components/sections/settings/unit'

export const metadata: Metadata = {
  title: 'Account settings | PassPrivé',
  robots: { index: false },
}

const ROWS: { href: string; label: string; hint: string; icon: LucideIcon }[] = [
  { href: '/settings/details', label: 'Personal details', hint: 'Name, email and phone number', icon: User },
  { href: '/settings/notifications', label: 'Notifications', hint: 'Bookings, rewards and offers', icon: Bell },
  { href: '/settings/privacy', label: 'Privacy preferences', hint: 'Personalisation and data sharing', icon: Settings },
  { href: '/settings/appearance', label: 'Appearance', hint: 'Light, dark or your device setting', icon: SunMoon },
]

/** Account settings — Figma "Account settings · Desktop" (+ "Changes saved" toast after a save). */
export default async function AccountSettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const [settings, { saved }] = await Promise.all([getAccountSettings(), searchParams])
  if (!settings) redirect('/')

  return (
    <main className={cn(SETTINGS_PAGE, SETTINGS_UNIT)}>
      <SettingsTopNav title='Account settings' backHref='/profile' />

      <div className={SETTINGS_BODY}>
        <div className={SETTINGS_INTRO}>
          <SettingsIntro title='Your account, your way' text='Manage your details and choose how PassPrivé works for you.' />
          <div className={cn(CARD, 'flex flex-col p-24 max-lg:p-16')}>
            <p className={cn(T_H4, 'truncate')}>{settings.fullName || 'Your account'}</p>
            <p className={T_BODY}>{settings.member}</p>
          </div>
          <div className='flex flex-col gap-8'>
            <p className={T_BODY_SEMI}>Need a hand?</p>
            <p className={T_BODY}>
              You can find help and support on your{' '}
              <Link href='/profile' className='underline-offset-2 hover:text-[#FF4800] hover:underline'>profile</Link>.
            </p>
          </div>
        </div>

        <section className={cn(SETTINGS_PANEL, 'gap-24')} aria-labelledby='account-preferences'>
          <h2 id='account-preferences' className={T_H4}>Account preferences</h2>
          <ul className={cn(CARD, 'flex flex-col overflow-hidden')}>
            {ROWS.map(({ href, label, hint, icon: Icon }, i) => (
              <li key={href} className='flex flex-col'>
                {i > 0 && <span aria-hidden className={DIVIDER} />}
                <Link href={href} className='flex items-center gap-12 p-24 transition-colors hover:bg-[#FAF7FB] max-lg:p-16'>
                  <Icon className='size-24 shrink-0 text-[#605D64] max-lg:size-22' strokeWidth={1.6} />
                  <span className='flex min-w-0 flex-1 flex-col'>
                    <span className={T_BODY_SEMI}>{label}</span>
                    <span className={T_SMALL}>{hint}</span>
                  </span>
                  <ChevronRight className='size-24 shrink-0 text-[#605D64] max-lg:size-22' strokeWidth={1.8} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <p className={cn(T_SMALL, 'mt-auto pt-48 max-lg:pt-40')}>PassPrivé · Account settings</p>
      <SavedToast show={saved === '1'} />
    </main>
  )
}
