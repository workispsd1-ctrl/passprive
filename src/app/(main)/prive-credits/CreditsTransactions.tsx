'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Wallet } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthPrompt } from '@/lib/context/AuthPromptContext'
import { LOT_STATE_STYLE, formatActivityTime, formatPoints, ledgerKindLabel, ledgerTitle, lotStatusLine, type LedgerRow } from '@/lib/pointsLedger'
import { rowsForTab, type CreditsTab as Tab } from '@/lib/priveCredits'
import { CreditsDetailDialog } from './CreditsDetailDialog'

const TABS: { key: Tab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'earned', label: 'Earned' },
  { key: 'used', label: 'Used' },
]

const EMPTY: Record<Tab, { title: string; body: string }> = {
  all: { title: 'Earn your first credit', body: 'Pay a bill or shop to see your first credit appear here.' },
  earned: { title: 'Earn your first credit', body: 'Pay a bill or shop to see your first credit appear here.' },
  used: { title: 'No credits used yet', body: 'Redeem your Privé Credits on any bill to see them here.' },
}

/**
 * Figma "Transactions". `card` = with credits (1008 card beside How it works,
 * 16/22 tabs, latest 4); `panel` = zero credits (full width under its own
 * 28/38 title, 15/21 tabs).
 */
export function CreditsTransactions({ ledger, variant, loggedIn }: { ledger: LedgerRow[]; variant: 'card' | 'panel'; loggedIn: boolean }) {
  const [tab, setTab] = useState<Tab>('all')
  const [detail, setDetail] = useState<LedgerRow | null>(null)
  const all = rowsForTab(ledger, tab)
  const limit = variant === 'card' ? 4 : 6
  const rows = all.slice(0, limit)
  const card = variant === 'card'

  const tabs = (
    <div className={cn('relative', card ? 'pt-12' : 'h-57')}>
      <div role='tablist' aria-label='Transactions' className={cn('flex', card ? 'gap-6' : 'h-full gap-40 px-30 max-lg:px-16')}>
        {TABS.map(t => {
          const on = tab === t.key
          return (
            <button
              key={t.key}
              type='button'
              role='tab'
              aria-selected={on}
              onClick={() => setTab(t.key)}
              className={cn(
                'relative flex min-w-46 flex-col items-center font-bold',
                card
                  ? cn('h-45 gap-10 px-12 pt-10 text-[calc(16*var(--u))] leading-22 max-lg:text-[15px]', on ? 'text-[#FF4800]' : 'text-[#594F4D]')
                  : 'h-full justify-start pt-17 text-[calc(15*var(--u))] leading-21 text-[#454040] max-lg:text-[14px]',
              )}
            >
              {t.label}
              {on && <span aria-hidden className={cn('absolute bottom-0 h-3 rounded-[2px]', card ? 'w-46 bg-[#FF4800]' : 'w-44 bg-[#FF4901]')} />}
            </button>
          )
        })}
      </div>
      <span aria-hidden className={cn('absolute inset-x-0 bottom-0 h-px', card ? 'bg-[#F1DECF]' : 'bg-[#EBE8E6]')} />
    </div>
  )

  const body = !loggedIn ? (
    <Empty title='Log in to see your credits' body='Your Privé Credits and transactions show up here once you log in.' login />
  ) : rows.length === 0 ? (
    <Empty {...EMPTY[tab]} />
  ) : (
    <ul className={cn('flex flex-col', !card && 'px-30 max-lg:px-16')}>
      {rows.map(r => <Row key={r.id} row={r} onOpen={() => setDetail(r)} />)}
    </ul>
  )

  const more = loggedIn && all.length > limit && (
    <Link href='/transactions' className='text-[calc(15*var(--u))] leading-20 font-semibold text-[#FF4800] hover:underline max-lg:text-[14px]'>
      View all
    </Link>
  )

  if (card) {
    return (
      <section className='flex min-w-0 flex-1 flex-col max-lg:w-full max-lg:self-stretch rounded-[calc(20*var(--u))] border border-[#EBE6E0] bg-white px-28 py-24 max-lg:rounded-[20px] max-lg:px-16 max-lg:py-20'>
        <div className='flex items-center justify-between'>
          <h2 className='text-[calc(26*var(--u))] leading-32 font-bold text-[#2C2D32] max-lg:text-[22px] max-lg:leading-30'>Transactions</h2>
          {more}
        </div>
        {tabs}
        {body}
        <CreditsDetailDialog row={detail} onClose={() => setDetail(null)} />
      </section>
    )
  }

  return (
    <section className='flex flex-col gap-16'>
      <div className='flex items-center justify-between'>
        <h2 className='text-[calc(28*var(--u))] leading-38 font-bold text-[#2C2D32] max-lg:text-[22px] max-lg:leading-30'>Transactions</h2>
        {more}
      </div>
      <div className='overflow-hidden rounded-[calc(20*var(--u))] border border-[#EBE8E6] bg-[#FEFDFC] max-lg:rounded-[20px]'>
        {tabs}
        {body}
      </div>
      <CreditsDetailDialog row={detail} onClose={() => setDetail(null)} />
    </section>
  )
}

