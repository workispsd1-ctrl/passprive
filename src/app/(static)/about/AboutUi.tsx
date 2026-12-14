'use client'

import { useRouter } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PROFILE_UNIT } from '@/components/sections/profile/units'
import { INK, T_H3 } from './styles'

/** About frame — nav 48 from the top, 172 gutters; `backHref` for the sub-pages. */
export function AboutPage({ title, backHref, children }: { title: string; backHref?: string; children: React.ReactNode }) {
  const router = useRouter()
  const back = () => (backHref ? router.push(backHref) : window.history.length > 1 ? router.back() : router.push('/'))
  return (
    <main className={cn(PROFILE_UNIT, 'bg-white px-172 pt-48 pb-120 font-(family-name:--font-dm-sans) lg:min-h-[calc(1080*var(--u))] max-lg:px-16 max-lg:pt-16')}>
      {/* Top navigation — 64 tall, 40 back button (0.5 #E6E0E9), 12 gap, 24/32 title */}
      <div className='flex h-64 items-center gap-12 max-lg:h-48'>
        <button
          type='button'
          aria-label='Back'
          onClick={back}
          className='flex size-40 shrink-0 items-center justify-center rounded-full border-[0.5px] border-[#E6E0E9] transition-colors hover:bg-[#F5EFF7]'
        >
          <ChevronLeft className={cn('size-18 opacity-87', INK)} strokeWidth={2.2} />
        </button>
        <h1 className={cn(T_H3, 'truncate')}>{title}</h1>
      </div>
      {children}
    </main>
  )
}
