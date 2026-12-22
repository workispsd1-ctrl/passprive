import Image from 'next/image'
import Link from 'next/link'
import { ChevronRight, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import { creditSteps, TIER_LOOK, type CreditsTier } from '@/lib/priveCredits'
import { formatMuDate, type NextExpiry } from '@/lib/pointsLedger'

const INK = 'text-[#2C2D32]'
/** `calc(n × k × u)` — the pill is drawn at two sizes (card 1×, balance header 0.82×). */
const px = (n: number, k = 1) => `calc(${+(n * k).toFixed(2)} * var(--u))`

/** Figma "Privé Plus badge": the tier pill with a blurred glow in its top-left. */
export function TierPill({ tier, k = 1 }: { tier: CreditsTier; k?: number }) {
  const look = TIER_LOOK[tier]
  return (
    <span
      className='relative inline-flex shrink-0 items-center justify-center overflow-hidden'
      style={{ width: px(190.32, k), height: px(81.57, k), borderRadius: px(60, k), background: look.pill }}
    >
      <span
        aria-hidden
        className='absolute -rotate-[9.48deg]'
        style={{ left: px(-46, k), top: px(-64, k), width: px(247, k), height: px(78, k), background: look.pillGlow, filter: `blur(${px(25, k)})` }}
      />
      <span className='relative flex items-baseline [text-shadow:0_calc(8*var(--u))_calc(8*var(--u))_rgba(0,0,0,0.1)]'>
        <em
          className='font-(family-name:--font-libre-baskerville) font-bold tracking-[-0.03em]'
          style={{ fontSize: px(28.78, k), lineHeight: px(36, k), color: look.pillPrive }}
        >
          Privé
        </em>
        <span
          className='ml-[calc(2*var(--u))] font-extrabold tracking-[-0.07em]'
          style={{ fontSize: px(34.82, k), lineHeight: px(45, k), color: look.pillName }}
        >
          {look.name}
        </span>
      </span>
    </span>
  )
}

/** Figma "Membership artwork" (zero credits): 776 × 410 tier card — pill, "Earn Privé Credits as you spend", rule, cashback line. */
export function MembershipCard({ tier, cashback }: { tier: CreditsTier; cashback: string }) {
  const look = TIER_LOOK[tier]
  return (
    <section
      aria-label={`Privé ${look.name} membership`}
      className='relative flex h-410 w-776 shrink-0 flex-col items-center overflow-hidden rounded-[calc(24*var(--u))] pt-53 text-center shadow-[0_0_calc(46*var(--u))_rgba(41,41,41,0.2)] max-lg:h-auto max-lg:w-full max-lg:rounded-[20px] max-lg:pt-28 max-lg:pb-28'
      style={{ background: look.card }}
    >
      {/* the card's soft white sheen (Figma top-card-glow-1/2, overlay) */}
      <span aria-hidden className='pointer-events-none absolute inset-x-0 top-0 h-[70%] bg-[radial-gradient(80%_70%_at_25%_0%,rgba(255,255,255,0.6),transparent_70%)] mix-blend-overlay' />
      <span aria-hidden className='pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-[radial-gradient(60%_80%_at_85%_100%,rgba(255,255,255,0.35),transparent_70%)] mix-blend-overlay' />

      <TierPill tier={tier} />

      <h1
        className='relative mt-69 text-[calc(47.43*var(--u))] leading-[1.2] font-medium tracking-[-0.02em] [text-shadow:0_calc(7.75*var(--u))_calc(7.75*var(--u))_rgba(0,0,0,0.08)] max-lg:mt-24 max-lg:text-[32px]'
        style={{ color: look.cardInk }}
      >
        Earn{' '}
        <em className='font-(family-name:--font-libre-baskerville) text-[calc(46.56*var(--u))] font-bold tracking-[-0.05em] max-lg:text-[31px]'>Privé</em>{' '}
        Credits
        <span className='block'>as you spend</span>
      </h1>
      <span
        aria-hidden
        className='relative mt-24 h-2 w-495 rounded-full opacity-50 max-lg:mt-16 max-lg:w-[80%]'
        style={{ background: `linear-gradient(90deg, transparent 0%, ${look.cardRule} 49.52%, transparent 100%)` }}
      />
      <p className='relative mt-14 text-[calc(18.6*var(--u))] leading-28 font-semibold max-lg:mt-10 max-lg:text-[15px] max-lg:leading-22' style={{ color: look.cardSub }}>
        Get {cashback} cashback on every bill you pay
      </p>
    </section>
  )
}

/** Figma "Privé Credits balance" (with credits): 216 tall gradient bar — pill | available balance | "1 Privé Credit = Rs 1". */
export function BalanceHeader({ tier, balance, nextExpiry }: { tier: CreditsTier; balance: number; nextExpiry?: NextExpiry | null }) {
  const look = TIER_LOOK[tier]
  return (
    <section
      aria-label='Your Privé Credits'
      className='flex h-216 w-full items-center gap-40 rounded-[calc(24*var(--u))] border px-48 max-lg:h-auto max-lg:flex-wrap max-lg:gap-16 max-lg:rounded-[20px] max-lg:p-20'
      style={{ background: look.balance, borderColor: look.balanceBorder }}
    >
      <TierPill tier={tier} k={0.82} />
      <span aria-hidden className='h-80 w-px bg-white/25 max-lg:hidden' />
      <div className='flex min-w-0 flex-1 flex-col gap-5'>
        <h1 className='text-[calc(18*var(--u))] leading-24 font-medium text-white max-lg:text-[15px]'>Available Privé Credits</h1>
        <p className='flex items-center gap-12'>
          <Image src='/assets/membership/Wallet.webp' alt='' width={138} height={138} className='size-69 object-contain max-lg:size-48' />
          <span className='text-[calc(56*var(--u))] leading-64 font-black whitespace-nowrap text-white max-lg:text-[36px] max-lg:leading-44'>
            Rs {Math.floor(balance).toLocaleString('en-US')}
          </span>
        </p>
        {/* from the old wallet: the soonest credits to lapse */}
        {nextExpiry && (
          <p className='text-[calc(15*var(--u))] leading-20 font-medium text-white/80 max-lg:text-[13px]'>
            {`${Math.round(nextExpiry.amount).toLocaleString('en-US')} ${nextExpiry.amount === 1 ? 'credit expires' : 'credits expire'} on ${formatMuDate(nextExpiry.at)}`}
          </p>
        )}
      </div>
      <p className='shrink-0 rounded-full bg-[#FF4800] px-24 py-13 text-[calc(20*var(--u))] leading-26 font-bold text-white max-lg:basis-full max-lg:py-8 max-lg:text-center max-lg:text-[14px] max-lg:leading-20'>
        1 Privé Credit = Rs 1
      </p>
    </section>
  )
}

/**
 * Figma "How it works" + "FAQs callout". `wide` = the zero-credits column
 * (776, #FEFDFC); otherwise the with-credits column (540, white).
 */
export function CreditsGuide({ tier, wide }: { tier: CreditsTier; wide?: boolean }) {
  const steps = creditSteps(tier)
  return (
    <div className={cn('flex shrink-0 flex-col max-lg:w-full', wide ? 'w-776 gap-16' : 'w-540 gap-20')}>
      <section
        className={cn(
          'flex flex-col rounded-[calc(20*var(--u))] border p-28 max-lg:rounded-[20px] max-lg:p-20',
          wide ? 'gap-16 border-[#EBE8E6] bg-[#FEFDFC]' : 'gap-20 border-[#EBE6E0] bg-white',
        )}
      >
        <h2 className={cn('text-[calc(26*var(--u))] font-bold max-lg:text-[22px] max-lg:leading-30', wide ? 'leading-36' : 'leading-32', INK)}>How it works</h2>
        <ol className={cn('flex flex-col', wide ? 'gap-15' : 'gap-14')}>
          {steps.map(s => (
            <li key={s.text} className='flex items-start gap-12'>
              <span aria-hidden className='mt-7 size-8 shrink-0 rounded-full bg-[#FF4800]' />
              <span className='flex flex-col gap-5'>
                <span className='text-[calc(16*var(--u))] leading-22 text-[#666666] max-lg:text-[15px]'>{s.text}</span>
                {s.seeHow && (
                  <Link
                    href='/membership'
                    className='inline-flex h-21 w-fit items-center gap-6 rounded-full bg-[#FF4800] px-10 text-[calc(12.5*var(--u))] leading-20 font-semibold text-white hover:bg-brand-dark max-lg:h-22 max-lg:text-[12px]'
                  >
                    See how <span aria-hidden className='h-0 w-10 border-t-[1.4px] border-white' />
                  </Link>
                )}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <Link
        href='/faq'
        className={cn(
          'group flex items-center justify-between rounded-[calc(16*var(--u))] bg-[#FFF1CF] px-24 transition-colors hover:bg-[#FFEAB8] max-lg:h-auto max-lg:rounded-[16px] max-lg:px-16 max-lg:py-14',
          wide ? 'h-76' : 'h-85',
        )}
      >
        <span className='flex flex-col gap-3'>
          <span className='text-[calc(16*var(--u))] leading-22 font-medium text-[#252525] max-lg:text-[15px]'>Have more questions regarding Privé Credits?</span>
          <span className='flex items-center gap-8 text-[calc(14*var(--u))] leading-19 font-medium text-[#FF4800] max-lg:text-[14px]'>
            Check all FAQs <ChevronRight aria-hidden className='size-14 transition-transform group-hover:translate-x-2' strokeWidth={2} />
          </span>
        </span>
        <Info aria-hidden className='size-40 shrink-0 text-[#FFE29E] max-lg:size-32' strokeWidth={2.4} />
      </Link>
    </div>
  )
}

/** Figma "Plan button" / "Earn up to 6x cashback": the orange pill, right-aligned under the columns. */
export function PlanButton({ label, compact }: { label: string; compact?: boolean }) {
  return (
    <div className='flex justify-end max-lg:justify-stretch'>
      <Link
        href='/membership'
        className={cn(
          'flex h-52 items-center justify-center rounded-full bg-[#FF4800] text-white transition-colors hover:bg-brand-dark max-lg:h-48 max-lg:w-full',
          compact
            ? 'px-28 text-[calc(20*var(--u))] leading-26 font-bold max-lg:text-[16px]'
            : 'w-357 font-(family-name:--font-inter) text-[calc(16.9*var(--u))] leading-22 font-semibold text-[#FFFBFF] max-lg:text-[15px]',
        )}
      >
        {label}
      </Link>
    </div>
  )
}

/** Figma "Explore stores near you header": 28/38 title + the 342 × 54 "Checkout stuff in Shopping" pill. */
export function RailHeader({ title, href, icon, linkText }: { title: string; href: string; icon: string; linkText: string }) {
  return (
    <div className='flex h-54 items-center justify-between gap-16 max-lg:h-auto max-lg:flex-col max-lg:items-start max-lg:gap-10'>
      <h2 className={cn('text-[calc(28*var(--u))] leading-38 font-bold max-lg:text-[22px] max-lg:leading-30', INK)}>{title}</h2>
      <Link
        href={href}
        className='flex h-54 w-342 items-center gap-12 rounded-full border border-[#D5D5D5] bg-white px-20 transition-colors hover:border-[#B5B5B5] max-lg:h-46 max-lg:w-auto max-lg:px-16'
      >
        <Image src={icon} alt='' width={60} height={80} className='h-40 w-30 object-contain drop-shadow-[0_calc(2*var(--u))_calc(2*var(--u))_rgba(0,0,0,0.1)] max-lg:h-30 max-lg:w-24' />
        <span className={cn('flex-1 text-[calc(16*var(--u))] leading-21 font-medium max-lg:text-[15px]', INK)}>{linkText}</span>
        <ChevronRight aria-hidden className='size-16 text-[#8E8E93]' strokeWidth={2.2} />
      </Link>
    </div>
  )
}
