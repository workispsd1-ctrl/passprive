'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Check, Heart, MapPin, Plus, Share, SlidersHorizontal, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatCreated } from '@/lib/formatCreated'
import { useSaved } from '@/lib/context/SavedContext'
import type { Hotlist, Section, Venue } from '@/lib/services/hotlists'
import { AddToListModal } from './AddToListModal'
import { IconCircle, PageHeader, PrimaryPill, useDismiss, useUndoable } from './shared'

const FILTERS: { id: 'all' | Section; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'dining', label: 'Dining' },
  { id: 'wellness', label: 'Wellness' },
  { id: 'stores', label: 'Stores' },
]

/**
 * One wishlist list (Figma "Flow- Wishlist": Weekend brunch, Removed with
 * Undo, Add places, New list populated). App parity: SavedListDetail.jsx
 * (share, filter, add) — the heart on a card removes it, with Undo.
 * `saved` = the user's places in their other lists (the Add places picks).
 */
export function ListDetailClient({ list, saved }: { list: Hotlist; saved: Venue[] }) {
  const router = useRouter()
  const { setSaved } = useSaved()
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const [filter, setFilter] = useState<'all' | Section>('all')
  const [filterOpen, setFilterOpen] = useState(false)
  const filterRef = useRef<HTMLDivElement>(null)
  const [addOpen, setAddOpen] = useState(false)
  const { run, notify, toast } = useUndoable()

  useDismiss(filterRef, filterOpen, () => setFilterOpen(false))

  const items = list.items.filter(v => !hidden.has(v.id))
  const shown = filter === 'all' ? items : items.filter(v => v.section === filter)
  const counts = Object.fromEntries(
    FILTERS.map(f => [f.id, f.id === 'all' ? items.length : items.filter(v => v.section === f.id).length]),
  )

  const unhide = (id: string) =>
    setHidden(prev => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })

  function remove(v: Venue) {
    setHidden(prev => new Set(prev).add(v.id))
    run(
      'Removed from this list',
      () => {
        fetch(`/api/saves/lists/${list.id}/items`, {
          method: 'POST',
          keepalive: true,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ remove: [v.id] }),
        })
          .then(res => (res.ok ? res.json() : Promise.reject()))
          .then((d: { savedAnywhere?: Record<string, boolean> }) => {
            setSaved(v.id, !!d.savedAnywhere?.[v.id])
            router.refresh()
          })
          .catch(() => {
            unhide(v.id)
            notify("Couldn't remove it. Please try again.")
          })
      },
      () => unhide(v.id),
    )
  }

  async function share() {
    const origin = window.location.origin
    const text = [list.name, ...items.map(v => `• ${v.name} — ${origin}${v.href}`)].join('\n')
    try {
      if (navigator.share) {
        await navigator.share({ title: list.name, text })
        return
      }
      await navigator.clipboard.writeText(text)
      notify('List copied to clipboard')
    } catch {
      /* share sheet dismissed */
    }
  }

  return (
    <div>
      <PageHeader
        title={list.name}
        back='/saved'
        actions={
          <>
            <IconCircle label='Share list' onClick={share}>
              <Share className='size-19 max-lg:size-17' strokeWidth={1.4} />
            </IconCircle>
            <div ref={filterRef} className='relative'>
              <IconCircle label='Filter' active={filter !== 'all'} onClick={() => setFilterOpen(o => !o)}>
                <SlidersHorizontal className='size-19 text-[#454040] max-lg:size-17' strokeWidth={1.2} />
              </IconCircle>
              {filterOpen && (
                <div
                  role='menu'
                  className='absolute top-full right-0 z-30 mt-8 w-200 overflow-hidden rounded-[calc(12*var(--u))] border border-[#EBEBEB] bg-white py-4 shadow-[0_calc(8*var(--u))_calc(24*var(--u))_rgba(0,0,0,0.12)] animate-in fade-in-0 zoom-in-95 max-lg:w-176'
                >
                  {FILTERS.map(f => (
                    <button
                      key={f.id}
                      type='button'
                      role='menuitemradio'
                      aria-checked={filter === f.id}
                      onClick={() => {
                        setFilter(f.id)
                        setFilterOpen(false)
                      }}
                      className='flex w-full items-center justify-between px-16 py-10 text-left text-[calc(14*var(--u))] leading-20 text-[#2C2D32] hover:bg-[#FAFAFA]'
                    >
                      <span className={cn(filter === f.id && 'font-semibold text-[#FF4800]')}>
                        {f.label}
                        <span className='ml-6 text-[calc(12*var(--u))] text-[#9E9E9E]'>{counts[f.id]}</span>
                      </span>
                      {filter === f.id && <Check className='size-14 text-[#FF4800]' strokeWidth={3} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {items.length > 0 && (
              <PrimaryPill onClick={() => setAddOpen(true)} className='ml-12 max-lg:hidden'>
                <Plus aria-hidden className='size-16' strokeWidth={2.4} />
                Add places
              </PrimaryPill>
            )}
          </>
        }
      />

      {/* Figma "Collection metadata" 4 under the header; "Saved places grid" 40 under that */}
      <div className='flex flex-col gap-40 px-172 pt-4 pb-80 max-lg:gap-16 max-lg:px-16 max-lg:pt-2 max-lg:pb-28'>
        <p className='text-[calc(14*var(--u))] leading-20 text-[#322F35] max-lg:text-[13px] max-lg:leading-18'>
          {items.length} saved
          {list.createdAt ? ` · ${formatCreated(list.createdAt)}` : ''}
        </p>

        {items.length === 0 ? (
          // Figma "Empty collection state": 520 wide, centred (top 340), gap 24
          <div className='flex min-h-640 flex-col items-center justify-center gap-24 text-center max-lg:min-h-[55vh] max-lg:gap-20'>
            <div className='flex w-520 max-w-full flex-col gap-8'>
              <p className='text-[calc(18*var(--u))] leading-26 font-bold text-[#322F35] max-lg:text-[18px] max-lg:leading-26'>This list is empty</p>
              <p className='text-[calc(14*var(--u))] leading-20 text-[#322F35] max-lg:text-[14px] max-lg:leading-20'>Start adding your favourite spots</p>
            </div>
            <PrimaryPill onClick={() => setAddOpen(true)}>
              <Plus aria-hidden className='size-16' strokeWidth={2.4} />
              Add places
            </PrimaryPill>
          </div>
        ) : shown.length === 0 ? (
          <p className='py-80 text-center text-[calc(16*var(--u))] leading-24 text-[#322F35] max-lg:text-[14px]'>Nothing in this list matches the filter.</p>
        ) : (
          // Figma "Saved places grid": 4 per row (376), gap 24
          <div className='grid grid-cols-4 gap-24 max-lg:grid-cols-1 max-lg:gap-12 md:max-lg:grid-cols-2'>
            {shown.map(v => (
              <VenueCard key={v.id} venue={v} onRemove={() => remove(v)} />
            ))}
          </div>
        )}
      </div>

      {/* phones: floating Add places — app parity: SavedListDetail FAB */}
      {items.length > 0 && (
        <div className='fixed inset-x-0 bottom-96 z-40 flex justify-center lg:hidden'>
          <PrimaryPill onClick={() => setAddOpen(true)}>
            <Plus aria-hidden className='size-16' strokeWidth={2.4} />
            Add places
          </PrimaryPill>
        </div>
      )}

      <AddToListModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        listId={list.id}
        listName={list.name}
        existing={items}
        saved={saved}
        onSaved={() => router.refresh()}
      />

      {toast}
    </div>
  )
}

/**
 * Figma "… saved place": 376 × 336 card (4 per row), padding 16, 1px #EBEBEB,
 * radius 16; 208-tall photo (radius 12); 18/26 name, 12px pin + 12/18 area,
 * 10/16 category badge + green rating pill (gap 6 / 8); the 42 filled heart
 * at the right removes the place from this list (with Undo).
 */
function VenueCard({ venue, onRemove }: { venue: Venue; onRemove: () => void }) {
  return (
    <div className='group relative flex flex-col gap-16 rounded-[calc(16*var(--u))] border border-[#EBEBEB] bg-white p-16 shadow-[0_calc(4*var(--u))_calc(12*var(--u))_rgba(0,0,0,0.0196)] transition-shadow hover:shadow-[0_calc(6*var(--u))_calc(18*var(--u))_rgba(0,0,0,0.07)] max-lg:gap-12 max-lg:p-12'>
      <Link href={venue.href} aria-label={venue.name} className='absolute inset-0 z-0 rounded-[calc(16*var(--u))]' />

      <div className='relative h-208 overflow-hidden rounded-[calc(12*var(--u))] bg-[#F1F1F1] max-lg:h-180 max-lg:rounded-[12px]'>
        {venue.image && <Image src={venue.image} alt='' fill sizes='(min-width: 1024px) 18vw, (min-width: 768px) 45vw, 92vw' className='object-cover transition-transform duration-300 group-hover:scale-[1.03]' />}
      </div>

      <div className='flex items-start gap-16'>
        <div className='flex min-w-0 flex-1 flex-col gap-6'>
          <p className='truncate text-[calc(18*var(--u))] leading-26 font-bold text-[#322F35] max-lg:text-[16px] max-lg:leading-22'>{venue.name}</p>
          {venue.location && (
            <p className='flex items-center gap-4 text-[calc(12*var(--u))] leading-18 text-[#322F35] max-lg:text-[12px]'>
              <MapPin aria-hidden className='size-12 shrink-0 text-[#595B61]' strokeWidth={1.4} />
              <span className='truncate'>{venue.location}</span>
            </p>
          )}
          <div className='flex items-center gap-8'>
            {venue.category && (
              <span className='max-w-[70%] truncate rounded-[calc(14*var(--u))] bg-[#F5F5F5] px-8 py-2 text-[calc(10*var(--u))] leading-16 font-bold text-[#322F35] max-lg:rounded-full max-lg:text-[10px]'>
                {venue.category}
              </span>
            )}
            {venue.rating ? (
              <span className='inline-flex h-17 items-center gap-3 rounded-full bg-[#217C00] px-6 text-[calc(10*var(--u))] leading-16 font-bold text-white max-lg:h-18 max-lg:text-[10px]'>
                {venue.rating.toFixed(1)}
                <Star aria-hidden className='size-7 fill-white' strokeWidth={0} />
              </span>
            ) : null}
          </div>
        </div>

        <button
          type='button'
          aria-label={`Remove ${venue.name}`}
          onClick={onRemove}
          className='relative z-1 -mt-3 flex size-42 shrink-0 items-center justify-center rounded-full text-[#FF4800] transition-transform hover:scale-110 max-lg:size-40'
        >
          <Heart aria-hidden className='size-24 fill-[#FF4800]' strokeWidth={1.6} />
        </button>
      </div>
    </div>
  )
}
