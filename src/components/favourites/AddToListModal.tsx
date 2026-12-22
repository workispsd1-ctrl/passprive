'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { Dialog } from '@base-ui/react/dialog'
import { Heart, Search, X } from 'lucide-react'
import { useSaved } from '@/lib/context/SavedContext'
import type { SearchDataset } from '@/app/api/search/dataset/route'
import type { Venue } from '@/lib/services/hotlists'
import { cn } from '@/lib/utils'
import { FAV_UNIT } from './unit'

type Option = { id: string; type: 'RESTAURANT' | 'STORE'; name: string; image: string | null; subtitle: string }

// the search dataset is the same for every list on the page — fetch it once
let datasetPromise: Promise<Option[]> | null = null
function loadOptions(): Promise<Option[]> {
  datasetPromise ??= fetch('/api/search/dataset')
    .then(r => (r.ok ? (r.json() as Promise<SearchDataset>) : Promise.reject()))
    .then(d => {
      const rests: Option[] = d.restaurants.map(r => ({
        id: String(r.id),
        type: 'RESTAURANT',
        name: r.name,
        image: r.cover_image,
        subtitle: (r.cuisines ?? []).slice(0, 2).join(' · ') || [r.area, r.city].filter(Boolean).join(', '),
      }))
      const stores: Option[] = d.stores.map(s => ({
        id: String(s.id),
        type: 'STORE',
        name: s.name,
        image: s.cover_image ?? s.logo_url,
        subtitle: s.category ?? [s.location_name, s.city].filter(Boolean).join(', '),
      }))
      // interleave so suggestions mix dining + stores (each already city-first, then rating)
      const out: Option[] = []
      for (let i = 0; i < Math.max(rests.length, stores.length); i++) {
        if (rests[i]) out.push(rests[i])
        if (stores[i]) out.push(stores[i])
      }
      return out
    })
    .catch(err => {
      datasetPromise = null
      throw err
    })
  return datasetPromise
}

const SUGGESTION_COUNT = 20
const RESULT_LIMIT = 40

const fromVenue = (v: Venue): Option => ({ id: v.id, type: v.type, name: v.name, image: v.image, subtitle: v.category ?? v.location ?? '' })

/**
 * Figma "Add places dialog": pick places to add to this list. Starts with
 * "Your saved places" (from the user's other lists); search covers those
 * first, then every restaurant and store. Picks are staged until "Add N
 * places"; removing happens on the list itself (heart on a card).
 */
