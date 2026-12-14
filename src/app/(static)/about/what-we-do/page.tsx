import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { AboutPage } from '../AboutUi'
import { BUTTON, T_DISPLAY, T_H2, T_H3, T_H4_REG, T_H5_REG } from '../styles'

export const metadata: Metadata = {
  title: 'What we do | PassPrivé',
  alternates: { canonical: '/about/what-we-do' },
}

// Artwork: the category icons from the header nav. Explore (Tourist) is still
// "COMING SOON" in the app, so its card doesn't link anywhere.
const CATEGORIES = [
  { title: 'Dining', text: 'Discover restaurants, book a table and enjoy dining offers.', icon: '/assets/nav/dining.webp', href: '/dining' },
  { title: 'Wellness', text: 'Make time for yourself with beauty and wellness experiences.', icon: '/assets/nav/wellness.webp', href: '/wellness' },
  { title: 'Explore', text: 'See more of Mauritius, from local gems to new adventures.', icon: '/assets/nav/tourist.webp', href: null },
  { title: 'Shopping', text: 'Discover local brands and find something you’ll love.', icon: '/assets/nav/shopping.webp', href: '/stores' },
]

const CARD = 'flex min-h-328 flex-col gap-24 rounded-[calc(12*var(--u))] border border-[#E6E0E9] bg-white p-32 max-lg:min-h-0 max-lg:gap-16 max-lg:rounded-[12px] max-lg:p-20'

/** Figma "What we do — Desktop": Discover the island, Experience categories, Rewards introduction. */
export default function WhatWeDoPage() {
  return (
    <AboutPage title='What we do' backHref='/about'>
      {/* Discover the island — 88 under the nav */}
      <section className='mt-88 flex flex-col gap-24 max-lg:mt-24 max-lg:gap-12'>
        <h2 className={T_DISPLAY}>One island. More possibilities.</h2>
        <p className={T_H4_REG}>Find your next favourite experience with Privé Plus.</p>
      </section>

      {/* Experience categories — four 376×328 cards, 24 apart, 60 under the intro */}
      <ul className='mt-60 grid grid-cols-4 gap-24 max-lg:mt-24 max-lg:grid-cols-1 max-lg:gap-12 sm:max-lg:grid-cols-2'>
        {CATEGORIES.map(c => {
          const body = (
            <>
              <Image src={c.icon} alt='' width={80} height={80} className='h-80 w-75 object-contain drop-shadow-[0_4px_4px_rgba(0,0,0,0.1)] max-lg:h-56 max-lg:w-56' />
              <div className='flex flex-col gap-12 max-lg:gap-6'>
                <h3 className={T_H3}>{c.title}</h3>
                <p className={T_H5_REG}>{c.text}</p>
              </div>
            </>
          )
          return (
            <li key={c.title} className='flex'>
              {c.href ? (
                <Link href={c.href} className={cn(CARD, 'flex-1 transition-colors hover:border-[#CAC5CD]')}>{body}</Link>
              ) : (
                <div className={cn(CARD, 'flex-1')}>{body}</div>
              )}
            </li>
          )
        })}
      </ul>

      {/* Rewards introduction + Page actions — 96 under the cards */}
      <section className='mt-96 flex items-center justify-between gap-64 max-lg:mt-40 max-lg:flex-col max-lg:items-stretch max-lg:gap-24'>
        <div className='flex flex-col gap-16 max-lg:gap-8'>
          <h2 className={T_H2}>Discover. Enjoy. Get rewarded.</h2>
          <p className={T_H5_REG}>Check each offer for the rewards and benefits available to you.</p>
        </div>
        <Link href='/' className={BUTTON}>Start exploring</Link>
      </section>
    </AboutPage>
  )
}
