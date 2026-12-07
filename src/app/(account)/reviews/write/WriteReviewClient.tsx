'use client'

/* eslint-disable @next/next/no-img-element -- static Figma icons and local previews of the member's own photos */
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, X } from 'lucide-react'
import { REVIEW_MAX_TEXT } from '@/lib/reviews'
import { REVIEW_PHOTO_MAX, REVIEW_PHOTO_TYPES, shrinkPhoto } from '@/lib/reviewPhotos'
import { RATING_LABELS } from '@/lib/reviewVisits'
import { cn } from '@/lib/utils'
import {
  BUTTON_PRIMARY, REVIEW_CARD, REVIEW_PAGE, ReviewsHeading, StarRow,
  TEXT_BODY, TEXT_H2, TEXT_H3, TEXT_H4, TEXT_MUTED,
} from '@/components/sections/reviews/ReviewUi'

type Props = { restaurantId: string; name: string; detail: string; authorName: string }
type Done = { approved: boolean; photosSaved: boolean; rating: number; text: string }

/** Write a review → Review submitted — Figma: Flow – Your reviews. */
export function WriteReviewClient({ restaurantId, name, detail, authorName }: Props) {
  const router = useRouter()
  const fileInput = useRef<HTMLInputElement>(null)
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [text, setText] = useState('')
  const [photos, setPhotos] = useState<{ file: File; url: string }[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState<Done | null>(null)

  // free the previews when leaving the page
  const photosRef = useRef(photos)
  useEffect(() => { photosRef.current = photos }, [photos])
  useEffect(() => () => photosRef.current.forEach(p => URL.revokeObjectURL(p.url)), [])

  function addPhotos(files: FileList | null) {
    const list = [...(files ?? [])].filter(f => REVIEW_PHOTO_TYPES[f.type])
    setPhotos(current => {
      const added = list.slice(0, REVIEW_PHOTO_MAX - current.length).map(file => ({ file, url: URL.createObjectURL(file) }))
      return [...current, ...added]
    })
    if (fileInput.current) fileInput.current.value = ''
  }

  function removePhoto(url: string) {
    URL.revokeObjectURL(url)
    setPhotos(list => list.filter(p => p.url !== url))
  }

  async function submit() {
    if (!rating || submitting) return
    setSubmitting(true)
    setError('')
    const form = new FormData()
    form.set('entityId', restaurantId)
    form.set('rating', String(rating))
    form.set('text', text)
    for (const photo of await Promise.all(photos.map(p => shrinkPhoto(p.file)))) form.append('photos', photo)
    const res = await fetch('/api/reviews/restaurant', { method: 'POST', body: form }).catch(() => null)
    const data = (await res?.json().catch(() => ({}))) as { error?: string; approved?: boolean; photosSaved?: boolean } | undefined
    setSubmitting(false)
    if (!res?.ok) { setError(data?.error ?? 'Could not submit your review. Please try again.'); return }
    setDone({ approved: data?.approved === true, photosSaved: data?.photosSaved !== false, rating, text: text.trim() })
    window.scrollTo({ top: 0 })
  }

  if (done) {
    return (
      <div className={REVIEW_PAGE}>
        <ReviewsHeading title='Your reviews' onBack={() => router.push('/reviews')} />
        <div className='flex flex-col items-center gap-32 pt-64 max-lg:pt-16'>
          <div className='flex w-640 max-w-full flex-col items-center gap-16 text-center'>
            <img src='/assets/reviews/check-circle.svg' alt='' width={64} height={64} className='size-64 max-lg:size-56' />
            <h2 className={TEXT_H2}>Thanks for sharing!</h2>
            <p className={cn(TEXT_BODY, 'text-[#605D64]')}>
              {done.approved
                ? `Your review for ${name} is now published. You’re helping others discover a great experience.`
                : `Your review for ${name} has been submitted and will be published once it’s approved.`}
              {!done.photosSaved && ' We couldn’t save your photos, so it went without them.'}
            </p>
          </div>
          <div className={cn(REVIEW_CARD, 'flex w-640 max-w-full flex-col gap-16 max-lg:gap-12')}>
            <p className={TEXT_H4}>{name}</p>
            <StarRow rating={done.rating} className='justify-center' />
            {done.text && <p className={cn(TEXT_BODY, 'wrap-break-word')}>{done.text}</p>}
            <p className={TEXT_MUTED}>{done.approved ? 'Published just now' : 'Submitted just now · Awaiting approval'}</p>
          </div>
          <button type='button' onClick={() => router.push('/reviews')} className={cn(BUTTON_PRIMARY, 'w-280 max-lg:w-full max-lg:max-w-[320px]')}>
            View your reviews
          </button>
        </div>
      </div>
    )
  }

  const shown = hover || rating

  return (
    <div className={REVIEW_PAGE}>
      <ReviewsHeading title='Write a review' />
      <div className='flex items-start gap-48 max-lg:flex-col max-lg:items-stretch max-lg:gap-24'>
        <div className='flex w-480 shrink-0 flex-col gap-32 max-lg:w-full max-lg:gap-24'>
          <div className={cn(REVIEW_CARD, 'flex flex-col gap-12 max-lg:gap-6')}>
            <p className={TEXT_H4}>{name}</p>
            <p className={TEXT_MUTED}>{detail}</p>
          </div>
          <div className='flex flex-col gap-16 max-lg:gap-12'>
            <h2 className={TEXT_H3}>How was your experience?</h2>
            <div className='flex gap-12' role='radiogroup' aria-label='Your rating' onMouseLeave={() => setHover(0)}>
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  type='button'
                  role='radio'
                  aria-checked={rating === n}
                  aria-label={`${n} star${n > 1 ? 's' : ''} — ${RATING_LABELS[n]}`}
                  onClick={() => setRating(n)}
                  onMouseEnter={() => setHover(n)}
                  className='size-32 shrink-0 transition-transform hover:scale-110 max-lg:size-36'
                >
                  <img src={n <= shown ? '/assets/reviews/star-filled-32.svg' : '/assets/reviews/star-empty.svg'} alt='' width={32} height={32} className='size-full' />
                </button>
              ))}
            </div>
            <p className={cn(TEXT_BODY, !shown && 'text-[#605D64]')}>{shown ? RATING_LABELS[shown] : 'Tap a star to rate your visit'}</p>
          </div>
        </div>

        <div className='flex min-w-0 flex-1 flex-col gap-32 max-lg:gap-24'>
          <div className='flex flex-col gap-8'>
            <label htmlFor='review-text' className={TEXT_H4}>Tell us more</label>
            <textarea
              id='review-text'
              value={text}
              maxLength={REVIEW_MAX_TEXT}
              onChange={e => setText(e.target.value.slice(0, REVIEW_MAX_TEXT))}
              placeholder='What made your visit memorable? Food, service, atmosphere…'
              className={cn(REVIEW_CARD, TEXT_BODY, 'h-240 min-h-140 w-full resize-none outline-none placeholder:text-[#938F99] focus:border-[#FF4800] max-lg:h-176')}
            />
            <p className={cn(TEXT_MUTED, 'text-right')}>
              {text.length.toLocaleString('en-GB')} / {REVIEW_MAX_TEXT.toLocaleString('en-GB')} characters
            </p>
          </div>

          <div className='flex flex-col gap-8'>
            <p className={TEXT_H4}>Add photos (optional)</p>
            <div className='flex flex-wrap items-center gap-12'>
              {photos.length < REVIEW_PHOTO_MAX && (
                <button
                  type='button'
                  onClick={() => fileInput.current?.click()}
                  className='flex w-198 items-center gap-12 rounded-[calc(12*var(--u))] border border-[#E6E0E9] bg-white p-16 text-left transition-colors hover:bg-[#FAF7FB] max-lg:w-auto max-lg:p-12'
                >
                  <img src='/assets/reviews/add.svg' alt='' width={24} height={24} className='size-24 shrink-0 max-lg:size-20' />
                  <span className='flex-1 text-[calc(14*var(--u))] leading-20 font-medium text-[#605D64] max-lg:text-[13px]'>
                    {photos.length ? `Add ${REVIEW_PHOTO_MAX - photos.length} more` : `Add up to ${REVIEW_PHOTO_MAX} photos`}
                  </span>
                </button>
              )}
              {photos.map(photo => (
                <span key={photo.url} className='relative size-58 overflow-hidden rounded-[calc(12*var(--u))] bg-[#F5EFF7] max-lg:size-56'>
                  <img src={photo.url} alt='Your added photo' className='size-full object-cover' />
                  <button
                    type='button'
                    onClick={() => removePhoto(photo.url)}
                    aria-label='Remove photo'
                    className='absolute top-4 right-4 flex size-16 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80'
                  >
                    <X className="size-10" />
                  </button>
                </span>
              ))}
              <input
                ref={fileInput}
                type='file'
                accept={Object.keys(REVIEW_PHOTO_TYPES).join(',')}
                multiple
                hidden
                onChange={e => addPhotos(e.target.files)}
              />
            </div>
          </div>

          <p className={TEXT_MUTED}>
            {authorName ? `Your review will be public under ${authorName}.` : 'Your review will be public.'} Please keep it honest and respectful.
          </p>

          {error && <p role='alert' className={cn(TEXT_MUTED, 'font-medium text-[#C62828]')}>{error}</p>}

          <button type='button' disabled={!rating || submitting} onClick={submit} className={cn(BUTTON_PRIMARY, 'w-240 gap-8 max-lg:w-full')}>
            {submitting && <Loader2 className='size-18 animate-spin max-lg:size-16' />}
            Submit review
          </button>
        </div>
      </div>
    </div>
  )
}
