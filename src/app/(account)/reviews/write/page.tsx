import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { formatReviewDate, isCompletedVisit, partyLabel, type VisitBooking } from '@/lib/reviewVisits'
import { PROFILE_UNIT } from '@/components/sections/profile/units'
import { WriteReviewClient } from './WriteReviewClient'

export const metadata: Metadata = {
  title: 'Write a review | PassPrivé',
  robots: { index: false },
}

type BookingRow = VisitBooking & { restaurants: { id: string; name: string | null } | null }

/** Write a review for a completed visit — Figma: Flow – Your reviews (Write a review → Review submitted). */
export default async function WriteReviewPage({ searchParams }: { searchParams: Promise<{ booking?: string }> }) {
  const supabase = await createClient()
  const [{ data: { user } }, { booking: bookingId }] = await Promise.all([supabase.auth.getUser(), searchParams])

  if (!user) redirect('/')
  if (!bookingId) redirect('/reviews?tab=to-review')

  const [{ data }, { data: userRow }] = await Promise.all([
    supabase
      .from('restaurant_bookings')
      .select('id, restaurant_id, booking_date, booking_time, party_size, status, restaurants(id, name)')
      .eq('id', bookingId)
      .eq('customer_user_id', user.id)
      .maybeSingle(),
    supabase.from('users').select('full_name').eq('id', user.id).maybeSingle(),
  ])
  const booking = data as unknown as BookingRow | null
  // only the member's own visits that have actually happened can be reviewed
  if (!booking?.restaurant_id || !isCompletedVisit(booking)) redirect('/reviews?tab=to-review')

  const authorName = userRow?.full_name || (user.user_metadata?.full_name as string | undefined) || ''

  return (
    <main className={PROFILE_UNIT}>
      <WriteReviewClient
        restaurantId={booking.restaurant_id}
        name={booking.restaurants?.name ?? 'Restaurant'}
        detail={`Visited ${formatReviewDate(booking.booking_date as string)} · ${partyLabel(booking, true)}`}
        authorName={authorName}
      />
    </main>
  )
}
