'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CircleCheck, Loader2 } from 'lucide-react'
import { isEmail } from '@/lib/accountPrefs'
import { cn } from '@/lib/utils'
import { FormError, SettingsIntro, SettingsTopNav } from '@/components/sections/settings/SettingsUi'
import {
  BUTTON, CARD, INPUT, SETTINGS_BODY, SETTINGS_INTRO, SETTINGS_PANEL, T_BODY, T_BODY_SEMI, T_H1, T_LINK, T_SMALL,
} from '@/components/sections/settings/unit'

const CODE_LENGTH = 6
const RESEND_SECONDS = 60

type Step = 'enter' | 'verify' | 'done'

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null)
  const data = (await res?.json().catch(() => null)) as { error?: string; pending?: boolean } | null
  return { ok: !!res?.ok, data }
}

/** Figma "Change email · Desktop" → "Verify email · Desktop" → "Email updated · Desktop". */
export function ChangeEmailClient({ currentEmail }: { currentEmail: string }) {
  const router = useRouter()
  const [step, setStep] = useState<Step>('enter')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const id = setTimeout(() => setCooldown(s => s - 1), 1000)
    return () => clearTimeout(id)
  }, [cooldown])

  async function sendCode(resend = false) {
    const next = email.trim().toLowerCase()
    if (!isEmail(next)) { setError('Please enter a valid email address.'); return }
    if (next === currentEmail.toLowerCase()) { setError('That’s already your email address.'); return }
    setBusy(true)
    setError('')
    setNotice('')
    const { ok, data } = await post('/api/settings/email', { email: next })
    setBusy(false)
    if (!ok) { setError(data?.error ?? 'Something went wrong. Please try again.'); return }
    setEmail(next)
    setCode('')
    setCooldown(RESEND_SECONDS)
    setStep('verify')
    if (resend) setNotice('We’ve sent a new code.')
  }

  async function verify() {
    if (code.length !== CODE_LENGTH || busy) return
    setBusy(true)
    setError('')
    const { ok, data } = await post('/api/settings/email/verify', { email, code })
    setBusy(false)
    if (!ok) { setError(data?.error ?? 'That code is incorrect or has expired. Please try again.'); return }
    setPending(data?.pending === true)
    setStep('done')
    router.refresh()
  }

  if (step === 'done') {
    return (
      <>
        <SettingsTopNav title='Account settings' backHref='/settings' />
        <div className='mt-112 flex flex-col items-center gap-32 max-lg:mt-40 max-lg:gap-24'>
          <div className='flex w-640 max-w-full flex-col items-center gap-24 text-center max-lg:gap-16'>
            <CircleCheck className='size-72 text-[#1F7A4D] max-lg:size-56' strokeWidth={1.8} />
            <h2 className={T_H1}>{pending ? 'Almost there' : 'You’re all set'}</h2>
            <p className={T_BODY}>
              {pending
                ? 'Your new address is verified. To finish, confirm the change from the email we sent to your current address.'
                : 'Your email address has been updated. We’ll use it for your bookings and account updates.'}
            </p>
          </div>
          <div className={cn(CARD, 'flex w-640 max-w-full flex-col p-16')}>
            <p className='text-[calc(14*var(--u))] leading-20 font-semibold text-[#605D64] max-lg:text-[13px] max-lg:leading-18'>Verified email address</p>
            <p className={cn(T_BODY_SEMI, 'truncate')}>{email}</p>
          </div>
          <button type='button' onClick={() => router.push('/settings')} className={BUTTON}>
            Back to account settings
          </button>
        </div>
      </>
    )
  }

  if (step === 'verify') {
    return (
      <>
        <SettingsTopNav title='Verify email' onBack={() => { setStep('enter'); setError(''); setNotice('') }} />
        <div className={SETTINGS_BODY}>
          <div className={SETTINGS_INTRO}>
            <SettingsIntro title='Check your inbox' text='Enter the 6-digit code we sent to your new email address.' />
          </div>

          <form className={SETTINGS_PANEL} onSubmit={e => { e.preventDefault(); verify() }}>
            <div className='flex flex-col gap-8'>
              <p className={cn(T_BODY_SEMI, 'truncate')}>{email}</p>
              <button type='button' onClick={() => { setStep('enter'); setError(''); setNotice('') }} className={cn(T_LINK, 'self-start')}>
                Edit email address
              </button>
            </div>

            <div className='flex flex-col gap-12'>
              <p id='code-label' className={T_BODY_SEMI}>Verification code</p>
              <CodeBoxes value={code} onChange={setCode} labelledBy='code-label' />
              <p className={T_SMALL}>Didn’t receive a code? Check your spam folder.</p>
              <button type='button' disabled={busy || cooldown > 0} onClick={() => sendCode(true)} className={cn(T_LINK, 'self-start')}>
                {cooldown > 0 ? `Resend code in 0:${String(cooldown).padStart(2, '0')}` : 'Resend code'}
              </button>
              {notice && <p role='status' className={cn(T_SMALL, 'text-[#1F7A4D]')}>{notice}</p>}
            </div>

            <p className={cn(CARD, T_BODY, 'p-16')}>Never share this code. PassPrivé support will never ask you for it.</p>

            <FormError message={error} />

            <div className='flex flex-col items-end gap-12'>
              <button type='submit' disabled={code.length !== CODE_LENGTH || busy} className={BUTTON}>
                {busy && <Loader2 className='size-18 animate-spin max-lg:size-16' />}
                Verify email
              </button>
            </div>
          </form>
        </div>
      </>
    )
  }

  return (
    <>
      <SettingsTopNav title='Change email' backHref='/settings/details' />
      <div className={SETTINGS_BODY}>
        <div className={SETTINGS_INTRO}>
          <SettingsIntro title='Where should we reach you?' text='We’ll send a verification code to your new email address before updating your account.' />
        </div>

        <form className={SETTINGS_PANEL} onSubmit={e => { e.preventDefault(); sendCode() }}>
          <div className='flex flex-col gap-8'>
            <p className={T_BODY_SEMI}>Current email address</p>
            <p className={cn(T_BODY, 'truncate')}>{currentEmail || 'No email address added'}</p>
          </div>

          <div className='flex flex-col gap-8'>
            <label htmlFor='new-email' className={T_BODY_SEMI}>New email address</label>
            <input
              id='new-email'
              type='email'
              value={email}
              autoComplete='email'
              inputMode='email'
              onChange={e => { setEmail(e.target.value); setError('') }}
              className={INPUT}
            />
          </div>

          <p className={cn(CARD, T_BODY, 'p-16')}>
            {currentEmail ? 'Your current email stays active until you verify the new one.' : 'Your email is added once you verify it.'}
          </p>

          <FormError message={error} />

          <div className='flex flex-col items-end gap-12'>
            <button type='submit' disabled={!email.trim() || busy} className={BUTTON}>
              {busy && <Loader2 className='size-18 animate-spin max-lg:size-16' />}
              Send verification code
            </button>
          </div>
        </form>
      </div>
    </>
  )
}

