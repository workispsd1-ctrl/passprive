'use client'

import { cn } from '@/lib/utils'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { LOT_STATE_STYLE, formatMuDate, formatMuDateTime, formatPoints, ledgerKindLabel, ledgerTitle, type LedgerRow } from '@/lib/pointsLedger'

function Detail({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null
  return (
    <div className='flex items-start justify-between gap-4 border-b border-[#F0E8E3] py-3 text-[14px] leading-5 last:border-0'>
      <span className='text-[#66615E]'>{label}</span>
      <span className='text-right font-semibold text-[#302A28]'>{value}</span>
    </div>
  )
}

/**
 * A credit / spend breakdown — moved from the old wallet page (app parity:
 * screens/PointsTransactionScreen.jsx): where it was earned or used, bill,
 * expiry, what's left, and which credits went where.
 */
export function CreditsDetailDialog({ row, onClose }: { row: LedgerRow | null; onClose: () => void }) {
  const isCredit = row?.type === 'credit'
  const state = isCredit && row?.lot_state ? LOT_STATE_STYLE[row.lot_state] : null
  const lots = row?.lots ?? []
  const bill = Number(row?.bill_amount)
  return (
    <Dialog open={!!row} onOpenChange={open => !open && onClose()}>
      {/* the dialog sits outside the page's design unit — plain 4px spacing */}
      <DialogContent className='max-h-[85dvh] gap-0 overflow-y-auto rounded-[20px] bg-white p-6 font-(family-name:--font-dm-sans) [--spacing:0.25rem] sm:max-w-md'>
        {row && (
          <>
            <div className='flex flex-col items-center text-center'>
              <DialogDescription className='text-[14px] font-medium text-[#66615E]'>{ledgerKindLabel(row)}</DialogDescription>
              <DialogTitle className={cn('mt-1 text-[36px] leading-tight font-black tabular-nums', isCredit ? 'text-[#267741]' : 'text-[#302A28]')}>
                {isCredit ? '+' : '-'} {formatPoints(row.amount)}
              </DialogTitle>
              <p className='text-[14px] text-[#66615E]'>Privé Credits</p>
              {state ? (
                <span className={cn('mt-2 rounded-full px-3 py-1 text-xs font-bold', state.chip)}>{state.label}</span>
              ) : row.status === 'HELD' ? (
                <span className={cn('mt-2 rounded-full px-3 py-1 text-xs font-bold', LOT_STATE_STYLE.partly_used.chip)}>Pending</span>
              ) : null}
            </div>
            <div className='mt-5 rounded-2xl border border-[#EBE6E0] px-4'>
              <Detail label={isCredit ? 'Earned at' : row.type === 'expiry' ? 'Type' : 'Used at'} value={ledgerTitle(row)} />
              <Detail label='Area' value={row.merchant_area} />
              <Detail label='Bill amount' value={Number.isFinite(bill) && bill > 0 ? `Rs ${bill.toLocaleString('en-US')}` : ''} />
              <Detail label={isCredit ? 'Credited on' : row.type === 'expiry' ? 'Expired on' : 'Date'} value={formatMuDateTime(row.created_at)} />
              {isCredit && (
                <>
                  <Detail label={row.lot_state === 'expired' ? 'Expired on' : 'Expires on'} value={formatMuDate(row.expires_at, true)} />
                  <Detail label='Remaining' value={row.lot_state === 'expired' ? '0' : formatPoints(row.remaining)} />
                </>
              )}
              {row.type === 'expiry' && <Detail label='Earned on' value={formatMuDate(row.earned_at, true)} />}
              <Detail label='Reference' value={String(row.id ?? '').slice(0, 8).toUpperCase()} />
            </div>
            {lots.length > 0 && (
              <>
                <p className='mt-5 text-[14px] font-bold text-[#302A28]'>
                  {isCredit ? 'Where these credits went' : 'Credits used (soonest to expire first)'}
                </p>
                <div className='mt-2 rounded-2xl border border-[#EBE6E0] px-4'>
                  {lots.map((lot, i) => (
                    <div key={`${i}-${lot.at ?? lot.earned_at}`} className='flex items-center justify-between gap-3 border-b border-[#F0E8E3] py-3 last:border-0'>
                      <div className='min-w-0'>
                        <p className='truncate text-[14px] font-semibold text-[#302A28]'>
                          {isCredit
                            ? lot.type === 'expiry' ? 'Expired' : lot.merchant_name || 'Used on a bill'
                            : `Earned ${formatMuDate(lot.earned_at, true)}`}
                        </p>
                        <p className='text-[12px] text-[#66615E]'>
                          {isCredit ? formatMuDateTime(lot.at) : `Would have expired ${formatMuDate(lot.expires_at, true)}`}
                        </p>
                      </div>
                      <span className='shrink-0 text-[14px] font-bold text-[#524C49]'>{formatPoints(lot.amount)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
