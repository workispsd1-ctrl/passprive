'use client'

import { useRef } from 'react'
import LoginDialog from '@/components/LoginDialog'
import { PROFILE_UNIT } from '@/components/sections/profile/units'
import { cn } from '@/lib/utils'

/** Illustration geometry in Figma px, inside the 900-wide stage (stage y 0 = frame y 340). */
const s = (n: number) => `calc(${n} * var(--s))`
const ART: { src: string; left: number; top: number; w: number; h: number }[] = [
  { src: '/assets/logout/glow.svg', left: 0, top: -260, w: 900, h: 920 },
  { src: '/assets/logout/pin.svg', left: 282, top: 42, w: 333.844, h: 379.207 },
  { src: '/assets/logout/shadow.svg', left: 343.6, top: 446.6, w: 213.6, h: 48 },
  { src: '/assets/logout/island.webp', left: 255, top: 32, w: 389, h: 329 },
  { src: '/assets/logout/bag.webp', left: 22.5, top: 198.5, w: 187, h: 191 },
  { src: '/assets/logout/cloche.webp', left: 633, top: 221, w: 217, h: 220 },
]

export function LoggedOut() {
  const card = useRef<HTMLDivElement>(null)

  return (
    <main
      className={cn(
        PROFILE_UNIT,
        'flex min-h-screen items-center justify-between gap-48 overflow-hidden bg-linear-to-t from-[#FFD1BF] from-[43.764%] to-[#2247FF] px-172 font-(family-name:--font-dm-sans) pp-dark:from-[#FFD1BF] pp-dark:to-[#2247FF]',
        'max-lg:flex-col max-lg:justify-start max-lg:gap-24 max-lg:px-16 max-lg:pt-48 max-lg:pb-32',
      )}
    >
      {/* Figma "Signed-out illustration and message": 900 wide, text then the island */}
      <section className='flex w-900 shrink-0 flex-col items-center text-center max-lg:w-full'>
        <h1 className='text-[calc(32*var(--u))] leading-40 font-bold text-white [text-shadow:0_calc(4*var(--u))_calc(4*var(--u))_rgba(0,0,0,0.25)] pp-dark:text-white max-lg:text-[26px] max-lg:leading-34'>
          You’re logged out
        </h1>
        <p className='mt-24 max-w-[calc(290*var(--u))] text-[calc(16*var(--u))] leading-24 text-white pp-dark:text-white max-lg:mt-12 max-lg:max-w-[290px] max-lg:text-[15px] max-lg:leading-22'>
          Log in again to access your bookings, PrivéCredits and rewards.
        </p>
        <div
          aria-hidden
          className='relative mt-36 h-[calc(520*var(--s))] w-[calc(900*var(--s))] [--s:var(--u)] max-lg:mt-8 max-lg:[--s:calc((100vw-32px)/900)]'
        >
          {ART.map(a => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={a.src}
              src={a.src}
              alt=''
              className='pointer-events-none absolute max-w-none select-none'
              style={{ left: s(a.left), top: s(a.top), width: s(a.w), height: s(a.h) }}
            />
          ))}
        </div>
      </section>

      {/* the real login flow (phone + OTP, email, Google), rendered as Figma's "Log in or sign up" card */}
      <div ref={card} className='w-576 shrink-0 max-lg:w-full max-lg:max-w-[480px]' />
      <LoginDialog inline={card} />
    </main>
  )
}
