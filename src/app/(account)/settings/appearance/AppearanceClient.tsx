'use client'

import { useSyncExternalStore } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { readDeviceDark, readThemeMode, setThemeMode, subscribeTheme, type ThemeMode } from '@/lib/theme'
import { SETTINGS_UNIT } from '@/components/sections/settings/unit'

/*
 * Figma "Appearance — Light / Dark / Use device settings (Light|Dark) — Desktop 1920".
 * Light: page #FFFFFF, Neutral 20 #322F35 / 40 #605D64, cards 1 #E6E0E9.
 * Dark:  page #1D1B20, #FFFBFF / #CAC5CD, cards #322F35 with 1 #605D64.
 * Lengths are design px (`--u`), phone sizes are px numbers.
 */
const INK = 'text-[#322F35] pp-dark:text-[#FFFBFF]'
const MUTED = 'text-[#605D64] pp-dark:text-[#CAC5CD]'
const CARD = 'rounded-[calc(16*var(--u))] border border-[#E6E0E9] bg-white pp-dark:border-[#605D64] pp-dark:bg-[#322F35]'
const T_14 = cn('text-[calc(14*var(--u))] leading-20 max-lg:text-[14px]', MUTED)
const T_18 = cn('text-[calc(18*var(--u))] leading-26 font-bold max-lg:text-[16px] max-lg:leading-24', INK)

const OPTIONS: { mode: ThemeMode; label: string; hint: string }[] = [
  { mode: 'light', label: 'Light', hint: 'A bright look, day or night.' },
  { mode: 'dark', label: 'Dark', hint: 'An easy-on-the-eyes look.' },
  { mode: 'system', label: 'Use device settings', hint: 'Switch automatically with your device.' },
]

export function AppearanceClient() {
  const router = useRouter()
  // null until hydrated — the choice lives on this device only
  const mode = useSyncExternalStore<ThemeMode | null>(subscribeTheme, readThemeMode, () => null)
  const deviceDark = useSyncExternalStore(subscribeTheme, readDeviceDark, () => false)

  const note = !mode
    ? ''
    : mode === 'system'
      ? `Your device is currently using ${deviceDark ? 'dark' : 'light'} appearance.`
      : `${mode === 'dark' ? 'Dark' : 'Light'} mode stays on until you change it.`

  return (
    <main
      className={cn(
        SETTINGS_UNIT,
        'flex flex-col bg-white font-(family-name:--font-dm-sans) transition-colors lg:min-h-[calc(1080*var(--u))] pp-dark:bg-[#1D1B20] max-lg:min-h-[calc(100dvh-64px)] max-lg:pb-120',
      )}
    >
      {/* Appearance navigation — 96 tall, 172 gutters, 40 back button */}
      <div className='flex h-96 items-center gap-16 px-172 max-lg:h-64 max-lg:gap-12 max-lg:px-16'>
        <button
          type='button'
          aria-label='Back'
          onClick={() => (window.history.length > 1 ? router.back() : router.push('/settings'))}
          className='flex size-40 shrink-0 items-center justify-center rounded-full bg-[#FFFBFF] transition-colors hover:bg-[#F5EFF7] pp-dark:bg-[#322F35] pp-dark:hover:bg-[#49454F]'
        >
          <ChevronLeft className={cn('size-18 opacity-87', INK)} strokeWidth={2.2} />
        </button>
        <h1 className={cn('truncate text-[calc(24*var(--u))] leading-32 font-bold max-lg:text-[20px] max-lg:leading-28', INK)}>
          Appearance
        </h1>
      </div>

      {/* Appearance body — 64/172 padding, 40 gap */}
      <div className='flex flex-col gap-40 px-172 py-64 max-lg:gap-24 max-lg:px-16 max-lg:py-16'>
        <div className='flex flex-col gap-8'>
          <h2 className={cn('text-[calc(32*var(--u))] leading-40 font-bold max-lg:text-[24px] max-lg:leading-32', INK)}>Choose your look</h2>
          <p className={cn('text-[calc(16*var(--u))] leading-24 max-lg:text-[15px] max-lg:leading-22', MUTED)}>
            Changes apply across the app immediately.
          </p>
        </div>

        {/* two 756 columns, 64 apart */}
        <div className='flex items-start gap-64 max-lg:flex-col max-lg:items-stretch max-lg:gap-32'>
          <div className='flex w-756 min-w-0 flex-col gap-24 max-lg:w-full max-lg:gap-16'>
            <fieldset className='flex flex-col gap-16 max-lg:gap-12'>
              <legend className='sr-only'>Theme</legend>
              {OPTIONS.map(opt => {
                const selected = mode === opt.mode
                return (
                  <label
                    key={opt.mode}
                    className={cn(
                      CARD,
                      'flex h-104 cursor-pointer items-center gap-12 p-24 transition-colors hover:bg-[#FFFBFF] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#FF4800] pp-dark:hover:bg-[#3B383E] max-lg:h-auto max-lg:p-16',
                      selected && 'border-[#FF4800] shadow-[inset_0_0_0_1px_#FF4800] pp-dark:border-[#FF4800]',
                    )}
                  >
                    <input
                      type='radio'
                      name='theme'
                      value={opt.mode}
                      checked={selected}
                      onChange={() => setThemeMode(opt.mode)}
                      className='sr-only'
                    />
                    <span className='flex min-w-0 flex-1 flex-col gap-4'>
                      <span className={T_18}>{opt.label}</span>
                      <span className={T_14}>{opt.hint}</span>
                    </span>
                    <Radio on={selected} />
                  </label>
                )
              })}
            </fieldset>
            <p role='status' className={cn(T_14, 'min-h-20')}>{note}</p>
          </div>

          <AppPreview />
        </div>
      </div>
    </main>
  )
}

