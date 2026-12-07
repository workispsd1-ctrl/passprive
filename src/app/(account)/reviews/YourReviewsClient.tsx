'use client'

/* eslint-disable @next/next/no-img-element -- small static Figma icons */
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import type { ReviewKind } from '@/lib/reviews'
import { formatReviewDate } from '@/lib/reviewVisits'
import { cn } from '@/lib/utils'
import {
  BUTTON_OUTLINE, BUTTON_PRIMARY, REVIEW_CARD, REVIEW_PAGE, ReviewsHeading, StarRow,
  TEXT_BODY, TEXT_H2, TEXT_H3, TEXT_H4, TEXT_MUTED,
} from '@/components/sections/reviews/ReviewUi'

export interface UserReview {
  id: string
  kind: ReviewKind
  rating: number
  text: string
  approved: boolean
  createdAt: string
  name: string
  href: string | null
  /** "Visited 12 Jun 2026 · Dining" (or just the category when the visit isn't known) */
  detail: string
}

export interface PendingVisit {
  bookingId: string
  name: string
  /** "Visited 20 Jun 2026 · Dining" */
  detail: string
  /** "Dinner for 2 guests" */
  party: string
}

export type ReviewsTab = 'published' | 'to-review'

/** Figma: 2 cards across, 3 once there are three or more. */
const gridCols = (n: number) => (n >= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2')

/** Your reviews — Figma: Flow – Your reviews (Published / To review / Empty). */
export function YourReviewsClient({ reviews, pending, initialTab }: { reviews: UserReview[]; pending: PendingVisit[]; initialTab: ReviewsTab }) {
  const [tab, setTabState] = useState<ReviewsTab>(initialTab)
  const [removed, setRemoved] = useState<string[]>([])
  const published = reviews.filter(r => !removed.includes(`${r.kind}:${r.id}`))

  function setTab(next: ReviewsTab) {
    setTabState(next)
    window.history.replaceState(null, '', next === 'to-review' ? '/reviews?tab=to-review' : '/reviews')
  }

  if (tab === 'published' && published.length === 0) {
    return (
      <div className={REVIEW_PAGE}>
        <ReviewsHeading title='Your reviews' />
        <div className='flex flex-col items-center gap-32 pt-128 text-center max-lg:pt-48'>
          <div className='flex w-640 max-w-full flex-col items-center gap-16'>
            <img src='/assets/reviews/rate-review.svg' alt='' width={64} height={64} className='size-64 max-lg:size-56' />
            <h2 className={TEXT_H2}>Your story starts here</h2>
            <p className={cn(TEXT_BODY, 'text-[#605D64]')}>No reviews yet. Share a recent experience and help someone find their next favourite place.</p>
          </div>
          <button type='button' onClick={() => setTab('to-review')} className={cn(BUTTON_PRIMARY, 'w-280 max-lg:w-full max-lg:max-w-[320px]')}>
            Review a recent visit
          </button>
          <p className={cn(TEXT_MUTED, 'w-640 max-w-full')}>Completed visits are available in &ldquo;To review&rdquo;.</p>
        </div>
      </div>
    )
  }

  return (
    <div className={REVIEW_PAGE}>
      <ReviewsHeading title='Your reviews' />
      <div className='flex flex-col gap-32 max-lg:gap-20'>
        <div role='tablist' aria-label='Your reviews' className='flex w-408 max-w-full gap-8'>
          {([['published', `Published (${published.length})`], ['to-review', `To review (${pending.length})`]] as const).map(([key, label]) => (
            <button
              key={key}
              type='button'
              role='tab'
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={cn(
                'flex-1 rounded-full py-12 text-center text-[calc(14*var(--u))] leading-20 font-bold text-[#322F35] transition-colors max-lg:py-10 max-lg:text-[14px]',
                tab === key ? 'bg-[#F5EFF7]' : 'bg-white hover:bg-[#FAF7FB]',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'published' ? (
          <PublishedList reviews={published} onReviewVisit={() => setTab('to-review')} onRemoved={key => setRemoved(keys => [...keys, key])} />
        ) : (
          <ToReviewList visits={pending} />
        )}
      </div>
    </div>
  )
}

function PublishedList({ reviews, onReviewVisit, onRemoved }: { reviews: UserReview[]; onReviewVisit: () => void; onRemoved: (key: string) => void }) {
  return (
    <>
      <div className='flex items-center gap-32 max-lg:flex-col max-lg:items-stretch max-lg:gap-16'>
        <div className='flex min-w-0 flex-1 flex-col gap-4'>
          <h2 className={TEXT_H3}>Your experiences, shared</h2>
          <p className={cn(TEXT_BODY, 'text-[#605D64]')}>A little insight goes a long way.</p>
        </div>
        <button type='button' onClick={onReviewVisit} className={cn(BUTTON_PRIMARY, 'w-240 max-lg:w-full')}>
          Review a recent visit
        </button>
      </div>
      <ul className={cn('grid gap-32 max-lg:gap-16', gridCols(reviews.length))}>
        {reviews.map(review => <PublishedCard key={`${review.kind}:${review.id}`} review={review} onRemoved={onRemoved} />)}
      </ul>
    </>
  )
}

function PublishedCard({ review, onRemoved }: { review: UserReview; onRemoved: (key: string) => void }) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function remove() {
    setBusy(true)
    setError('')
    const res = await fetch(`/api/reviews/${review.kind}/${review.id}`, { method: 'DELETE' }).catch(() => null)
    const data = (await res?.json().catch(() => ({}))) as { error?: string } | undefined
    setBusy(false)
    if (!res?.ok) { setError(data?.error ?? 'Could not delete the review. Please try again.'); return }
    onRemoved(`${review.kind}:${review.id}`)
    router.refresh()
  }

  const date = formatReviewDate(review.createdAt)

  return (
    <li className={cn(REVIEW_CARD, 'flex min-h-280 flex-col gap-16 max-lg:min-h-0 max-lg:gap-12')}>
      <div className='flex flex-col gap-4'>
        {review.href ? (
          <Link href={review.href} className={cn(TEXT_H4, 'hover:text-[#FF4800]')}>{review.name}</Link>
        ) : (
          <p className={TEXT_H4}>{review.name}</p>
        )}
        {review.detail && <p className={TEXT_MUTED}>{review.detail}</p>}
      </div>
      <StarRow rating={review.rating} />
      {review.text && <p className={cn(TEXT_BODY, 'wrap-break-word')}>{review.text}</p>}

      <div className='flex flex-wrap items-center justify-between gap-x-16 gap-y-8'>
        <p className={TEXT_MUTED}>{review.approved ? `Published ${date}` : `Submitted ${date} · Awaiting approval`}</p>
        {confirming ? (
          <span className='flex items-center gap-8'>
            <button type='button' disabled={busy} onClick={() => setConfirming(false)} className={cn(TEXT_MUTED, 'font-medium hover:text-[#322F35] disabled:opacity-60')}>
              Keep
            </button>
            <button type='button' disabled={busy} onClick={remove} className={cn(TEXT_MUTED, 'inline-flex items-center gap-4 font-bold text-[#C62828] hover:text-[#A31515] disabled:opacity-60')}>
              {busy && <Loader2 className='size-14 animate-spin max-lg:size-14' />} Delete review
            </button>
          </span>
        ) : (
          <button type='button' onClick={() => setConfirming(true)} className={cn(TEXT_MUTED, 'font-medium hover:text-[#C62828]')}>
            Delete
          </button>
        )}
      </div>
      {error && <p role='alert' className={cn(TEXT_MUTED, 'text-[#C62828]')}>{error}</p>}
    </li>
  )
}

function ToReviewList({ visits }: { visits: PendingVisit[] }) {
  return (
    <>
      <div className='flex flex-col gap-4'>
        <h2 className={TEXT_H3}>How was your experience?</h2>
        <p className={cn(TEXT_BODY, 'text-[#605D64]')}>Review a recent visit and help others discover their next favourite.</p>
      </div>
      {visits.length > 0 ? (
        <ul className={cn('grid gap-32 max-lg:gap-16', gridCols(visits.length))}>
          {visits.map(visit => (
            <li key={visit.bookingId} className={cn(REVIEW_CARD, 'flex flex-col items-start gap-16 max-lg:gap-12')}>
              <p className={TEXT_H4}>{visit.name}</p>
              <p className={TEXT_MUTED}>{visit.detail}</p>
              <p className={cn(TEXT_BODY, 'text-[#605D64]')}>{visit.party}</p>
              <Link href={`/reviews/write?booking=${encodeURIComponent(visit.bookingId)}`} className={cn(BUTTON_OUTLINE, 'w-200 max-lg:mt-4')}>
                Write a review
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className={cn(REVIEW_CARD, 'flex flex-col items-start gap-16 max-lg:gap-12')}>
          <p className={TEXT_H4}>You&rsquo;re all caught up</p>
          <p className={cn(TEXT_BODY, 'text-[#605D64]')}>Book a table, and once you&rsquo;ve visited, it will show up here to review.</p>
          <Link href='/dining' className={cn(BUTTON_OUTLINE, 'w-200')}>Explore dining</Link>
        </div>
      )}
      <p className={TEXT_MUTED}>Only completed visits are shown here.</p>
    </>
  )
}
