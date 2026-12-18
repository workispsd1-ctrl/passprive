'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, LogIn, X } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { PROFILE_UNIT } from './units'

/**
 * Figma "Logout · Confirmation · Desktop": 560 wide, icon + close row, the
 * question, then Log out / Cancel. Signing out lands on /logged-out.
 */
export function LogoutDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function logout() {
    if (busy) return
    setBusy(true)
    setError('')
    const res = await fetch('/api/auth/signout', { method: 'POST' }).catch(() => null)
    if (!res?.ok) {
      setBusy(false)
      setError('Could not log you out. Please try again.')
      return
    }
    window.dispatchEvent(new Event('pp:auth'))
    router.replace('/logged-out')
    router.refresh()
  }

  function change(next: boolean) {
    if (busy) return
    if (next) setError('')
    onOpenChange(next)
  }

  const btn = 'flex h-54 flex-1 items-center justify-center rounded-full text-[calc(16*var(--u))] leading-24 font-semibold transition-colors max-lg:h-48 max-lg:text-[15px]'

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogContent
        showCloseButton={false}
        overlayClassName='bg-black/45'
        className={cn(
          PROFILE_UNIT,
          'block w-560 max-w-[calc(100%-2rem)] rounded-[calc(24*var(--u))] bg-white px-32 pt-24 pb-32 font-(family-name:--font-dm-sans) ring-0 sm:max-w-560 max-lg:rounded-[24px] max-lg:px-20 max-lg:pt-16 max-lg:pb-20',
        )}
      >
        <div className='flex h-40 items-center justify-between'>
          <LogIn aria-hidden className='size-28 text-[#605D64]' strokeWidth={1.5} />
          <button
            type='button'
            onClick={() => change(false)}
            disabled={busy}
            aria-label='Close'
            className='-mr-8 flex size-40 items-center justify-center rounded-full text-[#1D1B20] transition-colors hover:bg-black/5 disabled:opacity-50'
          >
            <X className='size-24' strokeWidth={2} />
          </button>
        </div>

        <DialogTitle className='mt-24 text-[calc(24*var(--u))] leading-32 font-bold text-[#1D1B20] max-lg:mt-16 max-lg:text-[20px] max-lg:leading-28'>
          Log out of PassPrivé?
        </DialogTitle>
        <DialogDescription className='mt-8 text-[calc(16*var(--u))] leading-24 text-[#605D64] max-lg:text-[15px] max-lg:leading-22'>
          You’ll need to log in again to access your bookings, PrivéCredits and rewards.
        </DialogDescription>

        {error && <p role='alert' className='mt-12 text-[calc(14*var(--u))] font-semibold text-red-600 max-lg:text-[13px]'>{error}</p>}

        <div className='mt-24 flex gap-16 max-lg:gap-12'>
          <button type='button' onClick={logout} disabled={busy} className={cn(btn, 'bg-[#FF4800] text-white hover:bg-brand-dark disabled:opacity-70')}>
            {busy ? <Loader2 className='size-20 animate-spin' /> : 'Log out'}
          </button>
          <button type='button' onClick={() => change(false)} disabled={busy} className={cn(btn, 'border border-[#FF4800] text-[#FF4800] hover:bg-[#FFF4EF] disabled:opacity-50')}>
            Cancel
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
