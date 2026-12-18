'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ShieldCheck, X } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { PROFILE_UNIT } from '@/components/sections/profile/units'
import { DEFAULT_FILTERS, PRICE_MAX, PRICE_MIN, SORTS, type ExploreFilters, type ExploreKind } from '@/lib/exploreFilters'
import { BTN_OUTLINE, BTN_PRIMARY, INK, MUTED } from '../ExploreUi'

const KINDS: { key: ExploreKind; label: string }[] = [
  { key: 'dining', label: 'Dining' },
  { key: 'activity', label: 'Activities' },
  { key: 'sightseeing', label: 'Sightseeing' },
]
const STEP = 100
const LABEL = cn('text-[calc(15*var(--u))] leading-22 font-semibold max-lg:text-[14px]', INK)
const fmt = (n: number) => `Rs ${n.toLocaleString('en-US')}${n >= PRICE_MAX ? '+' : ''}`

/** chip in the pop-up — 34 tall; picked: #FFF0EA with an orange ring */
const pill = (on: boolean) =>
  cn(
    'inline-flex h-34 items-center rounded-full border px-12 text-[calc(15*var(--u))] leading-20 transition-colors max-lg:text-[14px]',
    on ? 'border-[#FF4800] bg-[#FFF0EA] font-semibold text-[#FF4800]' : 'border-[#E6E0E9] bg-[#F7F8FA] text-[#454040] hover:border-[#CAC5CD]',
  )

function Switch({ on, onChange, label, tone = 'orange' }: { on: boolean; onChange: (v: boolean) => void; label: string; tone?: 'green' | 'orange' }) {
  return (
    <button
      type='button'
      role='switch'
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cn('relative h-28 w-52 shrink-0 rounded-full transition-colors', on ? (tone === 'green' ? 'bg-[#2E7D32]' : 'bg-[#FF4800]') : 'bg-[#CAC5CD]')}
    >
      <span className={cn('absolute top-3 size-22 rounded-full bg-white shadow transition-[left]', on ? 'left-27' : 'left-3')} />
    </button>
  )
}