/** Figma "Transaction 1": merchant + area | date + what it was | ± amount | View details — 80 tall. */
function Row({ row, onOpen }: { row: LedgerRow; onOpen: () => void }) {
  const earned = row.type === 'credit'
  // the wallet's status line ("Expires 12 Jan", "Partly used"…) when the ledger has one
  const status = lotStatusLine(row) || (row.status === 'HELD' ? 'Pending payment' : '')
  return (
    <li className='flex min-h-80 items-center gap-22 border-b border-[#F0E8E3] py-16 last:border-b-0 max-lg:flex-wrap max-lg:gap-x-12 max-lg:gap-y-6'>
      <div className='flex min-w-0 flex-1 flex-col gap-4 max-lg:basis-full'>
        <p className='truncate text-[calc(18*var(--u))] leading-24 font-bold text-[#302A28] max-lg:text-[16px]'>{ledgerTitle(row)}</p>
        {row.merchant_area && <p className='truncate text-[calc(15*var(--u))] leading-20 text-[#66615E] max-lg:text-[14px]'>{row.merchant_area}</p>}
      </div>
      <div className='flex w-220 shrink-0 flex-col gap-4 max-lg:w-auto max-lg:flex-1'>
        <p className='text-[calc(15*var(--u))] leading-20 text-[#524C49] max-lg:text-[13px]'>{formatActivityTime(row.created_at)}</p>
        <p className={cn('text-[calc(14*var(--u))] leading-20 max-lg:text-[13px]', status && row.lot_state ? LOT_STATE_STYLE[row.lot_state]?.text : 'text-[#66615E]')}>
          {status || ledgerKindLabel(row)}
        </p>
      </div>
      <p className={cn('w-112 shrink-0 text-right text-[calc(18*var(--u))] leading-24 font-bold whitespace-nowrap max-lg:w-auto max-lg:text-[16px]', earned ? 'text-[#267741]' : 'text-[#302A28]')}>
        {earned ? '+' : '-'} Rs. {formatPoints(row.amount)}
      </p>
      <button
        type='button'
        onClick={onOpen}
        className='flex h-40 w-122 shrink-0 items-center justify-center rounded-full border border-[#FF4800] text-[calc(15*var(--u))] leading-20 font-semibold text-[#FF4800] transition-colors hover:bg-[#FFF1EB] max-lg:h-34 max-lg:w-auto max-lg:px-14 max-lg:text-[13px]'
      >
        View details
      </button>
    </li>
  )
}

/** Figma "No credits yet": 72 wallet badge, 23/32 title, 15/21 line — 246 tall. */
function Empty({ title, body, login }: { title: string; body: string; login?: boolean }) {
  const { promptLogin } = useAuthPrompt()
  return (
    <div className='flex min-h-246 flex-col items-center justify-center gap-10 px-16 py-24 text-center'>
      <span className='flex size-72 items-center justify-center rounded-full bg-[#FFF1CF] max-lg:size-60'>
        <Wallet aria-hidden className='size-36 text-[#FF4800] max-lg:size-28' strokeWidth={2} />
      </span>
      <p className='text-[calc(23*var(--u))] leading-32 font-bold text-[#2C2D32] max-lg:text-[19px] max-lg:leading-26'>{title}</p>
      <p className='text-[calc(15*var(--u))] leading-21 text-[#717171] max-lg:text-[14px]'>{body}</p>
      {login && (
        <button type='button' onClick={promptLogin} className='mt-6 h-44 rounded-full bg-[#FF4800] px-28 text-[calc(15*var(--u))] font-semibold text-white hover:bg-brand-dark max-lg:text-[14px]'>
          Log in
        </button>
      )}
    </div>
  )
}
