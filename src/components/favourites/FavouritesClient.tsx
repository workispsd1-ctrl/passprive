'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { MoreHorizontal, Plus, Trash2, X } from 'lucide-react'
import { Dialog } from '@base-ui/react/dialog'
import { cn } from '@/lib/utils'
import { formatCreated } from '@/lib/formatCreated'
import { useSaved } from '@/lib/context/SavedContext'
import { EmptyHeartArt, FAV_UNIT, PageHeader, PrimaryPill, useDismiss, useUndoable } from './shared'

export type ListSummary = {
  id: string
  name: string
  count: number
  createdAt: string | null
  photos: string[]
  itemIds: string[]
}

/**
 * Wishlist — the user's lists (Figma "Flow- Wishlist": Collections, Create a
 * list, New collection added, Empty). App parity: screens/SavedRestaurants.jsx
 * (collage cards, new list, delete) plus delete-with-undo.
 */
export function FavouritesClient({ lists }: { lists: ListSummary[] }) {
  const router = useRouter()
  const { setSaved } = useSaved()
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const [newOpen, setNewOpen] = useState(false)
  const { run, notify, toast } = useUndoable()

  const visible = lists.filter(l => !hidden.has(l.id))

  function deleteList(list: ListSummary) {
    setHidden(prev => new Set(prev).add(list.id))
    run(
      'List deleted',
      () => {
        fetch(`/api/saves/lists/${list.id}`, { method: 'DELETE', keepalive: true })
          .then(res => {
            if (!res.ok) throw new Error()
            // hearts: anything that was only in this list is no longer saved
            const elsewhere = new Set(lists.filter(l => l.id !== list.id && !hidden.has(l.id)).flatMap(l => l.itemIds))
            list.itemIds.forEach(id => !elsewhere.has(id) && setSaved(id, false))
            router.refresh()
          })
          .catch(() => {
            setHidden(prev => {
              const next = new Set(prev)
              next.delete(list.id)
              return next
            })
            notify("Couldn't delete the list. Please try again.")
          })
      },
      () =>
        setHidden(prev => {
          const next = new Set(prev)
          next.delete(list.id)
          return next
        }),
    )
  }

  return (
    <div>
      <PageHeader
        title='Wishlist'
        actions={
          visible.length > 0 && (
            <PrimaryPill variant='soft' onClick={() => setNewOpen(true)}>
              <Plus aria-hidden className='size-14 max-lg:size-14' strokeWidth={2.6} />
              New list
            </PrimaryPill>
          )
        }
      />

      {visible.length === 0 ? (
        // Figma "Empty wishlist state": 520 wide, centred (top 240 of 1080), gap 32
        <div className='flex min-h-840 flex-col items-center justify-center gap-32 px-172 pb-120 text-center max-lg:min-h-[70vh] max-lg:gap-24 max-lg:px-16'>
          <EmptyHeartArt />
          <div className='flex w-472 max-w-full flex-col gap-8'>
            <p className='text-[calc(24*var(--u))] leading-32 font-bold text-[#322F35] max-lg:text-[20px] max-lg:leading-28'>Nothing saved yet</p>
            <p className='text-[calc(16*var(--u))] leading-24 text-[#322F35] max-lg:text-[14px] max-lg:leading-20'>
              Tap the heart on a place you love. Your favourites will be waiting here.
            </p>
          </div>
          {/* Figma "Orange Filled Button": 220 × 52, padding 14/24, radius 25 */}
          <Link
            href='/'
            className='flex h-52 w-220 items-center justify-center rounded-[calc(25*var(--u))] bg-[#FF4800] px-24 py-14 text-[calc(16*var(--u))] leading-24 font-bold text-white transition-colors hover:bg-brand-dark max-lg:h-48 max-lg:w-200 max-lg:rounded-full max-lg:text-[15px]'
          >
            Explore places
          </Link>
        </div>
      ) : (
        // Figma "Collections grid": 40 under the header, 3 per row (509.33), gap 24
        <div className='grid grid-cols-3 gap-24 px-172 pt-40 pb-80 max-lg:grid-cols-1 max-lg:gap-16 max-lg:px-16 max-lg:pt-16 max-lg:pb-28 md:max-lg:grid-cols-2'>
          {visible.map(list => (
            <ListCard key={list.id} list={list} onDelete={() => deleteList(list)} />
          ))}
        </div>
      )}

      <NewListDialog open={newOpen} onClose={() => setNewOpen(false)} onCreated={() => router.refresh()} />
      {toast}
    </div>
  )
}

