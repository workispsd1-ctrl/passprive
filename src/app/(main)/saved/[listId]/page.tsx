import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { FAV_PAGE } from '@/components/favourites/unit'
import { createClient } from '@/lib/supabase/server'
import { getHotlists, type Venue } from '@/lib/services/hotlists'
import { ListDetailClient } from '@/components/favourites/ListDetailClient'

export const metadata: Metadata = {
  title: 'Wishlist',
  robots: { index: false },
}

/** One wishlist list (app parity: SavedListDetail). */
export default async function SavedListPage({ params }: { params: Promise<{ listId: string }> }) {
  const { listId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  // every list in one read: this one, plus the places saved in the others (the "Add places" picks)
  const lists = await getHotlists(user.id)
  const list = lists.find(l => l.id === listId)
  if (!list) notFound()
  const saved = new Map<string, Venue>()
  for (const l of lists) if (l.id !== listId) for (const v of l.items) if (!saved.has(v.id)) saved.set(v.id, v)

  return (
    <main className={FAV_PAGE}>
      <ListDetailClient list={list} saved={[...saved.values()]} />
    </main>
  )
}
