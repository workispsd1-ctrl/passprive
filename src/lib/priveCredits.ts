/** Privé Credits page — Figma "Credits - Web version" (one look per membership tier). */

import type { LedgerRow } from './pointsLedger'

export type CreditsTier = 'free' | 'plus' | 'black'

/** Cashback earned as Privé Credits — app parity: PriveCreditsScreen.jsx HERO_CONFIG. */
export const TIER_CASHBACK: Record<CreditsTier, number> = { free: 0.5, plus: 1.5, black: 3 }

const TOP_CASHBACK = TIER_CASHBACK.black

/**
 * Same rule as the header badge: no membership → Free, anything "black" →
 * Black, else Plus. app parity: WalletScreen resolveTier — an expired
 * membership counts as Free.
 */
export function creditsTierOf(membershipTier: string | null | undefined, expiresAt?: string | null, now = Date.now()): CreditsTier {
  const expiry = expiresAt ? Date.parse(expiresAt) : NaN
  if (Number.isFinite(expiry) && expiry <= now) return 'free'
  const raw = (membershipTier ?? 'none').toLowerCase()
  if (raw === 'none' || raw === '' || raw === 'free') return 'free'
  return raw.includes('black') ? 'black' : 'plus'
}

/** "0.5%", "1.5%", "3%" */
export function cashbackLabel(tier: CreditsTier): string {
  return `${TIER_CASHBACK[tier]}%`
}

/** How many times more the top plan earns ("6x" for Free, "2x" for Plus); null on the top plan. */
export function upgradeMultiplier(tier: CreditsTier): string | null {
  if (tier === 'black') return null
  const x = TOP_CASHBACK / TIER_CASHBACK[tier]
  return `${Number.isInteger(x) ? x : x.toFixed(1)}x`
}

export type CreditStep = { text: string; seeHow?: boolean }

/** Figma "Credit steps" — step 2 adds the upgrade nudge (with "See how") below the top plan. */
export function creditSteps(tier: CreditsTier): CreditStep[] {
  const multiplier = upgradeMultiplier(tier)
  return [
    { text: 'Pay your bill with PassPrivé app' },
    multiplier
      ? { text: `Earn up to ${cashbackLabel(tier)} cashback as Privé Credits instantly. Upgrade your membership to earn ${multiplier} credits.`, seeHow: true }
      : { text: `Earn up to ${cashbackLabel(tier)} cashback as Privé Credits instantly` },
    { text: 'Redeem on next payment on any bill (shopping, dining or wellness)' },
    { text: 'Use the Privé Credits on top of all other offers & coupons' },
  ]
}

/** The orange plan button — Figma: Free "View all plans", Plus "Upgrade to Privé Black", Black none. */
export function planAction(tier: CreditsTier, hasCredits: boolean): string | null {
  if (tier === 'black') return null
  // with a balance (Figma "Plus · Desktop") the button sells the bigger cashback instead
  if (hasCredits) return `Earn up to ${upgradeMultiplier(tier)} cashback`
  return tier === 'free' ? 'View all plans' : 'Upgrade to Privé Black'
}

/**
 * Figma colours per tier. `card*` = the zero-credits membership card;
 * `pill*` = the "Privé Plus" badge; `balance` = the with-credits header.
 */
export const TIER_LOOK: Record<CreditsTier, {
  name: string
  card: string
  cardInk: string
  cardSub: string
  cardRule: string
  pill: string
  pillGlow: string
  pillPrive: string
  pillName: string
  balance: string
  balanceBorder: string
}> = {
  free: {
    name: 'Free',
    card: '#8BD798',
    cardInk: '#2A6B4A',
    cardSub: '#2A6B4A',
    cardRule: '#3D9F5A',
    pill: '#1D6E45',
    pillGlow: '#6BBA80',
    pillPrive: '#FFFCF5',
    pillName: '#FFFFFF',
    // no Figma frame for Free with a balance — the Plus/Black build in the Free greens
    balance: 'radial-gradient(66.67% 62.5% at 26.67% -2.5%, rgba(61,159,90,0.88) 0%, rgba(42,120,70,0.45) 52%, rgba(29,110,69,0) 100%), linear-gradient(90deg, #0E3D2D 0%, #082A1F 53%, #145238 100%)',
    balanceBorder: 'rgba(139,215,152,0.28)',
  },
  plus: {
    name: 'Plus',
    card: '#0A1A4D',
    cardInk: '#BEF4FA',
    cardSub: '#FFFFFF',
    cardRule: '#BFF6FC',
    pill: '#0044FF',
    pillGlow: '#00A5B9',
    pillPrive: '#BFF6FC',
    pillName: '#FFFFFF',
    balance: 'radial-gradient(66.67% 62.5% at 26.67% -2.5%, rgba(39,85,221,0.88) 0%, rgba(30,67,188,0.45) 52%, rgba(23,53,162,0) 100%), linear-gradient(90deg, #11285E 0%, #0A1638 53%, #102255 100%)',
    balanceBorder: 'rgba(148,171,252,0.28)',
  },
  black: {
    name: 'Black',
    card: '#603611',
    cardInk: '#FDE5AA',
    cardSub: '#FFFFFF',
    cardRule: '#F2F6FF',
    pill: '#0E0C18',
    pillGlow: '#BF9531',
    pillPrive: '#FFF6F2',
    pillName: '#FFC53D',
    balance: 'radial-gradient(66.67% 62.5% at 26.67% -2.5%, rgba(212,130,52,0.86) 0%, rgba(164,95,34,0.44) 48%, rgba(154,69,20,0) 100%), linear-gradient(90deg, #492509 0%, #301809 52%, #6E3C16 100%)',
    balanceBorder: 'rgba(208,162,109,0.28)',
  },
}

export type CreditsTab = 'all' | 'earned' | 'used'

/** Ledger rows for a Transactions tab — Earned = credits in; Used = spent or expired. */
export function rowsForTab(ledger: LedgerRow[], tab: CreditsTab): LedgerRow[] {
  if (tab === 'earned') return ledger.filter(r => r.type === 'credit')
  if (tab === 'used') return ledger.filter(r => r.type !== 'credit')
  return ledger
}
