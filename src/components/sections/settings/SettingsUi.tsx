'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, CircleCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { T_BODY, T_BODY_SEMI, T_H1, T_H3, T_SMALL } from './unit'

/** Top navigation — 40 round back button (0.5 #E6E0E9) + 24/32 title, 80 tall, rule underneath. */
export function SettingsTopNav({ title, backHref, onBack }: { title: string; backHref?: string; onBack?: () => void }) {
  const router = useRouter()
  const back = onBack ?? (() => (backHref ? router.push(backHref) : window.history.length > 1 ? router.back() : router.push('/profile')))
  return (
    <div className='flex h-80 items-center gap-12 border-b border-[#E6E0E9] max-lg:h-64'>
      <button
        type='button'
        aria-label='Back'
        onClick={back}
        className='flex size-40 shrink-0 items-center justify-center rounded-full border-[0.5px] border-[#E6E0E9] transition-colors hover:bg-[#F5EFF7]'
      >
        <ChevronLeft className='size-18 text-[#322F35] opacity-87' strokeWidth={2.2} />
      </button>
      <h1 className={cn(T_H3, 'truncate')}>{title}</h1>
    </div>
  )
}

/** Page introduction — 32/40 heading, 8, 16/24 Neutral 40. */
export function SettingsIntro({ title, text }: { title: string; text: string }) {
  return (
    <div className='flex flex-col gap-8'>
      <h2 className={T_H1}>{title}</h2>
      <p className={T_BODY}>{text}</p>
    </div>
  )
}

/** A preference row — 24 padding, label 16/24 semibold, hint 14/20, toggle on the right. */
export function ToggleRow({ label, hint, checked, onChange, locked }: {
  label: string
  hint: string
  checked: boolean
  onChange?: (next: boolean) => void
  /** always on — shown in Neutral 40 and can't be switched off */
  locked?: boolean
}) {
  return (
    <label className={cn('flex w-full items-center gap-12 p-24 max-lg:p-16', !locked && 'cursor-pointer')}>
      <span className='flex min-w-0 flex-1 flex-col'>
        <span className={T_BODY_SEMI}>{label}</span>
        <span className={T_SMALL}>{hint}</span>
      </span>
      <input
        type='checkbox'
        role='switch'
        className='peer sr-only'
        checked={checked}
        disabled={locked}
        aria-label={label}
        onChange={e => onChange?.(e.target.checked)}
      />
      <ToggleIcon on={checked} locked={locked} />
    </label>
  )
}

/**
 * Material "toggle_on" (44.8 box; the pill spans 4.17% / 25% insets) — orange
 * when on, Neutral 60 and turned round when off, Neutral 40 when locked on.
 */
function ToggleIcon({ on, locked }: { on: boolean; locked?: boolean }) {
  return (
    <svg
      viewBox='0 0 24 24'
      aria-hidden
      className={cn(
        'size-[calc(44.8*var(--u))] shrink-0 transition-transform peer-focus-visible:rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-[#FF4800] max-lg:size-40',
        !on && 'rotate-180',
        locked ? 'fill-[#605D64]' : on ? 'fill-[#FF4800]' : 'fill-[#938F96]',
      )}
    >
      <path d='M17 6H7c-3.31 0-6 2.69-6 6s2.69 6 6 6h10c3.31 0 6-2.69 6-6s-2.69-6-6-6zm0 10H7c-2.21 0-4-1.79-4-4s1.79-4 4-4h10c2.21 0 4 1.79 4 4s-1.79 4-4 4zm0-7c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z' />
    </svg>
  )
}

/** "Your changes have been saved" — 480 wide, 0.7 #1F7A4D, radius 16; bottom right, 172 from the edge. */
export function SavedToast({ show }: { show: boolean }) {
  const [visible, setVisible] = useState(show)
  useEffect(() => {
    if (!show) return
    // drop ?saved so a refresh doesn't show it again
    window.history.replaceState(null, '', window.location.pathname)
    const id = setTimeout(() => setVisible(false), 4000)
    return () => clearTimeout(id)
  }, [show])
  if (!visible) return null
  return (
    <div
      role='status'
      className='fixed right-172 bottom-[calc(86.6*var(--u))] z-50 flex w-480 items-start gap-12 rounded-[calc(16*var(--u))] border-[0.7px] border-[#1F7A4D] bg-white p-16 shadow-[0_8px_24px_rgba(0,0,0,0.06)] max-lg:inset-x-16 max-lg:bottom-24 max-lg:w-auto'
    >
      <CircleCheck className='size-24 shrink-0 text-[#1F7A4D]' strokeWidth={2} />
      <p className='text-[calc(16*var(--u))] leading-24 font-semibold text-[#1F7A4D] max-lg:text-[15px] max-lg:leading-22'>Your changes have been saved</p>
    </div>
  )
}

/** Form error line under the panel. */
export function FormError({ message }: { message: string }) {
  if (!message) return null
  return <p role='alert' className={cn(T_SMALL, 'font-medium text-[#C62828]')}>{message}</p>
}
