'use client'

import { Fragment, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronDown, ChevronLeft, ChevronRight, MessageSquareText } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PROFILE_UNIT } from '@/components/sections/profile/units'

export type FaqEntry = { id: string; question: string; answer: string; tags: string[] | string | null }

/** app parity: FaqScreen.jsx getFirstTag */
function firstTag(tags: FaqEntry['tags']): string {
  if (Array.isArray(tags)) return tags[0] || 'Additional'
  if (typeof tags === 'string') return tags.trim() || 'Additional'
  return 'Additional'
}

/*
 * Figma "FAQs - Profile · 01–07 Desktop" (css.txt): 1920 frame, 48/172
 * padding, 1056 FAQ column + 48 + 472 support column. Lengths are design px
 * through `--u` (exact at 1920, proportional on other desktops), phones in px.
 * Questions are the published `faq_entries`, grouped by first tag
 * ("Additional" last) — app parity: FaqScreen.jsx, one answer open at a time.
 */
const INK = 'text-[#322F35]'
const MUTED = 'text-[#605D64]'
const T_H4 = cn('text-[calc(20*var(--u))] leading-28 font-bold max-lg:text-[18px] max-lg:leading-26', INK)
const T_BODY = 'text-[calc(16*var(--u))] leading-24 max-lg:text-[15px] max-lg:leading-22'
/** Questions / Support card — white, 1 #CAC5CD (Neutral 80), radius 24 */
const CARD = 'flex flex-col overflow-hidden rounded-[calc(24*var(--u))] border border-[#CAC5CD] bg-white max-lg:rounded-[20px]'
/** Toggle answer / Chat with us row — min 56, 16/24 padding, 12 gap */
const ROW = 'flex min-h-56 w-full items-center gap-12 px-24 py-16 text-left transition-colors hover:bg-[#FFFBFF] max-lg:px-16 max-lg:py-14'

export function FaqClient({ faqs }: { faqs: FaqEntry[] }) {
  const router = useRouter()
  const [openId, setOpenId] = useState<string | null>(null)

  // first tags in first-seen order, "Additional" last
  const sections = useMemo(() => {
    const map = new Map<string, FaqEntry[]>()
    faqs.forEach(f => {
      const t = firstTag(f.tags)
      map.set(t, [...(map.get(t) ?? []), f])
    })
    const order = [...map.keys()].filter(t => t !== 'Additional')
    if (map.has('Additional')) order.push('Additional')
    return order.map(title => ({ title, items: map.get(title)! }))
  }, [faqs])

  return (
    <main className={cn(PROFILE_UNIT, 'flex flex-col gap-32 bg-white px-172 pt-48 pb-120 font-(family-name:--font-dm-sans) lg:min-h-[calc(900*var(--u))] max-lg:gap-20 max-lg:px-16 max-lg:pt-16')}>
      {/* Back navigation — 40 round, 0.5 #E6E0E9 */}
      <button
        type='button'
        aria-label='Back'
        onClick={() => (window.history.length > 1 ? router.back() : router.push('/'))}
        className='flex size-40 shrink-0 items-center justify-center rounded-full border-[0.5px] border-[#E6E0E9] transition-colors hover:bg-[#F5EFF7]'
      >
        <ChevronLeft className={cn('size-18 opacity-87', INK)} strokeWidth={2.2} />
      </button>

      {/* FAQ heading — 36/44, 12, 16/24 */}
      <div className='flex flex-col gap-12 max-lg:gap-8'>
        <h1 className={cn('text-[calc(36*var(--u))] leading-44 font-bold max-lg:text-[28px] max-lg:leading-36', INK)}>Frequently asked questions</h1>
        <p className={cn(T_BODY, MUTED)}>Answers to common questions about Privé Plus.</p>
      </div>

      {/* FAQ and support — 1056 + 48 + 472 */}
      <div className='flex items-start gap-48 max-lg:flex-col max-lg:items-stretch max-lg:gap-32'>
        <div className='flex w-1056 min-w-0 flex-col gap-32 max-lg:w-full max-lg:gap-24'>
          {sections.length === 0 ? (
            <p className={cn(T_BODY, MUTED)}>No FAQs yet.</p>
          ) : (
            sections.map(s => (
              <section key={s.title} className='flex flex-col gap-12'>
                <h2 className={T_H4}>{s.title}</h2>
                <div className={CARD}>
                  {s.items.map((f, i) => {
                    const open = openId === f.id
                    return (
                      <Fragment key={f.id}>
                        {/* Divider inset — 24 in from each side, Neutral 90 */}
                        {i > 0 && <div aria-hidden className='mx-24 h-px shrink-0 bg-[#E6E0E9] max-lg:mx-16' />}
                        <button
                          type='button'
                          aria-expanded={open}
                          aria-controls={`faq-${f.id}`}
                          onClick={() => setOpenId(open ? null : f.id)}
                          className={ROW}
                        >
                          <span className={cn(T_BODY, 'flex-1 font-semibold', INK)}>{f.question}</span>
                          <ChevronDown aria-hidden className={cn('size-20 shrink-0 transition-transform', MUTED, open && 'rotate-180')} strokeWidth={2.2} />
                        </button>
                        {open && (
                          // Expanded answer — 0/24/24 padding, 720 max
                          <p id={`faq-${f.id}`} className={cn(T_BODY, MUTED, 'max-w-[calc(720*var(--u)+48*var(--u))] px-24 pb-24 whitespace-pre-line max-lg:max-w-none max-lg:px-16 max-lg:pb-16')}>
                            {f.answer}
                          </p>
                        )}
                      </Fragment>
                    )
                  })}
                </div>
              </section>
            ))
          )}
        </div>

        {/* Support options — 472 */}
        <section className='flex w-472 shrink-0 flex-col gap-12 max-lg:w-full'>
          <h2 className={T_H4}>Still need help?</h2>
          <div className={CARD}>
            <Link href='/support' className={ROW}>
              <MessageSquareText aria-hidden className='size-24 shrink-0 text-[#938F96]' strokeWidth={1.8} />
              <span className={cn(T_BODY, 'flex-1 font-semibold', INK)}>Chat with us</span>
              <ChevronRight aria-hidden className={cn('size-24 shrink-0', MUTED)} strokeWidth={2} />
            </Link>
          </div>
        </section>
      </div>
    </main>
  )
}
