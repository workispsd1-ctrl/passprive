'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { BadgePercent, Check, ChevronDown, MapPin, SlidersHorizontal, Star, UtensilsCrossed } from 'lucide-react'
import { cn } from '@/lib/utils'
import { EXPLORE_AREAS, EXPLORE_REGIONS, type ExploreArea } from '@/lib/exploreAreas'
import { DEFAULT_FILTERS, SORTS, applyExploreFilters, filterCount, type ExploreChip, type ExploreFilters, type ExploreItem, type ExploreSort } from '@/lib/exploreFilters'
import { FeedRestaurantCard } from '@/components/sections/dining/FeedRestaurantCard'
import { CompactPlaceCard } from '@/components/sections/tourist/home/TouristCards'
import { BTN_OUTLINE, ExploreFrame, INK, MUTED, chip } from '../ExploreUi'
import { FilterSortDialog } from './FilterSortDialog'

const CHIPS: { key: ExploreChip; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'deals', label: 'Deals' },
  { key: 'dining', label: 'Dining' },
  { key: 'beachside', label: 'Beachside' },
  { key: 'activity', label: 'Activities' },
]

/** Filter / Sort By — 40 tall white pills with a soft shadow, 18/24 */
const TOOL = 'inline-flex h-40 shrink-0 items-center gap-8 rounded-full border border-[#D9D9D9] bg-white px-12 text-[calc(18*var(--u))] leading-24 font-medium shadow-[0_calc(2*var(--u))_calc(6*var(--u))_rgba(0,0,0,0.08)] transition-colors hover:border-[#B5B5B5] max-lg:h-36 max-lg:text-[15px]'