export function AddToListModal({
  open,
  onClose,
  listId,
  listName,
  existing,
  saved,
  onSaved,
}: {
  open: boolean
  onClose: () => void
  listId: string
  listName: string
  existing: Venue[]
  /** places saved in the user's other lists */
  saved: Venue[]
  onSaved: () => void
}) {
  const { setSaved } = useSaved()
  const [options, setOptions] = useState<Option[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<Map<string, Option['type']>>(new Map())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // a fresh selection each time it opens
  const [wasOpen, setWasOpen] = useState(false)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setPicked(new Map())
      setQuery('')
      setError(null)
    }
  }

  const inList = useMemo(() => new Set(existing.map(v => v.id)), [existing])
  const savedOptions = useMemo(() => saved.filter(v => !inList.has(v.id)).map(fromVenue), [saved, inList])
  const q = query.trim().toLowerCase()
  // the full catalogue is only needed to search, or when nothing is saved yet
  const needCatalogue = open && (q !== '' || savedOptions.length === 0)

  useEffect(() => {
    if (!needCatalogue || options) return
    let live = true
    loadOptions()
      .then(o => live && setOptions(o))
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [needCatalogue, options])

  const { label, rows, loading } = useMemo(() => {
    const match = (o: Option) => o.name.toLowerCase().includes(q) || o.subtitle.toLowerCase().includes(q)
    if (!q) {
      if (savedOptions.length) return { label: 'Your saved places', rows: savedOptions, loading: false }
      return { label: 'Suggestions', rows: (options ?? []).filter(o => !inList.has(o.id)).slice(0, SUGGESTION_COUNT), loading: !options }
    }
    const mine = savedOptions.filter(match)
    const ids = new Set(mine.map(o => o.id))
    const rest = (options ?? []).filter(o => !inList.has(o.id) && !ids.has(o.id) && match(o))
    return { label: 'Results', rows: [...mine, ...rest].slice(0, RESULT_LIMIT), loading: !options && mine.length === 0 }
  }, [q, savedOptions, options, inList])

  function toggle(o: Option) {
    setPicked(prev => {
      const next = new Map(prev)
      if (next.has(o.id)) next.delete(o.id)
      else next.set(o.id, o.type)
      return next
    })
  }

  async function add() {
    const items = [...picked].map(([id, type]) => ({ id, type }))
    if (!items.length) return
    setBusy(true)
    setError(null)
    try {
      const res = await fetch(`/api/saves/lists/${listId}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ add: items }),
      })
      if (!res.ok) throw new Error()
      const { savedAnywhere = {} } = (await res.json()) as { savedAnywhere?: Record<string, boolean> }
      Object.entries(savedAnywhere).forEach(([id, on]) => setSaved(id, on))
      onSaved()
      onClose()
    } catch {
      setError('Could not update the list. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const n = picked.size

  // Figma: backdrop rgba(0,0,0,.5) + 8px blur; 880 wide, padding 32, gap 24, radius 24
  return (
    <Dialog.Root open={open} onOpenChange={o => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className='fixed inset-0 z-50 bg-black/50 backdrop-blur-[8px] duration-100 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0' />
        <Dialog.Popup
          className={cn(
            FAV_UNIT,
            'fixed top-1/2 left-1/2 z-50 flex h-590 max-h-[calc(100dvh-32px)] w-880 max-w-[calc(100vw-32px)] -translate-1/2 flex-col gap-24 overflow-hidden rounded-[calc(24*var(--u))] bg-white p-32 font-(family-name:--font-dm-sans) shadow-[0_calc(-4*var(--u))_calc(24*var(--u))_rgba(0,0,0,0.251)] outline-none duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
            'max-lg:h-[min(640px,calc(100dvh-32px))] max-lg:gap-16 max-lg:rounded-[20px] max-lg:p-16',
          )}
        >
          <div className='flex shrink-0 items-center gap-16'>
            <Dialog.Title className='min-w-0 flex-1 truncate text-[calc(24*var(--u))] leading-32 font-bold text-[#322F35] max-lg:text-[20px] max-lg:leading-28'>
              Add to {listName}
            </Dialog.Title>
            <Dialog.Close aria-label='Close dialog' className='flex size-24 shrink-0 items-center justify-center text-[#322F35] hover:text-[#FF4800]'>
              <X className='size-24' strokeWidth={2} />
            </Dialog.Close>
          </div>

          {/* Figma "Outlined Search Bar": 48 tall, padding 12, gap 10, 1px #DCDCDC, pill */}
          <label className='flex h-48 shrink-0 items-center gap-10 rounded-full border border-[#DCDCDC] p-12 focus-within:border-[#FF4800] max-lg:h-44'>
            <Search aria-hidden className='size-24 shrink-0 text-[#454040] max-lg:size-20' strokeWidth={2} />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder='Search saved places'
              aria-label='Search places'
              className='min-w-0 flex-1 bg-transparent text-[calc(16*var(--u))] leading-24 text-[#322F35] outline-none placeholder:text-[#322F35]/70 max-lg:text-[16px]'
            />
          </label>

          {/* Figma "Suggestions Area": 14/20 bold label, gap 12; rows 2 per line (400 × 88), gap 12/16 */}
          <div className='flex min-h-0 flex-1 flex-col gap-12'>
            <p className='text-[calc(14*var(--u))] leading-20 font-bold text-[#322F35] max-lg:text-[13px]'>{label}</p>
            <div className='min-h-0 flex-1 overflow-y-auto'>
              {loading ? (
                failed ? (
                  <p className='py-40 text-center text-[calc(15*var(--u))] text-[#595B61] max-lg:text-[14px]'>Couldn&apos;t load places. Please try again.</p>
                ) : (
                  <div className='grid grid-cols-2 gap-x-16 gap-y-12 max-lg:grid-cols-1' aria-busy='true'>
                    {Array.from({ length: 6 }, (_, i) => (
                      <div key={i} className='flex h-88 items-center gap-12 px-12'>
                        <div className='size-64 animate-pulse rounded-[calc(12*var(--u))] bg-[#F1F1F1]' />
                        <div className='h-14 w-180 animate-pulse rounded-full bg-[#F1F1F1]' />
                      </div>
                    ))}
                  </div>
                )
              ) : rows.length === 0 ? (
                <p className='py-40 text-center text-[calc(15*var(--u))] text-[#595B61] max-lg:text-[14px]'>
                  {q ? `No places match “${query.trim()}”.` : 'Everything you saved is already in this list.'}
                </p>
              ) : (
                <ul className='grid grid-cols-2 gap-x-16 gap-y-12 max-lg:grid-cols-1 max-lg:gap-y-8'>
                  {rows.map(o => {
                    const on = picked.has(o.id)
                    return (
                      <li key={o.id}>
                        <button
                          type='button'
                          onClick={() => toggle(o)}
                          aria-pressed={on}
                          aria-label={`${on ? 'Selected' : 'Select'} ${o.name}`}
                          className={cn(
                            'flex h-88 w-full items-center gap-12 rounded-[calc(16*var(--u))] border px-12 py-10 text-left transition-colors max-lg:h-76 max-lg:rounded-[14px]',
                            on ? 'border-[#FF4800] bg-[#FFF6F2]' : 'border-transparent border-b-[#EBEBEB] hover:bg-[#FAFAFA]',
                          )}
                        >
                          <span className='relative size-64 shrink-0 overflow-hidden rounded-[calc(12*var(--u))] bg-[#F1F1F1] max-lg:size-52'>
                            {o.image && <Image src={o.image} alt='' fill sizes='64px' className='object-cover' />}
                          </span>
                          <span className='flex min-w-0 flex-1 flex-col gap-2'>
                            <span className='truncate text-[calc(16*var(--u))] leading-24 font-bold text-[#322F35] max-lg:text-[15px] max-lg:leading-20'>{o.name}</span>
                            {o.subtitle && <span className='truncate text-[calc(12*var(--u))] leading-18 text-[#322F35] max-lg:text-[12px]'>{o.subtitle}</span>}
                          </span>
                          <span className='flex size-42 shrink-0 items-center justify-center'>
                            <Heart
                              aria-hidden
                              className={cn('size-[calc(26*var(--u))] transition-transform max-lg:size-22', on ? 'scale-105 fill-[#FF4800] text-[#FF4800]' : 'text-[#595B61]')}
                              strokeWidth={2}
                            />
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Figma "Dialog actions": right-aligned 180 × 54 "Add 1 place" */}
          <div className='flex shrink-0 items-center justify-end gap-16'>
            {error && <p className='mr-auto text-[calc(13*var(--u))] text-[#FF3B30] max-lg:text-[13px]'>{error}</p>}
            <button
              type='button'
              onClick={add}
              disabled={busy || n === 0}
              className='flex h-54 min-w-180 items-center justify-center rounded-[calc(27*var(--u))] bg-[#FF4800] px-24 text-[calc(16*var(--u))] leading-21 font-semibold tracking-[-0.02em] text-white transition-colors hover:bg-brand-dark disabled:opacity-50 max-lg:h-48 max-lg:w-full max-lg:rounded-full max-lg:text-[16px]'
            >
              {busy ? 'Adding…' : n === 0 ? 'Add places' : `Add ${n} ${n === 1 ? 'place' : 'places'}`}
            </button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