/** Figma "Desktop · Filter & sort pop-up" — 640 wide, radius 24, 32 padding, Reset / Apply filters footer. */
export function FilterSortDialog({ open, onOpenChange, value, onApply }: {
  open: boolean
  onOpenChange: (v: boolean) => void
  value: ExploreFilters
  onApply: (f: ExploreFilters) => void
}) {
  // a working copy: nothing changes on the page until "Apply filters"
  const [draft, setDraft] = useState(value)
  // each time it opens, start from what's applied
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setDraft(value)
  }
  const set = (patch: Partial<ExploreFilters>) => setDraft(d => ({ ...d, ...patch }))
  const [lo, hi] = draft.price
  const pct = (n: number) => ((n - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(PROFILE_UNIT, 'block w-640 max-w-[calc(100vw-32px)] overflow-hidden rounded-[calc(24*var(--u))] bg-white p-0 font-(family-name:--font-dm-sans) sm:max-w-[calc(100vw-32px)] max-lg:rounded-[20px]')}
      >
        <div className='flex max-h-[calc(100dvh-96px)] flex-col'>
          <div className='flex items-center justify-between px-32 pt-32 max-lg:px-20 max-lg:pt-20'>
            <DialogTitle className={cn('text-[calc(28*var(--u))] leading-36 font-bold max-lg:text-[22px] max-lg:leading-30', INK)}>Filter &amp; sort</DialogTitle>
            <button type='button' aria-label='Close' onClick={() => onOpenChange(false)} className='flex size-36 items-center justify-center rounded-full hover:bg-[#F5EFF7]'>
              <X className={cn('size-24', INK)} strokeWidth={2} />
            </button>
          </div>

          <div className='flex flex-col gap-32 overflow-y-auto px-32 pt-32 pb-16 max-lg:gap-24 max-lg:px-20 max-lg:pt-20'>
            {/* Verified Local Price only */}
            <div className='flex items-center gap-16'>
              <div className='flex flex-1 flex-col gap-2'>
                <p className='flex items-center gap-6 text-[calc(16*var(--u))] leading-24 font-semibold text-[#2E7D32] max-lg:text-[15px]'>
                  <ShieldCheck aria-hidden className='size-20' strokeWidth={2} />
                  Verified Local Price only
                </p>
                <p className={cn('text-[calc(13*var(--u))] leading-18 max-lg:text-[12px]', MUTED)}>Hide items without verified local rates</p>
              </div>
              <Switch tone='green' on={draft.localPriceOnly} onChange={v => set({ localPriceOnly: v })} label='Verified Local Price only' />
            </div>

            <fieldset className='flex flex-col gap-12'>
              <legend className={cn(LABEL, 'mb-12')}>Sort by</legend>
              <div className='flex flex-wrap gap-8'>
                {SORTS.map(s => (
                  <button key={s.key} type='button' aria-pressed={draft.sort === s.key} onClick={() => set({ sort: s.key })} className={pill(draft.sort === s.key)}>{s.label}</button>
                ))}
              </div>
            </fieldset>

            {/* Price range — two thumbs on one 4 track */}
            <div className='flex flex-col gap-16'>
              <div className='flex items-center justify-between'>
                <p className={LABEL}>Price range</p>
                <p className='text-[calc(15*var(--u))] leading-22 font-semibold text-[#FF4800] max-lg:text-[14px]'>{fmt(lo)} - {fmt(hi)}</p>
              </div>
              <div className='relative h-24'>
                <span className='absolute top-10 h-4 w-full rounded-full bg-[#E6E0E9]' />
                <span className='absolute top-10 h-4 rounded-full bg-[#FF4800]' style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }} />
                {([0, 1] as const).map(i => (
                  <input
                    key={i}
                    type='range'
                    min={PRICE_MIN}
                    max={PRICE_MAX}
                    step={STEP}
                    value={draft.price[i]}
                    aria-label={i === 0 ? 'Lowest price' : 'Highest price'}
                    onChange={e => {
                      const v = Number(e.target.value)
                      set({ price: i === 0 ? [Math.min(v, hi - STEP), hi] : [lo, Math.max(v, lo + STEP)] })
                    }}
                    className='pointer-events-none absolute inset-0 w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-22 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[#FF4800] [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-22 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#FF4800] [&::-webkit-slider-thumb]:bg-white'
                  />
                ))}
              </div>
            </div>

            <fieldset className='flex flex-col gap-12'>
              <legend className={cn(LABEL, 'mb-12')}>Type of listing</legend>
              <div className='flex flex-wrap gap-8'>
                {KINDS.map(k => {
                  const on = draft.kinds.includes(k.key)
                  return (
                    <button key={k.key} type='button' aria-pressed={on} onClick={() => set({ kinds: on ? draft.kinds.filter(x => x !== k.key) : [...draft.kinds, k.key] })} className={pill(on)}>
                      {k.label}
                    </button>
                  )
                })}
              </div>
            </fieldset>

            {/* Exclusive benefits — the Exclusive Deals banner; the switch sits on the art's toggle */}
            <div className='flex flex-col gap-12'>
              <p className={LABEL}>Exclusive benefits</p>
              <div className='relative aspect-576/125 overflow-hidden rounded-[calc(12*var(--u))] max-lg:rounded-[12px]'>
                <Image src='/assets/explore/exclusive-deals.webp' alt='Exclusive Deals' fill sizes='576px' className='object-cover' />
                <span className='absolute right-[3.4%] bottom-[11%]'>
                  <Switch on={draft.dealsOnly} onChange={v => set({ dealsOnly: v })} label='Exclusive deals only' />
                </span>
              </div>
            </div>
          </div>

          {/* Footer — 1 divider, Reset 180 + Apply filters */}
          <div className='flex gap-16 border-t border-[#E6E0E9] px-32 py-20 max-lg:gap-10 max-lg:px-20 max-lg:py-16'>
            <button type='button' onClick={() => setDraft(DEFAULT_FILTERS)} className={cn(BTN_OUTLINE, 'h-52 w-180 max-lg:h-48 max-lg:w-auto max-lg:flex-1')}>Reset</button>
            <button type='button' onClick={() => { onApply(draft); onOpenChange(false) }} className={cn(BTN_PRIMARY, 'h-52 flex-1 max-lg:h-48')}>Apply filters</button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
