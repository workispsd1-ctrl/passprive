'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Check, ChevronLeft, CircleCheck, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PROFILE_UNIT } from '@/components/sections/profile/units'
import { FEEDBACK_MAX, FEEDBACK_TOPICS, RATING_LABELS, type FeedbackTopic } from '@/lib/feedback'

// Figma tokens: ink #111827, muted #4B5563, border #E5E7EB
const INK = 'text-[#111827]'
const MUTED = 'text-[#4B5563]'
const LABEL = cn('text-[calc(16*var(--u))] leading-24 font-bold max-lg:text-[15px] max-lg:leading-22', INK)
const BODY = 'text-[calc(16*var(--u))] leading-24 max-lg:text-[15px] max-lg:leading-22'
const SMALL = 'text-[calc(12*var(--u))] leading-18 max-lg:text-[12px]'
const BUTTON = 'flex h-54 w-280 items-center justify-center rounded-full text-[calc(16*var(--u))] font-semibold tracking-[-0.02em] transition-colors max-lg:h-50 max-lg:w-full max-lg:text-[15px]'

export function ShareFeedback({ contactVia }: { contactVia: string }) {
  const router = useRouter()
  const [topic, setTopic] = useState<FeedbackTopic | null>(null)
  const [rating, setRating] = useState(0)
  const [message, setMessage] = useState('')
  const [contact, setContact] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const ready = !!topic && message.trim().length > 0 && !busy
  const back = () => (window.history.length > 1 ? router.back() : router.push('/profile'))

  async function send() {
    if (!ready) return
    setBusy(true)
    setError('')
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, rating: rating || null, message, contact }),
    }).catch(() => null)
    const data = (await res?.json().catch(() => null)) as { error?: string } | null
    setBusy(false)
    if (!res?.ok) { setError(data?.error ?? 'Could not send your feedback. Please try again.'); return }
    setSent(true)
    window.scrollTo({ top: 0 })
  }

  return (
    <main className={cn(PROFILE_UNIT, 'bg-white px-172 pt-40 pb-120 font-(family-name:--font-dm-sans) lg:min-h-[calc(1080*var(--u))] max-lg:px-16 max-lg:pt-16 max-lg:pb-48')}>
      {/* Figma "Feedback navigation": 64 tall, 40 back button, 12 gap, 16/24 semibold */}
      <div className='flex h-64 items-center gap-12 max-lg:h-48'>
        <button
          type='button'
          aria-label='Back'
          onClick={back}
          className='flex size-40 shrink-0 items-center justify-center rounded-full bg-[#FFFBFF] transition-colors hover:bg-[#F5EFF7]'
        >
          <ChevronLeft className='size-18 text-[#322F35]' strokeWidth={2.2} />
        </button>
        <h1 className='text-[calc(16*var(--u))] leading-24 font-semibold text-[#322F35] max-lg:text-[16px]'>Share feedback</h1>
      </div>

      {sent ? (
        <Sent contactVia={contact ? contactVia : ''} />
      ) : (
        <div className='mt-80 flex items-start justify-between gap-48 max-lg:mt-16 max-lg:flex-col max-lg:gap-24'>
          {/* Figma "Feedback introduction": 600 wide */}
          <div className='flex w-600 flex-col gap-16 max-lg:w-full max-lg:gap-8'>
            <h2 className={cn('text-[calc(32*var(--u))] leading-40 font-bold max-lg:text-[24px] max-lg:leading-32', INK)}>Help us make Privé better</h2>
            <p className={cn(BODY, MUTED)}>Tell us what you love or what we could do differently.</p>
          </div>

          {/* Figma "Feedback form": 800 wide, sections 32 apart */}
          <form
            className='flex w-800 flex-col max-lg:w-full'
            onSubmit={e => { e.preventDefault(); send() }}
          >
            <div className='flex flex-col gap-32 max-lg:gap-24'>
              <fieldset className='flex flex-col gap-16 max-lg:gap-12'>
                <legend className={cn(LABEL, 'mb-16 max-lg:mb-12')}>What is your feedback about?</legend>
                <div className='grid grid-cols-4 gap-8 max-sm:grid-cols-2'>
                  {FEEDBACK_TOPICS.map(t => {
                    const on = topic === t
                    return (
                      <button
                        key={t}
                        type='button'
                        aria-pressed={on}
                        onClick={() => setTopic(t)}
                        className={cn(
                          'flex h-48 items-center justify-center rounded-full border bg-white px-8 text-[calc(14*var(--u))] leading-20 transition-colors max-lg:h-44 max-lg:text-[14px]',
                          on ? 'border-[1.5px] border-[#FF4800] font-medium text-[#FF4800]' : cn('border-[#E5E7EB] hover:border-[#CAC5CD]', INK),
                        )}
                      >
                        {t}
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              <fieldset className='flex flex-col'>
                <legend className={cn(LABEL, 'mb-16 max-lg:mb-12')}>How was your experience? (optional)</legend>
                <div className='flex items-center gap-12 max-lg:gap-8'>
                  {[1, 2, 3, 4, 5].map(v => (
                    <button
                      key={v}
                      type='button'
                      aria-label={`Rate ${v} out of 5`}
                      aria-pressed={v === rating}
                      // tap the picked star again to clear the (optional) rating
                      onClick={() => setRating(r => (r === v ? 0 : v))}
                      className='flex size-40 items-center justify-center rounded-full transition-colors hover:bg-[#FFF4EF]'
                    >
                      <span
                        aria-hidden
                        className={cn('size-32 [mask:url(/assets/feedback/star.svg)_center/contain_no-repeat]', v <= rating ? 'bg-[#FF4800]' : 'bg-[#4B5563]')}
                      />
                    </button>
                  ))}
                  {rating > 0 && <span className={cn(SMALL, 'font-semibold text-[#FF4800]')}>{RATING_LABELS[rating - 1]}</span>}
                </div>
              </fieldset>

              <div className='flex flex-col gap-8'>
                <label htmlFor='feedback-message' className={LABEL}>Your feedback *</label>
                <textarea
                  id='feedback-message'
                  required
                  value={message}
                  maxLength={FEEDBACK_MAX}
                  onChange={e => setMessage(e.target.value)}
                  placeholder='What worked well? What could be better?'
                  className={cn(BODY, INK, 'h-240 resize-none rounded-[calc(8*var(--u))] border border-[#E5E7EB] bg-white p-16 outline-none placeholder:text-[#4B5563] focus:border-[#FF4800] max-lg:h-180 max-lg:rounded-[8px]')}
                />
                <p className={cn(SMALL, MUTED, 'text-right')} aria-live='polite'>
                  {message.length.toLocaleString('en-US')} / {FEEDBACK_MAX.toLocaleString('en-US')} characters
                </p>
              </div>

              {/* Figma "Optional reply consent" */}
              <label className='flex cursor-pointer items-start gap-8'>
                <input type='checkbox' checked={contact} onChange={e => setContact(e.target.checked)} className='peer sr-only' />
                <span
                  aria-hidden
                  className={cn(
                    'mt-3 ml-3 mr-3 flex size-18 shrink-0 items-center justify-center rounded-[3px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#FF4800]/40',
                    contact ? 'border-[#FF4800] bg-white text-[#FF4800]' : 'border-[#4B5563] bg-white',
                  )}
                >
                  {contact && <Check className='size-14' strokeWidth={3} />}
                </span>
                <span className='flex min-w-0 flex-col'>
                  <span className={cn(BODY, INK, 'font-medium')}>You can contact me about my feedback</span>
                  {contactVia && <span className={cn(SMALL, MUTED, 'truncate')}>{contactVia}</span>}
                </span>
              </label>
            </div>

            {error && <p role='alert' className='mt-16 text-[calc(14*var(--u))] font-semibold text-red-600 max-lg:text-[14px]'>{error}</p>}

            <button
              type='submit'
              disabled={!ready}
              className={cn(BUTTON, 'mt-32 max-lg:mt-24', ready ? 'bg-[#FF4800] text-white hover:bg-brand-dark' : busy ? 'bg-[#FF4800] text-white opacity-70' : 'bg-[#E5E7EB] text-[#4B5563]')}
            >
              {busy ? <Loader2 className='size-20 animate-spin' /> : 'Send feedback'}
            </button>
            <p className={cn(SMALL, MUTED, 'mt-14')}>
              For urgent help, use <Link href='/support' className='underline-offset-2 hover:underline'>“Chat with us”</Link> in your profile.
            </p>
          </form>
        </div>
      )}
    </main>
  )
}

/** Figma "Share feedback — Sent": 640 wide, centred, 136 below the nav. */
function Sent({ contactVia }: { contactVia: string }) {
  return (
    <div className='mx-auto mt-136 flex w-640 flex-col items-center text-center max-lg:mt-40 max-lg:w-full'>
      <CircleCheck aria-hidden className='size-72 text-[#2E9E4F] max-lg:size-60' strokeWidth={2.4} />
      <h2 className={cn('mt-32 text-[calc(32*var(--u))] leading-40 font-bold max-lg:mt-24 max-lg:text-[26px] max-lg:leading-34', INK)} role='status'>
        Thanks for sharing!
      </h2>
      <p className={cn(BODY, MUTED, 'mt-16 max-lg:mt-8')}>Your feedback helps us make every Privé experience a little better.</p>

      <div className='mt-32 flex w-full flex-col items-center rounded-[calc(16*var(--u))] bg-[#F6F7F9] p-32 max-lg:mt-24 max-lg:rounded-[16px] max-lg:p-20'>
        <p className={cn(LABEL)}>We’re listening</p>
        <p className={cn(BODY, MUTED, 'mt-12 max-w-460')}>
          {contactVia ? 'Our team will review your feedback. If we need to follow up, we’ll contact you at' : 'Our team will review your feedback and use it to make Privé better.'}
        </p>
        {contactVia && <p className={cn(BODY, INK, 'mt-12 font-medium break-all')}>{contactVia}</p>}
      </div>

      <Link href='/profile' className={cn(BUTTON, 'mt-40 bg-[#FF4800] text-white hover:bg-brand-dark max-lg:mt-32')}>Back to profile</Link>
      <p className={cn(SMALL, MUTED, 'mt-16')}>Thank you for helping us improve.</p>
    </div>
  )
}
