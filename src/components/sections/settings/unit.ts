import { PROFILE_UNIT } from '@/components/sections/profile/units'

/*
 * Account settings flow — Figma "Account settings" (css.txt, 1920 frames).
 * Lengths are design px through `--u` / `--spacing` (PROFILE_UNIT): exact at
 * 1920, proportional on other desktops; below `lg` 1 design px = 1px with
 * phone sizes written in px numbers (`max-lg:h-48`, never Tailwind's ×4 scale).
 */
export const SETTINGS_UNIT = PROFILE_UNIT

/** 1920×1080 frame: 172 gutters, nav at 40, footer 52 from the bottom. */
export const SETTINGS_PAGE =
  'flex flex-col bg-white px-172 pt-40 pb-52 font-(family-name:--font-dm-sans) lg:min-h-[calc(1080*var(--u))] max-lg:px-16 max-lg:pt-16 max-lg:pb-120'

/** Settings body — 80 under the nav; 480 intro column, 128 gap, 968 panel. */
export const SETTINGS_BODY = 'mt-80 flex items-start gap-128 max-lg:mt-24 max-lg:flex-col max-lg:items-stretch max-lg:gap-24'
export const SETTINGS_INTRO = 'flex w-480 shrink-0 flex-col gap-32 max-lg:w-full max-lg:gap-20'
export const SETTINGS_PANEL = 'flex min-w-0 flex-1 flex-col gap-32 max-lg:gap-24'

/* Type — DM Sans unless noted; Neutral 20 #322F35, Neutral 40 #605D64 */
export const T_H1 = 'text-[calc(32*var(--u))] leading-40 font-bold text-[#322F35] max-lg:text-[24px] max-lg:leading-32'
export const T_H3 = 'text-[calc(24*var(--u))] leading-32 font-bold text-[#322F35] max-lg:text-[20px] max-lg:leading-28'
export const T_H4 = 'text-[calc(20*var(--u))] leading-28 font-bold text-[#322F35] max-lg:text-[18px] max-lg:leading-24'
export const T_BODY = 'text-[calc(16*var(--u))] leading-24 text-[#605D64] max-lg:text-[15px] max-lg:leading-22'
export const T_BODY_SEMI = 'text-[calc(16*var(--u))] leading-24 font-semibold text-[#322F35] max-lg:text-[15px] max-lg:leading-22'
export const T_SMALL = 'text-[calc(14*var(--u))] leading-20 text-[#605D64] max-lg:text-[13px] max-lg:leading-18'
/** orange 16/24 semibold text action ("Change email address", "Resend code") */
export const T_LINK = 'text-[calc(16*var(--u))] leading-24 font-semibold text-[#FF4800] hover:underline disabled:opacity-60 disabled:no-underline max-lg:text-[15px] max-lg:leading-22'

/** White card — 0.5 #CAC5CD (Neutral 80), radius 24. */
export const CARD = 'rounded-[calc(24*var(--u))] border-[0.5px] border-[#CAC5CD] bg-white'

/** Text input — 56 tall, 18/16 padding, 0.5 #938F96 (Neutral 60), radius 8, Inter 16/19. */
export const INPUT =
  'h-56 w-full rounded-[calc(8*var(--u))] border-[0.5px] border-[#938F96] bg-white px-16 font-(family-name:--font-inter) text-[calc(16*var(--u))] leading-19 text-[#322F35] outline-none placeholder:text-[#938F96] focus:border-[#FF4800] max-lg:h-52 max-lg:text-[16px]'

/** Primary pill — 280×54, #FF4800, radius 27, 16/21 semibold −0.02em. */
export const BUTTON =
  'inline-flex h-54 w-280 shrink-0 items-center justify-center gap-8 rounded-[calc(27*var(--u))] bg-[#FF4800] text-[calc(16*var(--u))] leading-21 font-semibold tracking-[-0.02em] text-white transition-colors hover:bg-[#E64100] disabled:opacity-60 max-lg:h-48 max-lg:w-full max-lg:rounded-[24px] max-lg:text-[15px]'

/** Row divider inside a card — 918 of 967, Neutral 90 at 65%. */
export const DIVIDER = 'h-px w-[calc(100%-49*var(--u))] shrink-0 bg-[#E6E0E9] opacity-65'