/** Figma "Dining — Desktop 1920": filters + chips, a 2-column result grid and the island map. */
export function ExploreResults({ area, items }: { area: ExploreArea; items: ExploreItem[] }) {
  const [chipKey, setChipKey] = useState<ExploreChip>('all')
  const [filters, setFilters] = useState<ExploreFilters>(DEFAULT_FILTERS)
  const [filterOpen, setFilterOpen] = useState(false)
  const [sortOpen, setSortOpen] = useState(false)

  const shown = useMemo(() => applyExploreFilters(items, chipKey, filters), [items, chipKey, filters])
  const active = filterCount(filters)

  return (
    <ExploreFrame backHref='/explore'>
      {/* Filter + Sort By, then the chips — 56 under the title row */}
      <div className='mt-56 flex items-center gap-16 max-lg:mt-20 max-lg:flex-wrap max-lg:gap-8'>
        <button type='button' onClick={() => setFilterOpen(true)} className={cn(TOOL, INK, active > 0 && 'border-[#FF4800]')}>
          Filter{active > 0 && <span className='flex size-20 items-center justify-center rounded-full bg-[#FF4800] text-[calc(12*var(--u))] text-white max-lg:text-[11px]'>{active}</span>}
          <SlidersHorizontal aria-hidden className='size-20' strokeWidth={1.8} />
        </button>
        <SortMenu open={sortOpen} setOpen={setSortOpen} value={filters.sort} onChange={sort => setFilters(f => ({ ...f, sort }))} />

        <div className='-my-8 ml-36 flex min-w-0 gap-12 overflow-x-auto py-8 [scrollbar-width:none] max-lg:ml-0 max-lg:w-full max-lg:gap-8' role='radiogroup' aria-label='Show'>
          {CHIPS.map(c =>
            c.key === 'deals' ? (
              // "Deals" — the blue pill with the % art
              <button
                key={c.key}
                type='button'
                role='radio'
                aria-checked={chipKey === c.key}
                onClick={() => setChipKey(chipKey === 'deals' ? 'all' : 'deals')}
                className={cn(
                  'inline-flex h-46 shrink-0 items-center gap-6 rounded-full bg-[linear-gradient(90deg,#1B48D8,#3B2DB0)] pr-12 pl-14 text-[calc(16*var(--u))] font-bold text-white shadow-[0_calc(4*var(--u))_calc(10*var(--u))_rgba(27,72,216,0.35)] max-lg:h-38 max-lg:text-[14px]',
                  chipKey === 'deals' && 'ring-2 ring-[#FF4800] ring-offset-2',
                )}
              >
                {c.label}
                <BadgePercent aria-hidden className='size-24 text-[#FFB38F] max-lg:size-20' strokeWidth={2.2} />
              </button>
            ) : (
              <button key={c.key} type='button' role='radio' aria-checked={chipKey === c.key} onClick={() => setChipKey(c.key)} className={cn(chip(chipKey === c.key), 'h-46 px-20 max-lg:h-38')}>
                {c.label}
              </button>
            ),
          )}
        </div>
      </div>

      <div className='mt-48 flex items-start gap-32 max-lg:mt-20 max-lg:flex-col max-lg:gap-24'>
        {/* results — two 448 columns, 24 apart */}
        <section className='flex w-920 min-w-0 flex-col gap-24 max-lg:w-full max-lg:gap-16'>
          <h2 className={cn('text-[calc(22*var(--u))] leading-30 font-bold max-lg:text-[18px] max-lg:leading-26', INK)}>
            {shown.length ? `We have ${shown.length} result${shown.length === 1 ? '' : 's'} for you` : `Nothing to show in ${area.name}`}
          </h2>
          {shown.length ? (
            <ul className='grid grid-cols-2 gap-x-24 gap-y-32 max-sm:grid-cols-1 max-lg:gap-16'>
              {shown.map(item => (
                <li key={item.key} className='min-w-0 [--spacing:0.25rem] [&>a]:w-full!'>
                  {item.kind === 'dining' ? (
                    <FeedRestaurantCard r={item.restaurant} withCost wide />
                  ) : (
                    <CompactPlaceCard place={item.place} category={item.kind === 'activity' ? 'Activity' : 'Sightseeing'} />
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <div className='flex flex-col items-start gap-16 rounded-[calc(16*var(--u))] border border-dashed border-[#CAC5CD] p-32 max-lg:rounded-[16px] max-lg:p-20'>
              <p className={cn('text-[calc(16*var(--u))] leading-24 max-lg:text-[15px]', MUTED)}>
                {items.length ? 'Try another chip or loosen the filters.' : 'We haven’t listed places here yet. Try another location.'}
              </p>
              {items.length ? (
                <button type='button' onClick={() => { setChipKey('all'); setFilters(DEFAULT_FILTERS) }} className={cn(BTN_OUTLINE, 'h-44 max-lg:h-44')}>Clear filters</button>
              ) : (
                <Link href='/explore' className={cn(BTN_OUTLINE, 'h-44 max-lg:h-44')}>Pick another location</Link>
              )}
            </div>
          )}
        </section>

        {/* Map — 624×880, kept in view while the results scroll */}
        <section className='sticky top-112 flex w-624 shrink-0 flex-col gap-16 max-lg:static max-lg:order-first max-lg:w-full'>
          <h2 className={cn('text-[calc(22*var(--u))] leading-30 font-bold max-lg:hidden', INK)}>Map</h2>
          <AreaMap area={area} items={items} />
        </section>
      </div>

      <FilterSortDialog open={filterOpen} onOpenChange={setFilterOpen} value={filters} onApply={setFilters} />
    </ExploreFrame>
  )
}

function SortMenu({ open, setOpen, value, onChange }: { open: boolean; setOpen: (v: boolean) => void; value: ExploreSort; onChange: (s: ExploreSort) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open, setOpen])
  return (
    <div ref={ref} className='relative'>
      <button type='button' aria-haspopup='listbox' aria-expanded={open} onClick={() => setOpen(!open)} className={cn(TOOL, INK, value !== 'nearest' && 'border-[#FF4800]')}>
        Sort By <ChevronDown aria-hidden className={cn('size-20 transition-transform', open && 'rotate-180')} strokeWidth={2} />
      </button>
      {open && (
        <ul role='listbox' className='absolute top-full left-0 z-50 mt-8 w-240 overflow-hidden rounded-[calc(12*var(--u))] border border-[#E6E0E9] bg-white py-4 shadow-[0_calc(8*var(--u))_calc(24*var(--u))_rgba(0,0,0,0.12)] max-lg:w-220 max-lg:rounded-[12px]'>
          {SORTS.map(s => (
            <li key={s.key}>
              <button
                type='button'
                role='option'
                aria-selected={value === s.key}
                onClick={() => { onChange(s.key); setOpen(false) }}
                className={cn('flex w-full items-center gap-8 px-16 py-10 text-left text-[calc(15*var(--u))] leading-22 hover:bg-[#F7F8FA] max-lg:text-[14px]', value === s.key ? 'font-semibold text-[#FF4800]' : INK)}
              >
                <span className='flex-1'>{s.label}</span>
                {value === s.key && <Check aria-hidden className='size-16' strokeWidth={2.4} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Explore Mauritius map — the island art, the location switcher and live counts. */
function AreaMap({ area, items }: { area: ExploreArea; items: ExploreItem[] }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const counts = {
    dining: items.filter(i => i.kind === 'dining').length,
    activity: items.filter(i => i.kind === 'activity').length,
    sightseeing: items.filter(i => i.kind === 'sightseeing').length,
  }
  const pin = 'absolute flex items-center gap-6 rounded-full px-12 py-6 text-[calc(16*var(--u))] leading-22 font-semibold whitespace-nowrap text-white shadow-[0_calc(4*var(--u))_calc(10*var(--u))_rgba(0,0,0,0.25)] max-lg:text-[13px]'

  return (
    <div className='relative h-880 overflow-hidden rounded-[calc(16*var(--u))] bg-[linear-gradient(180deg,#2B5C8C_0%,#1E4C86_45%,#2C6FA8_100%)] max-lg:h-[min(120vw,520px)] max-lg:rounded-[16px]'>
      <div className='absolute inset-x-0 top-56 flex flex-col items-center max-lg:top-48'>
        <p className='font-(family-name:--font-playfair) text-[calc(56*var(--u))] leading-64 tracking-[0.08em] text-[#EADBB0] max-lg:text-[32px] max-lg:leading-38'>MAURITIUS</p>
        <p className='text-[calc(18*var(--u))] leading-24 tracking-[0.2em] text-[#EADBB0]/85 max-lg:text-[12px]'>LUXURY ISLE</p>
      </div>
      <Image src='/assets/explore/island.webp' alt={`Map of Mauritius, ${area.name}`} width={758} height={560} sizes='(min-width: 1024px) 40vw, 100vw' className='absolute top-180 left-1/2 w-[150%] max-w-none -translate-x-[38%] [mask-image:linear-gradient(to_bottom,transparent,black_22%),linear-gradient(to_right,transparent,black_30%)] [mask-composite:intersect] max-lg:top-112' />

      {counts.dining > 0 && <span className={cn(pin, 'top-[33%] left-[39%] bg-[#FF4800]')}><UtensilsCrossed aria-hidden className='size-16' strokeWidth={2.4} />{counts.dining} dining</span>}
      {counts.activity > 0 && <span className={cn(pin, 'top-[52%] left-[62%] bg-[#1D1B20]')}><Star aria-hidden className='size-16' strokeWidth={2.4} />{counts.activity} {counts.activity === 1 ? 'activity' : 'activities'}</span>}
      {counts.sightseeing > 0 && <span className={cn(pin, 'top-[66%] left-[10%] bg-[#1D1B20]')}><Star aria-hidden className='size-16' strokeWidth={2.4} />{counts.sightseeing} sightseeing</span>}

      {/* location switcher — "Grand Baie, North" */}
      <div className='absolute top-24 left-24 max-lg:top-16 max-lg:left-16'>
        <button type='button' aria-haspopup='listbox' aria-expanded={open} onClick={() => setOpen(o => !o)} className={cn('flex h-40 items-center gap-8 rounded-full bg-white px-16 text-[calc(16*var(--u))] leading-22 font-semibold shadow-[0_calc(2*var(--u))_calc(8*var(--u))_rgba(0,0,0,0.15)] max-lg:h-36 max-lg:text-[14px]', INK)}>
          <MapPin aria-hidden className='size-18 text-[#FF4800]' strokeWidth={2.2} />
          {area.name}, {area.region}
          <ChevronDown aria-hidden className={cn('size-18 transition-transform', open && 'rotate-180')} strokeWidth={2.2} />
        </button>
        {open && (
          <div role='listbox' className='absolute top-48 left-0 z-10 max-h-[calc(560*var(--u))] w-260 overflow-y-auto rounded-[calc(12*var(--u))] bg-white py-8 shadow-[0_calc(8*var(--u))_calc(24*var(--u))_rgba(0,0,0,0.2)] max-lg:max-h-[360px] max-lg:w-240 max-lg:rounded-[12px]'>
            {EXPLORE_REGIONS.map(region => (
              <div key={region}>
                <p className={cn('px-16 pt-8 pb-4 text-[calc(12*var(--u))] font-semibold tracking-wide uppercase max-lg:text-[11px]', MUTED)}>{region}</p>
                {EXPLORE_AREAS.filter(a => a.region === region).map(a => (
                  <button
                    key={a.slug}
                    type='button'
                    role='option'
                    aria-selected={a.slug === area.slug}
                    onClick={() => { setOpen(false); if (a.slug !== area.slug) router.push(`/explore/${a.slug}`) }}
                    className={cn('flex w-full items-center justify-between px-16 py-8 text-left text-[calc(15*var(--u))] hover:bg-[#F7F8FA] max-lg:text-[14px]', a.slug === area.slug ? 'font-semibold text-[#FF4800]' : INK)}
                  >
                    {a.name}
                    {a.slug === area.slug && <Check aria-hidden className='size-16' strokeWidth={2.4} />}
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
