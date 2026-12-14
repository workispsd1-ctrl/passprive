import { cn } from '@/lib/utils'

/*
 * Figma "About us / Our story / What we do — Desktop" (PassPrivé - Responsive
 * Website, css.txt). 1920 frames, 172 gutters; lengths are design px through
 * `--u` (exact at 1920, proportional on other desktops), phones in px numbers.
 */

/* Neutral 20 / 40 */
export const INK = 'text-[#322F35]'
export const MUTED = 'text-[#605D64]'

export const T_DISPLAY = cn('text-[calc(48*var(--u))] leading-56 font-bold max-lg:text-[32px] max-lg:leading-40', INK)
export const T_H1 = cn('text-[calc(32*var(--u))] leading-40 font-bold max-lg:text-[24px] max-lg:leading-32', INK)
export const T_H2 = cn('text-[calc(28*var(--u))] leading-36 font-bold max-lg:text-[22px] max-lg:leading-30', INK)
export const T_H3 = cn('text-[calc(24*var(--u))] leading-32 font-bold max-lg:text-[20px] max-lg:leading-28', INK)
export const T_H4_REG = cn('text-[calc(20*var(--u))] leading-28 max-lg:text-[17px] max-lg:leading-26', MUTED)
export const T_H5_REG = cn('text-[calc(18*var(--u))] leading-26 max-lg:text-[16px] max-lg:leading-24', MUTED)
export const T_H5_SEMI = 'text-[calc(18*var(--u))] leading-26 font-semibold max-lg:text-[16px] max-lg:leading-24'

/** Button States — 240×54, #FF4800, radius 27, 16/21 semibold −0.02em. */
export const BUTTON =
  'inline-flex h-54 w-240 shrink-0 items-center justify-center rounded-[calc(27*var(--u))] bg-[#FF4800] text-[calc(16*var(--u))] leading-21 font-semibold tracking-[-0.02em] text-white transition-colors hover:bg-[#E64100] max-lg:h-48 max-lg:w-full max-lg:rounded-[24px] max-lg:text-[15px]'
