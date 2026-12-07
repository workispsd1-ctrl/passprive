'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FormError, SettingsIntro, SettingsTopNav } from '@/components/sections/settings/SettingsUi'
import {
  BUTTON, CARD, INPUT, SETTINGS_BODY, SETTINGS_INTRO, SETTINGS_PANEL, T_BODY_SEMI, T_LINK, T_SMALL,
} from '@/components/sections/settings/unit'

/** The stored number with any formatting stripped ("+23054443909"). */
function showPhone(phone: string) {
  const digits = phone.replace(/\D/g, '')
  if (!digits) return ''
  return phone.startsWith('+') ? `+${digits}` : digits
}

/**
 * Personal details: the name saves here; the email changes through the
 * verified Change email flow, and the phone number is read-only (Figma:
 * "To update your phone number, contact support from your profile").
 */
export function PersonalDetailsClient({ fullName, email, phone }: { fullName: string; email: string; phone: string }) {
  const router = useRouter()
  const [name, setName] = useState(fullName)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const changed = name.trim() !== fullName.trim()

  async function save() {
    if (!changed || saving) return
    if (!name.trim()) { setError('Please enter your name.'); return }
    setSaving(true)
    setError('')
    const res = await fetch('/api/settings/name', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: name }),
    }).catch(() => null)
    const data = (await res?.json().catch(() => null)) as { error?: string } | null
    if (!res?.ok) { setSaving(false); setError(data?.error ?? 'Failed to save changes. Please try again.'); return }
    router.push('/settings?saved=1')
    router.refresh()
  }

  return (
    <>
      <SettingsTopNav title='Personal details' backHref='/settings' />
      <div className={SETTINGS_BODY}>
        <div className={SETTINGS_INTRO}>
          <SettingsIntro title='Keep your details up to date' text='These details help us keep you informed about your bookings and rewards.' />
        </div>

        <form className={SETTINGS_PANEL} onSubmit={e => { e.preventDefault(); save() }}>
          <div className='flex flex-col gap-24 max-lg:gap-20'>
            <div className='flex flex-col gap-8'>
              <label htmlFor='full-name' className={T_BODY_SEMI}>Full name</label>
              <input
                id='full-name'
                value={name}
                autoComplete='name'
                maxLength={120}
                onChange={e => setName(e.target.value)}
                className={INPUT}
              />
            </div>

            <div className='flex flex-col gap-8'>
              <p className={T_BODY_SEMI}>Email address</p>
              <p className={cn(CARD, 'truncate p-16 text-[calc(16*var(--u))] leading-24 text-[#322F35] max-lg:text-[15px] max-lg:leading-22', !email && 'text-[#605D64]')}>
                {email || 'No email address added'}
              </p>
              <Link href='/settings/email' className={cn(T_LINK, 'self-start')}>
                {email ? 'Change email address' : 'Add email address'}
              </Link>
            </div>

            <div className='flex flex-col gap-8'>
              <label htmlFor='phone' className={T_BODY_SEMI}>Phone number</label>
              <input id='phone' value={showPhone(phone)} readOnly disabled placeholder='No phone number added' className={cn(INPUT, 'bg-[#FFFBFF] disabled:text-[#322F35]')} />
            </div>
            <p className={T_SMALL}>To update your phone number, contact support from your profile.</p>
          </div>

          <FormError message={error} />

          <div className='flex flex-col items-end gap-12'>
            <button type='submit' disabled={!changed || saving} className={BUTTON}>
              {saving && <Loader2 className='size-18 animate-spin max-lg:size-16' />}
              Save changes
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
