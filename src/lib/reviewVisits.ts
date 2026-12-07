/**
 * "To review" — the member's completed restaurant visits they haven't reviewed
 * yet (Figma: Flow – Your reviews). A visit is a confirmed table booking whose
 * time has passed; one review per place, so a place already reviewed drops out
 * and only its latest visit is offered.
 */
import { CONFIRMED_BOOKING_STATUSES } from '@/lib/booking/status'

export type VisitBooking = {
  id: string
  restaurant_id: string | null
  booking_date: string | null
  booking_time: string | null
  party_size: number | null
  status: string | null
}

const VISITED_STATUSES = [...CONFIRMED_BOOKING_STATUSES, 'completed']

/** When the booking starts, Mauritius time (UTC+4); NaN when the date is missing. */
export function visitStartsAt(b: Pick<VisitBooking, 'booking_date' | 'booking_time'>) {
  if (!b.booking_date) return NaN
  const time = /^\d{2}:\d{2}/.test(b.booking_time ?? '') ? String(b.booking_time).slice(0, 5) : '00:00'
  return Date.parse(`${b.booking_date}T${time}:00+04:00`)
}

export function isCompletedVisit(b: VisitBooking, now = Date.now()) {
  const startsAt = visitStartsAt(b)
  return VISITED_STATUSES.includes(String(b.status ?? '').trim().toLowerCase()) && Number.isFinite(startsAt) && startsAt <= now
}

/** Latest completed visit per restaurant the member hasn't reviewed, newest first. */
export function visitsToReview<T extends VisitBooking>(bookings: T[], reviewed: Set<string>, now = Date.now()): T[] {
  const latest = new Map<string, T>()
  for (const b of bookings) {
    if (!b.restaurant_id || reviewed.has(b.restaurant_id) || !isCompletedVisit(b, now)) continue
    const seen = latest.get(b.restaurant_id)
    if (!seen || visitStartsAt(b) > visitStartsAt(seen)) latest.set(b.restaurant_id, b)
  }
  return [...latest.values()].sort((a, b) => visitStartsAt(b) - visitStartsAt(a))
}

/** The member's latest completed visit to this place on or before `before` (ISO), for "Visited …" on a published review. */
export function visitBefore<T extends VisitBooking>(bookings: T[], restaurantId: string, before: string, now = Date.now()): T | null {
  const limit = Math.min(Date.parse(before), now)
  let best: T | null = null
  for (const b of bookings) {
    if (b.restaurant_id !== restaurantId || !isCompletedVisit(b, now) || visitStartsAt(b) > limit) continue
    if (!best || visitStartsAt(b) > visitStartsAt(best)) best = b
  }
  return best
}

/** Breakfast before 11:00, lunch before 16:00, dinner after. */
export function mealLabel(time: string | null) {
  const hour = Number(String(time ?? '').slice(0, 2))
  if (!Number.isFinite(hour) || !time) return 'Visit'
  return hour < 11 ? 'Breakfast' : hour < 16 ? 'Lunch' : 'Dinner'
}

/** "Dinner for 2 guests" (or "Dinner for 2" when `short`). */
export function partyLabel(b: Pick<VisitBooking, 'booking_time' | 'party_size'>, short = false) {
  const n = Number(b.party_size) || 0
  if (!n) return mealLabel(b.booking_time)
  return `${mealLabel(b.booking_time)} for ${n}${short ? '' : n === 1 ? ' guest' : ' guests'}`
}

/** "12 Jun 2026" — a plain booking date (YYYY-MM-DD) or a timestamp, in Mauritius time. */
export function formatReviewDate(value: string) {
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value)
  const date = new Date(dateOnly ? `${value}T00:00:00Z` : value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: dateOnly ? 'UTC' : 'Indian/Mauritius' })
}

/** What the overall stars mean, under the picker. */
export const RATING_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'] as const
