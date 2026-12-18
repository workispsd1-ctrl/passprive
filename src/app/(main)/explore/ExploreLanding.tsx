'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { MapPin, Percent } from 'lucide-react'
import { cn } from '@/lib/utils'
import { DEFAULT_AREA, EXPLORE_AREAS, EXPLORE_REGIONS } from '@/lib/exploreAreas'
import { BTN_PRIMARY, ExploreFrame, INK, chip } from './ExploreUi'

/** Figma "Explore by location": the Explore Area hero, then North / West / East chips and "Show me around". */
export function ExploreLanding() {
  const [picked, setPicked] = useState(DEFAULT_AREA.slug)

  return (
    <ExploreFrame>
      {/* Explore hero — 1576×560, radius 24; island art on the right 758 */}
      <section className='relative mt-52 h-560 overflow-hidden rounded-[calc(24*var(--u))] bg-[linear-gradient(90deg,#2B5C8C_0%,#2B5C8C_55%,#213B6E_100%)] max-lg:mt-16 max-lg:h-auto max-lg:rounded-[20px]'>
        <div className='absolute inset-y-0 right-0 w-758 max-lg:hidden'>
          <Image src='/assets/explore/island.webp' alt='' fill priority sizes='40vw' className='object-cover' />
          {/* Hero illustration blend — 184 fade into the blue */}
          <span aria-hidden className='absolute inset-y-0 left-0 w-184 bg-[linear-gradient(90deg,#2B5C8C,rgba(43,92,140,0))]' />
        </div>

        <div className='relative flex h-full flex-col px-64 pt-72 pb-64 max-lg:px-24 max-lg:py-28'>
          <h2 className='flex flex-col'>
            <span className='text-[calc(88*var(--u))] leading-88 font-normal tracking-[-0.01em] text-[#A7EEFF] pp-dark:text-[#A7EEFF] [text-shadow:0_calc(4*var(--u))_calc(12*var(--u))_rgba(0,0,0,0.25)] max-lg:text-[48px] max-lg:leading-52'>
              Explore
            </span>
            <span className='-mt-4 font-(family-name:--font-libre-baskerville) text-[calc(88*var(--u))] leading-96 font-bold text-white italic [text-shadow:0_calc(4*var(--u))_calc(12*var(--u))_rgba(0,0,0,0.25)] max-lg:text-[48px] max-lg:leading-56'>
              Area
            </span>
          </h2>
          <p className='mt-48 w-440 text-[calc(22*var(--u))] leading-32 text-white max-lg:mt-16 max-lg:w-full max-lg:text-[16px] max-lg:leading-24'>
            Pick a location in Mauritius &amp; check out customised gems around!
          </p>
          <ul className='mt-auto flex gap-72 pt-40 max-lg:flex-col max-lg:gap-12 max-lg:pt-24'>
            {[
              { icon: MapPin, label: 'Verified local rates' },
              { icon: Percent, label: 'Exclusive offers' },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className='flex items-center gap-12 text-[calc(18*var(--u))] leading-24 font-semibold text-white max-lg:text-[15px]'>
                <span className='flex size-32 items-center justify-center rounded-full bg-white pp-dark:bg-white max-lg:size-28'>
                  <Icon aria-hidden className='size-16 text-[#FF4800]' strokeWidth={2.4} />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Locations — three 536 columns, 64 under the hero */}
      <div className='mt-64 grid grid-cols-3 max-lg:mt-32 max-lg:grid-cols-1 max-lg:gap-28'>
        {EXPLORE_REGIONS.map(region => (
          <section key={region} className='flex flex-col gap-24 max-lg:gap-12'>
            <h2 className={cn('text-[calc(24*var(--u))] leading-32 font-bold max-lg:text-[20px] max-lg:leading-28', INK)}>{region}</h2>
            <div className='flex flex-wrap gap-12 max-lg:gap-8' role='radiogroup' aria-label={`${region} locations`}>
              {EXPLORE_AREAS.filter(a => a.region === region).map(a => (
                <button key={a.slug} type='button' role='radio' aria-checked={picked === a.slug} onClick={() => setPicked(a.slug)} className={chip(picked === a.slug)}>
                  {a.name}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>

      <Link href={`/explore/${picked}`} className={cn(BTN_PRIMARY, 'mt-80 w-320 max-lg:mt-32 max-lg:w-full')}>
        Show me around
      </Link>
    </ExploreFrame>
  )
}
