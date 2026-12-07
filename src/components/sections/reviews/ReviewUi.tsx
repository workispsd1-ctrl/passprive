'use client'

/* eslint-disable @next/next/no-img-element -- small static Figma icons */
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

/*
 * Shared pieces of the "Your reviews" flow (Figma: Flow – Your reviews,
 * Desktop 1920). Sizes are design px through `--u` / `--spacing` (PROFILE_UNIT):
 * exact at 1920, proportional on other desktops, 1px below `lg` with phone
 * overrides where the desktop size is too big.
 */

/** Page frame — 172 side gutters, 48 top, 64 bottom; 48 between the title row and the body. */
export const REVIEW_PAGE = 'flex min-h-screen flex-col gap-48 bg-white px-172 pt-48 pb-64 font-(family-name:--font-dm-sans) max-lg:gap-24 max-lg:px-16 max-lg:pt-16 max-lg:pb-120'

/** Bordered white card — #E6E0E9, radius 12, padding 24. */
export const REVIEW_CARD = 'rounded-[calc(12*var(--u))] border border-[#E6E0E9] bg-white p-24 max-lg:p-16'

export const TEXT_H2 = 'text-[calc(28*var(--u))] leading-36 font-bold text-[#322F35] max-lg:text-[22px] max-lg:leading-28'
export const TEXT_H3 = 'text-[calc(24*var(--u))] leading-32 font-bold text-[#322F35] max-lg:text-[20px] max-lg:leading-28'
export const TEXT_H4 = 'text-[calc(20*var(--u))] leading-28 font-bold text-[#322F35] max-lg:text-[17px] max-lg:leading-24'
export const TEXT_BODY = 'text-[calc(16*var(--u))] leading-24 text-[#322F35] max-lg:text-[15px] max-lg:leading-[22px]'
export const TEXT_MUTED = 'text-[calc(14*var(--u))] leading-20 text-[#605D64] max-lg:text-[13px] max-lg:leading-[18px]'

const BUTTON = 'inline-flex h-54 shrink-0 items-center justify-center rounded-full text-[calc(16*var(--u))] font-semibold tracking-[-0.02em] whitespace-nowrap transition-colors disabled:opacity-60 max-lg:h-48 max-lg:text-[15px]'
/** Filled orange pill. */
export const BUTTON_PRIMARY = cn(BUTTON, 'bg-[#FF4800] text-white hover:bg-[#E64100]')
/** Outlined orange pill. */
export const BUTTON_OUTLINE = cn(BUTTON, 'border border-[#FF4800] text-[#FF4800] hover:bg-[#FFF3EE]')

/** Back button (40×39 round, ‹) + the page title, 32/40 bold. */
export function ReviewsHeading({ title, onBack }: { title: string; onBack?: () => void }) {
  const router = useRouter()
  const back = onBack ?? (() => (window.history.length > 1 ? router.back() : router.push('/profile')))
  return (
    <div className='flex items-center gap-12'>
      <button
        type='button'
        aria-label='Back'
        onClick={back}
        className='flex h-39 w-40 shrink-0 items-center rounded-[calc(18.5*var(--u))] bg-[#FFFBFF] pl-[calc(13.5*var(--u))] transition-colors hover:bg-[#F5EFF7] max-lg:pl-[13.5px]'
      >
        <img src='/assets/reviews/back-chevron.svg' alt='' width={8.49957} height={15.5991} className='h-[calc(15.6*var(--u))] w-[calc(8.5*var(--u))]' />
      </button>
      <h1 className='truncate text-[calc(32*var(--u))] leading-40 font-bold text-[#322F35] max-lg:text-[24px] max-lg:leading-32'>{title}</h1>
    </div>
  )
}

/** Five read-only stars, 24 with 8 between (filled #FFB000, empty #CCC9D1). */
export function StarRow({ rating, className }: { rating: number; className?: string }) {
  const filled = Math.round(rating)
  return (
    <div className={cn('flex gap-8', className)} role='img' aria-label={`${filled} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map(n => (
        <img
          key={n}
          src={n <= filled ? '/assets/reviews/star-filled.svg' : '/assets/reviews/star-empty.svg'}
          alt=''
          width={24}
          height={24}
          className='size-24 max-lg:size-20'
        />
      ))}
    </div>
  )
}
