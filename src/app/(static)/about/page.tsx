import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronRight, CircleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AboutPage } from './AboutUi'
import { BUTTON, INK, T_H2, T_H3, T_H5_REG, T_H5_SEMI } from './styles'

export const metadata: Metadata = {
  title: 'About us | PassPrivé',
  alternates: { canonical: '/about' },
}

const LINKS = [
  { href: '/about/our-story', label: 'Our story' },
  { href: '/about/what-we-do', label: 'What we do' },
]

/** Figma "About us — Desktop": brand introduction, About navigation, Member promise. */
export default function AboutUsPage() {
  return (
    <AboutPage title='About us'>
      {/* Brand introduction — 1576×318, #0E1A4F, radius 12; 48 under the nav */}
      <section className='mt-48 flex h-318 flex-col justify-between rounded-[calc(12*var(--u))] bg-[#0E1A4F] px-64 pt-52 pb-52 max-lg:mt-16 max-lg:h-auto max-lg:gap-24 max-lg:rounded-[16px] max-lg:p-24'>
        <PrivePlusPill />
        <div className='flex items-end justify-between gap-64 max-lg:flex-col max-lg:items-start max-lg:gap-12'>
          <h2 className='mb-6 w-760 text-[calc(48*var(--u))] leading-56 font-bold text-white max-lg:mb-0 max-lg:w-full max-lg:text-[30px] max-lg:leading-38'>
            Your pass to the
            <br />
            island’s best.
          </h2>
          <p className='w-488 shrink-0 text-[calc(20*var(--u))] leading-28 text-white max-lg:w-full max-lg:text-[16px] max-lg:leading-24'>
            Discover more of Mauritius. Enjoy great experiences, local favourites and rewards along the way.
          </p>
        </div>
      </section>

      {/* 62 under the hero: two columns at 0 and 884 */}
      <div className='mt-62 flex items-start justify-between max-lg:mt-32 max-lg:flex-col max-lg:gap-40'>
        {/* Discover Privé Plus — 756 wide, 24 gap */}
        <section className='flex w-756 flex-col gap-24 max-lg:w-full max-lg:gap-16'>
          <h2 className={T_H3}>A little more about us</h2>
          {/* About navigation — 1 #E6E0E9, radius 12, two 74 rows */}
          <nav aria-label='About us' className='flex flex-col overflow-hidden rounded-[calc(12*var(--u))] border border-[#E6E0E9] bg-white max-lg:rounded-[12px]'>
            {LINKS.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className='flex h-74 items-center gap-12 px-24 transition-colors hover:bg-[#FFFBFF] max-lg:h-60 max-lg:px-16'
              >
                <CircleAlert aria-hidden className='size-24 shrink-0 text-[#938F96] max-lg:size-20' strokeWidth={1.8} />
                <span className={cn(T_H5_SEMI, INK, 'flex-1')}>{link.label}</span>
                <ChevronRight aria-hidden className='size-18 shrink-0 text-[#1D1B20]' strokeWidth={2.4} />
              </Link>
            ))}
          </nav>
        </section>

        {/* Member promise — 692 wide at 884; Page actions 64 under its text */}
        <section className='flex w-692 flex-col max-lg:w-full'>
          <h2 className={T_H2}>More moments. More value.</h2>
          <p className={cn(T_H5_REG, 'mt-16 w-630 max-lg:mt-8 max-lg:w-full')}>
            From dining and wellness to shopping and exploring — make every day a little more rewarding.
          </p>
          <Link href='/membership' className={cn(BUTTON, 'mt-104 max-lg:mt-24')}>Explore Privé Plus</Link>
        </section>
      </div>
    </AboutPage>
  )
}

/** Figma "Prive Plus unit" — 151.2×64.8 #0044FF pill, #00A5B9 glow, italic "Privé" + "Plus". */
function PrivePlusPill() {
  return (
    <span
      aria-label='Privé Plus'
      className='relative block h-[calc(64.8*var(--u))] w-[calc(151.2*var(--u))] shrink-0 overflow-hidden rounded-[calc(47.52*var(--u))] bg-[#0044FF] max-lg:h-[54px] max-lg:w-[126px] max-lg:[--u:0.8333px]'
    >
      <span aria-hidden className='absolute top-[calc(-51.22*var(--u))] left-[calc(-36.65*var(--u))] h-[calc(62.34*var(--u))] w-[calc(196.44*var(--u))] -rotate-[9.48deg] bg-[#00A5B9] blur-[calc(20*var(--u))]' />
      <span aria-hidden className='absolute top-[calc(20.26*var(--u))] left-[calc(21.6*var(--u))] font-(family-name:--font-libre-baskerville) text-[calc(22.86*var(--u))] leading-[calc(28*var(--u))] font-bold tracking-[-0.03em] text-[#BFF6FC] italic pp-dark:text-[#BFF6FC] [text-shadow:0_calc(6.6*var(--u))_calc(6.6*var(--u))_rgba(0,0,0,0.1)]'>
        Privé
      </span>
      <span aria-hidden className='absolute top-[calc(13.74*var(--u))] left-[calc(81.23*var(--u))] text-[calc(27.67*var(--u))] leading-[calc(36*var(--u))] font-extrabold tracking-[-0.07em] text-white [text-shadow:0_calc(6.6*var(--u))_calc(6.6*var(--u))_rgba(0,0,0,0.1)]'>
        Plus
      </span>
    </span>
  )
}