/** Six 62×56 boxes, 12 apart — 0.7 #CAC5CD, radius 12, digits 24/32 bold. Typing, backspace and pasting a whole code all work. */
function CodeBoxes({ value, onChange, labelledBy }: { value: string; onChange: (v: string) => void; labelledBy: string }) {
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const digits = Array.from({ length: CODE_LENGTH }, (_, i) => value[i] ?? '')

  function setFrom(index: number, raw: string) {
    const typed = raw.replace(/\D/g, '')
    if (!typed) return
    const next = (value.slice(0, index) + typed).slice(0, CODE_LENGTH)
    onChange(next)
    refs.current[Math.min(next.length, CODE_LENGTH - 1)]?.focus()
  }

  return (
    <div role='group' aria-labelledby={labelledBy} className='flex gap-12 max-lg:gap-8'>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={el => { refs.current[i] = el }}
          value={d}
          inputMode='numeric'
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${i + 1}`}
          maxLength={CODE_LENGTH}
          onFocus={e => e.target.select()}
          onChange={e => setFrom(i, e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Backspace') {
              e.preventDefault()
              const cut = d ? i : Math.max(0, i - 1)
              onChange(value.slice(0, cut))
              refs.current[cut]?.focus()
            } else if (e.key === 'ArrowLeft') refs.current[i - 1]?.focus()
            else if (e.key === 'ArrowRight') refs.current[i + 1]?.focus()
          }}
          className='h-56 w-62 rounded-[calc(12*var(--u))] border-[0.7px] border-[#CAC5CD] bg-white text-center text-[calc(24*var(--u))] leading-32 font-bold text-[#322F35] outline-none focus:border-[#FF4800] max-lg:h-52 max-lg:w-[min(48px,calc((100vw-72px)/6))] max-lg:text-[22px]'
        />
      ))}
    </div>
  )
}
