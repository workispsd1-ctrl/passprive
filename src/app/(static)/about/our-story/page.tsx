import type { Metadata } from 'next'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { AboutPage } from '../AboutUi'
import { BUTTON, INK, MUTED, T_DISPLAY, T_H1, T_H3, T_H4_REG, T_H5_REG, T_H5_SEMI } from '../styles'

export const metadata: Metadata = {
  title: 'Our story | PassPrivé',
  alternates: { canonical: '/about/our-story' },
}

const VALUES = [
  { title: 'Local discovery', text: 'Shine a light on the places that make our island special.' },
  { title: 'Everyday value', text: 'Help you enjoy more of what you love, more often.' },
  { title: 'Simple experiences', text: 'Make discovering, booking and getting rewarded feel easy.' },
]

/** Figma "Our story — Desktop": Our purpose + Our mission, What matters to us, Page actions. */
export default function OurStoryPage() {
  return (
    <AboutPage title='Our story' backHref='/about'>
      {/* About body — 88 under the nav */}
      <div className='mt-88 flex items-start justify-between max-lg:mt-24 max-lg:flex-col max-lg:gap-24'>
        {/* Our purpose — 756 wide, 24 gap */}
        <section className='flex w-756 flex-col gap-24 max-lg:w-full max-lg:gap-12'>
          <h2 className={cn(T_DISPLAY, 'max-w-700')}>Made for life in Mauritius.</h2>
          <p className={cn(T_H4_REG, 'max-w-652')}>
            A great meal. A moment to recharge. A new favourite place. We believe the best of the island should be part of everyday life.
          </p>
        </section>

        {/* Our mission — 756×252, 48 padding, #FFFBFF, 1 #E6E0E9, radius 12 */}
        <section className='flex min-h-252 w-756 flex-col gap-24 rounded-[calc(12*var(--u))] border border-[#E6E0E9] bg-[#FFFBFF] p-48 max-lg:min-h-0 max-lg:w-full max-lg:gap-12 max-lg:rounded-[12px] max-lg:p-24'>
          <h2 className={cn('text-[calc(16*var(--u))] leading-24 font-bold uppercase max-lg:text-[14px] max-lg:leading-20', INK)}>Our mission</h2>
          <p className={T_H1}>Bring you closer to great experiences and better value.</p>
        </section>
      </div>

      {/* What matters to us — 112 under the body; three 496.67 columns, 43 apart */}
      <section className='mt-112 flex flex-col gap-40 max-lg:mt-40 max-lg:gap-24'>
        <h2 className={T_H3}>What matters to us</h2>
        <ol className='grid grid-cols-3 gap-43 max-lg:grid-cols-1 max-lg:gap-24'>
          {VALUES.map((v, i) => (
            <li key={v.title} className='flex flex-col gap-16 max-lg:gap-8'>
              <span className={cn(T_H5_SEMI, MUTED)}>{String(i + 1).padStart(2, '0')}</span>
              <div className='flex flex-col gap-12 max-lg:gap-6'>
                <h3 className={T_H3}>{v.title}</h3>
                <p className={cn(T_H5_REG, 'max-w-440')}>{v.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Page actions — 96 under the values */}
      <Link href='/about/what-we-do' className={cn(BUTTON, 'mt-96 max-lg:mt-40')}>See what we do</Link>
    </AboutPage>
  )
}
