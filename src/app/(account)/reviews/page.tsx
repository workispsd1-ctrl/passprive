import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { REVIEW_CONFIG, type ReviewKind } from '@/lib/reviews'
import { formatReviewDate, partyLabel, visitBefore, visitsToReview, type VisitBooking } from '@/lib/reviewVisits'
import { PROFILE_UNIT } from '@/components/sections/profile/units'
import { YourReviewsClient, type PendingVisit, type ReviewsTab, type UserReview } from './YourReviewsClient'

export const metadata: Metadata = {
  title: 'Your Reviews | PassPrivé',
  robots: { index: false },
}

type ReviewRow = Record<string, unknown> & { id: string; created_at: string }
type BookingRow = VisitBooking & { restaurants: { id: string; name: string | null } | null }

/**
 * Your reviews — Figma: Flow – Your reviews. "Published" lists the member's
 * own restaurant and store reviews; "To review" lists completed table bookings
 * at places they haven't reviewed yet. Tourist places are left out while
 * Tourist is "coming soon" in the app.
 */
export default async function YourReviewsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const supabase = await createClient()
  const [{ data: { user } }, { tab }] = await Promise.all([supabase.auth.getUser(), searchParams])

  if (!user) redirect('/')

  const kinds = (Object.keys(REVIEW_CONFIG) as ReviewKind[]).filter(kind => kind !== 'tourist')
  const [rowsByKind, { data: bookingData }] = await Promise.all([
    Promise.all(
      kinds.map(async kind => {
        const { data } = await supabase
          .from(REVIEW_CONFIG[kind].table)
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
        return (data ?? []) as ReviewRow[]
      }),
    ),
    supabase
      .from('restaurant_bookings')
      .select('id, restaurant_id, booking_date, booking_time, party_size, status, restaurants(id, name)')
      .eq('customer_user_id', user.id)
      .order('booking_date', { ascending: false })
      .limit(200),
  ])
  const [restaurantRows, storeRows] = rowsByKind
  const bookings = (bookingData ?? []) as unknown as BookingRow[]

  const ids = (rows: ReviewRow[], column: string) => [...new Set(rows.map(r => r[column] as string).filter(Boolean))]
  const restaurantIds = ids(restaurantRows, 'restaurant_id')
  const storeIds = ids(storeRows, 'store_id')

  const [restaurants, stores] = await Promise.all([
    restaurantIds.length ? supabase.from('restaurants').select('id, name, slug').in('id', restaurantIds) : null,
    storeIds.length ? supabase.from('stores').select('id, name, slug, store_type').in('id', storeIds) : null,
  ])

  const placeById = new Map<string, { name: string; href: string; category: string }>()
  for (const r of restaurants?.data ?? []) {
    placeById.set(r.id, { name: r.name, href: `/dining/${r.slug ?? r.id}`, category: 'Dining' })
  }
  for (const s of stores?.data ?? []) {
    // /stores/[id] serves every store, wellness (SERVICE) ones included
    const wellness = String(s.store_type ?? '').toUpperCase() === 'SERVICE'
    placeById.set(s.id, { name: s.name, href: `/stores/${s.slug ?? s.id}`, category: wellness ? 'Wellness' : 'Shopping' })
  }

  const reviews: UserReview[] = kinds
    .flatMap((kind, i) => {
      const entityColumn = REVIEW_CONFIG[kind].entityColumn
      return rowsByKind[i].map(row => {
        const entityId = row[entityColumn] as string
        const place = placeById.get(entityId) ?? null
        const visit = kind === 'restaurant' ? visitBefore(bookings, entityId, row.created_at) : null
        return {
          id: row.id,
          kind,
          rating: Number(row.rating ?? 0),
          text: (row.review_text as string | null) ?? '',
          approved: row.is_approved === true,
          createdAt: row.created_at,
          name: place?.name ?? (kind === 'restaurant' ? 'Restaurant' : 'Store'),
          href: place?.href ?? null,
          detail: [visit?.booking_date ? `Visited ${formatReviewDate(visit.booking_date)}` : null, place?.category].filter(Boolean).join(' · '),
        }
      })
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const pending: PendingVisit[] = visitsToReview(bookings, new Set(restaurantIds)).map(b => ({
    bookingId: b.id,
    name: b.restaurants?.name ?? 'Restaurant',
    detail: `Visited ${formatReviewDate(b.booking_date as string)} · Dining`,
    party: partyLabel(b),
  }))

  const initialTab: ReviewsTab = tab === 'to-review' ? 'to-review' : 'published'

  return (
    <main className={PROFILE_UNIT}>
      <YourReviewsClient reviews={reviews} pending={pending} initialTab={initialTab} />
    </main>
  )
}
