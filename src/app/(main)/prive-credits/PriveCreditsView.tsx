import { redirect } from 'next/navigation'
import { HuntSpot } from '@/components/hunt/HuntSpot'
import { createClient } from '@/lib/supabase/server'
import { getUserMembership } from '@/lib/services/subscription'
import { getNextPointsExpiry, getPointsLedger, getWalletBalance } from '@/lib/services/wallet'
import { getPendingBookingRewards, type BookingReward } from '@/lib/services/bookings'
import { getCashbackSummary } from '@/lib/services/cashbackSummary'
import { getPromotionalCollections } from '@/lib/services/dining'
import { getActiveStores, getWellnessStores } from '@/lib/services/stores'
import { isWellnessStore } from '@/lib/storeType'
import { getUserCoords } from '@/lib/location'
import { scopeStoresToRadius } from '@/lib/nearby'
import { cashbackLabel, creditsTierOf, planAction } from '@/lib/priveCredits'
import type { LedgerRow, NextExpiry } from '@/lib/pointsLedger'
import { cn } from '@/lib/utils'
import { PROFILE_UNIT } from '@/components/sections/profile/units'
import { PromotionalCollectionsSection } from '@/components/sections/dining/PromotionalCollectionsSection'
import { StoreRail } from '@/components/sections/stores/StoreRail'
import { BalanceHeader, CreditsGuide, MembershipCard, PlanButton, RailHeader } from './CreditsUi'
import { CreditsTransactions } from './CreditsTransactions'
import { PendingRewards } from './PendingRewards'

/** Shared cards (rails, promo) are sized on Tailwind's default 4px spacing, not the page's design unit. */
const DEFAULT_SPACING = '[--spacing:0.25rem]'

/**
 * Figma "Credits - Web version". Zero credits: the tier card + how it works,
 * the plan button, the festive dining band, stores and salons near you, then
 * an empty transactions panel. With credits: the balance bar, how it works
 * beside the latest transactions, and the upgrade button.
 *
 * /prive-credits picks the layout by balance (layout 'auto'); /wallet always
 * shows the balance layout, even at Rs 0 (layout 'wallet'), and needs a
 * signed-in user. The old wallet's extras live on: next expiry, pending
 * booking rewards, transaction details.
 */
export async function PriveCreditsView({ slot, layout = 'auto' }: { slot: string; layout?: 'auto' | 'wallet' }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  // nothing to show in a wallet without an account — the explainer instead
  if (!user && layout === 'wallet') redirect('/prive-credits')

  const [membership, summary, ledgerRows, nextExpiry, rewards] = user
    ? await Promise.all([getUserMembership(user.id), getCashbackSummary(), getPointsLedger(40), getNextPointsExpiry(), getPendingBookingRewards()])
    : [null, null, null, null, []]

  // app parity: PriveCreditsScreen — the balance from the cashback summary (as
  // the header and the app); the gift wallet only when that isn't reachable
  const balance = user ? (summary?.balance ?? Number((await getWalletBalance(user.id))?.balance ?? 0)) : 0
  const ledger: LedgerRow[] =
    ledgerRows ?? (summary?.transactions ?? []).map(t => ({ id: t.id, type: t.type, amount: t.amount, created_at: t.createdAt, status: t.status }))

  const tier = creditsTierOf(membership?.membership_tier, membership?.membership_expiry)
  const hasCredits = balance > 0
  const showBalance = layout === 'wallet' || hasCredits
  const action = planAction(tier, showBalance)

  return (
    <main
      className={cn(
        PROFILE_UNIT,
        'relative px-172 pt-48 pb-96 font-(family-name:--font-dm-sans) md:mx-[calc(50%-50vw)] md:-mt-9.5 md:w-screen max-lg:px-16 max-lg:pt-16 max-lg:pb-48',
        showBalance ? 'bg-[#FAFAF9]' : 'bg-white',
      )}
    >
      <HuntSpot slot={slot} />
      {showBalance ? (
        <WithCredits tier={tier} balance={balance} ledger={ledger} action={action} nextExpiry={nextExpiry} rewards={rewards} />
      ) : (
        <ZeroCredits tier={tier} ledger={ledger} action={action} loggedIn={!!user} rewards={rewards} />
      )}
    </main>
  )
}

/** Figma "Plus · Desktop" / "Black · Desktop": 28 between blocks. */
function WithCredits({ tier, balance, ledger, action, nextExpiry, rewards }: { tier: ReturnType<typeof creditsTierOf>; balance: number; ledger: LedgerRow[]; action: string | null; nextExpiry: NextExpiry | null; rewards: BookingReward[] }) {
  return (
    <div className='flex flex-col gap-28 max-lg:gap-20'>
      <BalanceHeader tier={tier} balance={balance} nextExpiry={nextExpiry} />
      <PendingRewards rewards={rewards} />
      <div className='flex items-start gap-28 max-lg:flex-col max-lg:gap-20'>
        <CreditsGuide tier={tier} />
        <CreditsTransactions ledger={ledger} variant='card' loggedIn />
      </div>
      {action && <PlanButton label={action} compact />}
    </div>
  )
}

/** Figma "<Tier> - Zero Credits · Desktop": 42 between blocks. */
async function ZeroCredits({ tier, ledger, action, loggedIn, rewards }: { tier: ReturnType<typeof creditsTierOf>; ledger: LedgerRow[]; action: string | null; loggedIn: boolean; rewards: BookingReward[] }) {
  const coords = await getUserCoords()
  const [promos, allStores, salons] = await Promise.all([
    getPromotionalCollections('home', coords).catch(() => []),
    getActiveStores().then(s => scopeStoresToRadius(s, coords)).catch(() => []),
    getWellnessStores().then(s => scopeStoresToRadius(s, coords)).catch(() => []),
  ])
  const festive = promos.filter(c => c.restaurants.length > 0).slice(0, 1)
  const stores = allStores.filter(s => !isWellnessStore(s)).slice(0, 10)

  return (
    <div className='flex flex-col gap-42 max-lg:gap-28'>
      <div className='flex flex-col gap-42 max-lg:gap-16'>
        <div className='flex items-start gap-24 max-lg:flex-col max-lg:gap-16'>
          <MembershipCard tier={tier} cashback={cashbackLabel(tier)} />
          <CreditsGuide tier={tier} wide />
        </div>
        {action && <PlanButton label={action} />}
      </div>

      <PendingRewards rewards={rewards} />

      {festive.length > 0 && (
        // the home page's CMS festive band, full content width
        <div className={cn(DEFAULT_SPACING, '[&>section]:max-w-none [&>section]:px-0 [&>section]:py-0')}>
          <PromotionalCollectionsSection collections={festive} />
        </div>
      )}

      {stores.length > 0 && (
        <section className='flex flex-col gap-16'>
          <RailHeader title='Explore stores near you' href='/stores' icon='/assets/nav/shopping.webp' linkText='Checkout stuff in Shopping' />
          <div className={DEFAULT_SPACING}><StoreRail stores={stores} hrefBase='/stores' /></div>
        </section>
      )}

      {salons.length > 0 && (
        <section className='flex flex-col gap-16'>
          <RailHeader title='Explore salons near you' href='/wellness' icon='/assets/nav/wellness.webp' linkText='See all salons in Wellness' />
          <div className={DEFAULT_SPACING}><StoreRail stores={salons.slice(0, 10)} hrefBase='/wellness' /></div>
        </section>
      )}

      <CreditsTransactions ledger={ledger} variant='panel' loggedIn={loggedIn} />
    </div>
  )
}
