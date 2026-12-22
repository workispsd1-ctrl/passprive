import { describe, expect, it } from 'vitest'
import { cashbackLabel, creditSteps, creditsTierOf, planAction, rowsForTab, upgradeMultiplier } from './priveCredits'
import type { LedgerRow } from './pointsLedger'

describe('creditsTierOf', () => {
  it('maps membership tiers like the header badge', () => {
    expect(creditsTierOf(null)).toBe('free')
    expect(creditsTierOf('none')).toBe('free')
    expect(creditsTierOf('Prive Black')).toBe('black')
    expect(creditsTierOf('PLUS')).toBe('plus')
  })

  it('treats an expired membership as Free', () => {
    const now = Date.parse('2026-12-21T00:00:00Z')
    expect(creditsTierOf('black', '2026-12-01T00:00:00Z', now)).toBe('free')
    expect(creditsTierOf('black', '2027-01-01T00:00:00Z', now)).toBe('black')
    expect(creditsTierOf('plus', null, now)).toBe('plus')
  })
})

describe('cashback and upgrade', () => {
  it('uses the app cashback rates', () => {
    expect(cashbackLabel('free')).toBe('0.5%')
    expect(cashbackLabel('plus')).toBe('1.5%')
    expect(cashbackLabel('black')).toBe('3%')
  })

  it('works out how much more Black earns', () => {
    expect(upgradeMultiplier('free')).toBe('6x')
    expect(upgradeMultiplier('plus')).toBe('2x')
    expect(upgradeMultiplier('black')).toBeNull()
  })
})

describe('creditSteps', () => {
  it('nudges Free and Plus to upgrade in step 2', () => {
    const free = creditSteps('free')
    expect(free).toHaveLength(4)
    expect(free[1]).toEqual({ text: 'Earn up to 0.5% cashback as Privé Credits instantly. Upgrade your membership to earn 6x credits.', seeHow: true })
    expect(creditSteps('plus')[1].text).toContain('1.5%')
  })

  it('has no upgrade nudge on Black', () => {
    expect(creditSteps('black')[1]).toEqual({ text: 'Earn up to 3% cashback as Privé Credits instantly' })
  })
})

describe('planAction', () => {
  it('matches the Figma buttons', () => {
    expect(planAction('free', false)).toBe('View all plans')
    expect(planAction('plus', false)).toBe('Upgrade to Privé Black')
    expect(planAction('plus', true)).toBe('Earn up to 2x cashback')
    expect(planAction('black', false)).toBeNull()
    expect(planAction('black', true)).toBeNull()
  })
})

describe('rowsForTab', () => {
  const row = (id: string, type: string): LedgerRow => ({ id, type, amount: 10, created_at: '2026-12-01T10:00:00Z' })
  const ledger = [row('a', 'credit'), row('b', 'debit'), row('c', 'expiry'), row('d', 'credit')]

  it('splits the ledger into earned and used', () => {
    expect(rowsForTab(ledger, 'all').map(r => r.id)).toEqual(['a', 'b', 'c', 'd'])
    expect(rowsForTab(ledger, 'earned').map(r => r.id)).toEqual(['a', 'd'])
    expect(rowsForTab(ledger, 'used').map(r => r.id)).toEqual(['b', 'c'])
  })
})