/** Figma "… collection": padding 20, gap 20, 1px #EBEBEB, radius 16; collage 200 tall (gap 6, photos radius 12); 20/28 title, 14/20 meta (gap 6); 32 #F5F5F5 menu. */
function ListCard({ list, onDelete }: { list: ListSummary; onDelete: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useDismiss(menuRef, menuOpen, () => setMenuOpen(false))

  return (
    <div className='group relative flex flex-col gap-20 rounded-[calc(16*var(--u))] border border-[#EBEBEB] bg-white p-20 shadow-[0_calc(4*var(--u))_calc(12*var(--u))_rgba(0,0,0,0.0196)] transition-shadow hover:shadow-[0_calc(6*var(--u))_calc(18*var(--u))_rgba(0,0,0,0.07)] max-lg:gap-12 max-lg:p-12'>
      <Link href={`/saved/${list.id}`} aria-label={list.name} className='absolute inset-0 rounded-[calc(16*var(--u))]' />

      <div className='flex h-200 gap-6 max-lg:h-110 max-lg:gap-4'>
        {[0, 1, 2].map(i => (
          <div key={i} className='relative flex-1 overflow-hidden rounded-[calc(12*var(--u))] bg-[#F1F1F1] max-lg:rounded-[8px]'>
            {list.photos[i] && <Image src={list.photos[i]} alt='' fill sizes='(min-width: 1024px) 13vw, 33vw' className='object-cover' />}
          </div>
        ))}
      </div>

      <div className='flex items-center gap-20 max-lg:gap-12'>
        <div className='flex min-w-0 flex-1 flex-col gap-6 max-lg:gap-2'>
          <p className='truncate text-[calc(20*var(--u))] leading-28 font-bold text-[#322F35] max-lg:text-[17px] max-lg:leading-24'>{list.name}</p>
          <p className='truncate text-[calc(14*var(--u))] leading-20 text-[#322F35] max-lg:text-[13px] max-lg:leading-18'>
            {list.count} saved
            {list.createdAt ? ` · ${formatCreated(list.createdAt)}` : ''}
          </p>
        </div>

        <div ref={menuRef} className='relative z-1'>
          <button
            type='button'
            aria-label={`More options for ${list.name}`}
            aria-haspopup='menu'
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(o => !o)}
            className='flex size-32 items-center justify-center rounded-full bg-[#F5F5F5] text-[#454040] transition-colors hover:bg-[#EBEBEB]'
          >
            <MoreHorizontal className='size-16' strokeWidth={2} />
          </button>
          {menuOpen && (
            <div
              role='menu'
              className='absolute right-0 bottom-full z-20 mb-8 w-180 overflow-hidden rounded-[calc(12*var(--u))] border border-[#EBEBEB] bg-white py-4 shadow-[0_calc(8*var(--u))_calc(24*var(--u))_rgba(0,0,0,0.12)] animate-in fade-in-0 zoom-in-95 max-lg:w-160'
            >
              <button
                type='button'
                role='menuitem'
                onClick={() => {
                  setMenuOpen(false)
                  onDelete()
                }}
                className='flex w-full items-center gap-8 px-16 py-10 text-left text-[calc(14*var(--u))] leading-20 font-medium text-[#FF3B30] hover:bg-[#FFF3F3]'
              >
                <Trash2 className='size-16' />
                Delete list
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * Figma "Create list dialog": backdrop rgba(0,0,0,.42); 560 wide, padding 32,
 * gap 24, radius 24; 24/32 "Create new list" + 24 close; 56-tall pill input
 * (1.5px #FF4800, radius 35, 16/24); full-width 54 "Create list" (600 16/21).
 */
function NewListDialog({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  function close() {
    setName('')
    setError(null)
    onClose()
  }

  async function create() {
    const clean = name.trim()
    if (!clean || busy) return
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/saves/lists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: clean }),
      })
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null
        setError(body?.error ?? 'Could not create list. Please try again.')
        return
      }
      onCreated()
      close()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={o => !o && close()}>
      <Dialog.Portal>
        <Dialog.Backdrop className='fixed inset-0 z-50 bg-black/42 duration-100 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0' />
        <Dialog.Popup
          className={cn(
            FAV_UNIT,
            'fixed top-1/2 left-1/2 z-50 flex w-560 max-w-[calc(100vw-32px)] -translate-1/2 flex-col gap-24 rounded-[calc(24*var(--u))] bg-white p-32 font-(family-name:--font-dm-sans) outline-none duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 max-lg:gap-20 max-lg:rounded-[20px] max-lg:p-20',
          )}
        >
          <div className='flex items-center gap-16'>
            <Dialog.Title className='flex-1 text-[calc(24*var(--u))] leading-32 font-bold text-[#322F35] max-lg:text-[20px] max-lg:leading-28'>Create new list</Dialog.Title>
            <Dialog.Close aria-label='Close dialog' className='flex size-24 items-center justify-center text-[#322F35] hover:text-[#FF4800]'>
              <X className='size-24' strokeWidth={2} />
            </Dialog.Close>
          </div>
          <div>
            <input
              autoFocus
              aria-label='List name'
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && create()}
              placeholder='List name'
              maxLength={60}
              className='h-56 w-full rounded-[calc(35*var(--u))] border-[1.5px] border-[#DCDCDC] p-16 text-[calc(16*var(--u))] leading-24 text-[#322F35] outline-none placeholder:text-[#9E9E9E] focus:border-[#FF4800] max-lg:h-52 max-lg:rounded-full max-lg:text-[16px]'
            />
            {error && <p className='mt-8 text-[calc(13*var(--u))] text-[#FF3B30] max-lg:text-[13px]'>{error}</p>}
          </div>
          <button
            type='button'
            onClick={create}
            disabled={!name.trim() || busy}
            className='flex h-54 w-full items-center justify-center rounded-[calc(27*var(--u))] bg-[#FF4800] text-[calc(16*var(--u))] leading-21 font-semibold tracking-[-0.02em] text-white transition-colors hover:bg-brand-dark disabled:opacity-50 max-lg:h-50 max-lg:rounded-full max-lg:text-[16px]'
          >
            {busy ? 'Creating…' : 'Create list'}
          </button>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
