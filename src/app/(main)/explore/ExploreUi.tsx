'use client'

import { useRouter } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PROFILE_UNIT } from '@/components/sections/profile/units'

/*
 * Figma "Flow- Explore by Area" (1920 frames, 172 gutters). Lengths are design
 * px through `--u` (exact at 1920, proportional on other desktops), phones in
 * px. The (main) layout centres pages at 7xl, so the frame breaks out to the
 * full window width like the store pages do.
 */
export const INK = 'text-[#1D1B20]'
export const MUTED = 'text-[#605D64]'

/** Chip — 36 tall, #F7F8FA on 1 #E6E0E9; picked: white, orange ring + text. */
export const chip = (on: boolean) =>
  cn(
    'inline-flex h-36 shrink-0 items-center justify-center rounded-full border px-14 text-[calc(16*var(--u))] leading-22 whitespace-nowrap transition-colors max-lg:h-34 max-lg:text-[14px]',
    on ? 'border-[#FF4800] bg-white font-semibold text-[#FF4800]' : 'border-[#E6E0E9] bg-[#F7F8FA] text-[#1D1B20] hover:border-[#CAC5CD]',
  )

export const BTN_PRIMARY =
  'inline-flex h-56 items-center justify-center rounded-full bg-[#FF4800] px-24 text-[calc(16*var(--u))] leading-21 font-semibold tracking-[-0.02em] text-white transition-colors hover:bg-[#E64100] disabled:opacity-60 max-lg:h-48 max-lg:text-[15px]'
export const BTN_OUTLINE =
  'inline-flex h-56 items-center justify-center rounded-full border border-[#FF4800] bg-white px-24 text-[calc(16*var(--u))] leading-21 font-semibold tracking-[-0.02em] text-[#FF4800] transition-colors hover:bg-[#FFF4EF] max-lg:h-48 max-lg:text-[15px]'

/** Full-width 1920 frame with the "Explore the place" back row (40 grey button, 28/36 title). */
export function ExploreFrame({ backHref, children }: { backHref?: string; children: React.ReactNode }) {
  const router = useRouter()
  const back = () => (backHref ? router.push(backHref) : window.history.length > 1 ? router.back() : router.push('/'))
  return (
    <main
      className={cn(
        PROFILE_UNIT,
        'relative bg-white px-172 pt-28 pb-96 font-(family-name:--font-dm-sans) max-lg:px-16 max-lg:pt-12 max-lg:pb-64 md:mx-[calc(50%-50vw)] md:-mt-9.5 md:w-screen',
      )}
    >
      <div className='flex h-40 items-center gap-16 max-lg:gap-12'>
        <button
          type='button'
          aria-label='Back'
          onClick={back}
          className='flex size-40 shrink-0 items-center justify-center rounded-full bg-[#E5E7EB] transition-colors hover:bg-[#D9DCE1]'
        >
          <ChevronLeft className={cn('size-20', MUTED)} strokeWidth={2} />
        </button>
        <h1 className={cn('text-[calc(28*var(--u))] leading-36 font-bold max-lg:text-[22px] max-lg:leading-30', INK)}>Explore the place</h1>
      </div>
      {children}
    </main>
  )
}
