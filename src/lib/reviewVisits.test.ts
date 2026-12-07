import { describe, expect, it } from 'vitest'
import { formatReviewDate, isCompletedVisit, mealLabel, partyLabel, visitBefore, visitsToReview, type VisitBooking } from './reviewVisits'

const NOW = Date.parse('2026-06-21T12:00:00+04:00')
const b = (over: Partial<VisitBooking>): VisitBooking => ({
  id: 'b1', restaurant_id: 'r1', booking_date: '2026-06-20', booking_time: '19:30:00', party_size: 2, status: 'confirmed', ...over,
})

describe('isCompletedVisit', () => {
  it('needs a confirmed booking whose time has passed', () => {
    expect(isCompletedVisit(b({}), NOW)).toBe(true)
    expect(isCompletedVisit(b({ status: 'completed' }), NOW)).toBe(true)
    expect(isCompletedVisit(b({ status: 'pending' }), NOW)).toBe(false)
    expect(isCompletedVisit(b({ status: 'cancelled' }), NOW)).toBe(false)
    expect(isCompletedVisit(b({ booking_date: '2026-06-21', booking_time: '19:00' }), NOW)).toBe(false)
    expect(isCompletedVisit(b({ booking_date: null }), NOW)).toBe(false)
  })
})

describe('visitsToReview', () => {
  it('keeps the latest visit per unreviewed place, newest first', () => {
    const list = visitsToReview([
      b({ id: 'old', booking_date: '2026-06-01' }),
      b({ id: 'new', booking_date: '2026-06-18' }),
      b({ id: 'other', restaurant_id: 'r2', booking_date: '2026-06-19' }),
      b({ id: 'reviewed', restaurant_id: 'r3' }),
    ], new Set(['r3']), NOW)
    expect(list.map(v => v.id)).toEqual(['other', 'new'])
  })
})

describe('visitBefore', () => {
  it('finds the visit that preceded the review', () => {
    const list = [b({ id: 'a', booking_date: '2026-06-01' }), b({ id: 'b', booking_date: '2026-06-15' })]
    expect(visitBefore(list, 'r1', '2026-06-10T10:00:00Z', NOW)?.id).toBe('a')
    expect(visitBefore(list, 'r2', '2026-06-10T10:00:00Z', NOW)).toBeNull()
  })
})

describe('labels', () => {
  it('names the meal and party', () => {
    expect(mealLabel('09:00')).toBe('Breakfast')
    expect(mealLabel('12:30:00')).toBe('Lunch')
    expect(partyLabel({ booking_time: '19:30', party_size: 2 })).toBe('Dinner for 2 guests')
    expect(partyLabel({ booking_time: '19:30', party_size: 1 })).toBe('Dinner for 1 guest')
    expect(partyLabel({ booking_time: '19:30', party_size: 2 }, true)).toBe('Dinner for 2')
  })
  it('formats dates without shifting the day', () => {
    expect(formatReviewDate('2026-06-20')).toBe('20 Jun 2026')
    expect(formatReviewDate('2026-06-12T21:30:00Z')).toBe('13 Jun 2026')
  })
})