/** 24 box; 20 ring (2px) at 2,2; selected: #FF4800 ring + 10 dot. */
function Radio({ on }: { on: boolean }) {
  return (
    <span aria-hidden className='flex size-24 shrink-0 items-center justify-center'>
      <span
        className={cn(
          'flex size-20 items-center justify-center rounded-full border-2',
          on ? 'border-[#FF4800]' : 'border-[#79747E] pp-dark:border-[#CAC5CD]',
        )}
      >
        {on && <span className='size-10 rounded-full bg-[#FF4800]' />}
      </span>
    </span>
  )
}

/** "App preview" — a sample venue card and button in the current theme. */
function AppPreview() {
  return (
    <section aria-label='App preview' className='flex w-756 min-w-0 flex-col gap-16 max-lg:w-full max-lg:gap-12'>
      <div className='flex items-start gap-8'>
        <h2 className={cn(T_18, 'flex-1')}>App preview</h2>
        <span className={T_14}>
          <span className='pp-dark:hidden'>Light</span>
          <span className='hidden pp-dark:inline'>Dark</span>
        </span>
      </div>

      <div aria-hidden className='flex flex-col gap-16 max-lg:gap-12'>
        <div className={cn(CARD, 'flex min-h-120 items-center gap-24 p-24 max-lg:gap-16 max-lg:p-16')}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src='/assets/home/discover.jpeg'
            alt=''
            className='size-128 shrink-0 rounded-[calc(12*var(--u))] object-cover max-lg:size-88 max-lg:rounded-[10px]'
          />
          <div className='flex min-w-0 flex-1 flex-col gap-8 max-lg:gap-4'>
            <p className={cn('truncate text-[calc(20*var(--u))] leading-28 font-bold max-lg:text-[17px] max-lg:leading-24', INK)}>
              Thirsty Bistro Bar
            </p>
            <p className={cn(T_14, 'truncate')}>Lakeside Offices, Port Louis</p>
            <div className='flex items-center gap-8'>
              <span className={T_14}>Bar &amp; Lounge</span>
              <span className='flex h-22 items-center gap-4 rounded-[calc(10*var(--u))] bg-[#00752E] px-6 py-2 max-lg:rounded-[10px]'>
                <Star className='size-14 fill-white text-white' strokeWidth={0} />
                <span className='text-[calc(12*var(--u))] leading-18 font-bold text-white max-lg:text-[12px]'>4.9</span>
              </span>
            </div>
          </div>
        </div>

        <span className='flex h-54 w-full items-center justify-center rounded-[calc(27*var(--u))] bg-[#FF4800] text-[calc(16*var(--u))] leading-21 font-semibold tracking-[-0.02em] text-white max-lg:h-48 max-lg:rounded-[24px] max-lg:text-[15px]'>
          Explore places
        </span>
      </div>
    </section>
  )
}
