import { describe, expect, it } from 'vitest'
import { formatFeedbackMessage } from './feedback'

describe('formatFeedbackMessage', () => {
  it('puts topic, rating and consent above the message', () => {
    expect(formatFeedbackMessage({ topic: 'Bookings', rating: 4, message: '  Great  ', contact: true, contactVia: 'a@b.co' }))
      .toBe('Topic: Bookings\nRating: 4/5\nCan contact: yes (a@b.co)\n\nGreat')
  })

  it('leaves out a skipped rating and records no consent', () => {
    expect(formatFeedbackMessage({ topic: 'Other', rating: null, message: 'Hi', contact: false, contactVia: 'a@b.co' }))
      .toBe('Topic: Other\nCan contact: no\n\nHi')
  })
})
