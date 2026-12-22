'use client'

import { Clock } from 'lucide-react'
import { usePlatformFlags } from '@/lib/context/PlatformFlagsContext'
import { formatMuDate } from '@/lib/pointsLedger'
import type { BookingReward } from '@/lib/services/bookings'

/**
 * Credits held for booked tables, unlocked after the visit — moved from the
 * old wallet page (app parity: WalletScreen). Hidden while earning is off.
 */
export function PendingRewards({ rewards }: { rewards: BookingReward[] }) {
  const { earn } = usePlatformFlags()
  if (!earn || rewards.length === 0) return null
  const total = rewards.reduce((sum, r) => sum + Number(r.amount || 0), 0)
  return (
    <section className='flex gap-16 rounded-[calc(20*var(--u))] border border-[#FFD9C2] bg-[#FFF6F0] px-28 py-20 max-lg:gap-12 max-lg:rounded-[16px] max-lg:px-16 max-lg:py-14'>
      <span className='flex size-44 shrink-0 items-center justify-center rounded-full bg-[#FFE6D6] max-lg:size-36'>
        <Clock aria-hidden className='size-22 text-[#FF4800] max-lg:size-18' strokeWidth={2.2} />
      </span>
      <div className='flex min-w-0 flex-col gap-8'>
        <h2 className='text-[calc(18*var(--u))] leading-24 font-bold text-[#302A28] max-lg:text-[16px]'>
          Pending Privé Credits · Rs {Math.round(total).toLocaleString('en-US')}
        </h2>
        <ul className='flex flex-col gap-8'>
          {rewards.map(r => (
            <li key={r.id}>
              <p className='text-[calc(15*var(--u))] leading-20 text-[#302A28] max-lg:text-[14px]'>
                Rs {Math.round(Number(r.amount || 0))} · Table booking at {r.merchant_name || 'restaurant'} · {formatMuDate(r.booking_date)}
              </p>
              <p className='text-[calc(14*var(--u))] leading-20 text-[#66615E] max-lg:text-[13px]'>
                Unlocks after your visit: scan your bill or pay it with PassPrivé by {formatMuDate(r.verify_by)}.
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
