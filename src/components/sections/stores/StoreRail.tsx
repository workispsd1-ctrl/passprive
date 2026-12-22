'use client'

import { cardOfferText } from '@/lib/deals'
import { useUserPlan } from '@/lib/context/PlanContext'
import { getCardBadge } from '@/lib/cashback'
import { HScroll } from '@/components/sections/home/HScroll'
import { MerchantCard } from '@/components/sections/home/MerchantCard'
import type { StoreRow } from '@/lib/types/stores'

/** Store / salon rail with the viewer's cashback badge (needs PlanProvider). */
export function StoreRail({ stores, hrefBase }: { stores: StoreRow[]; hrefBase: '/stores' | '/wellness' }) {
  const plan = useUserPlan()
  if (!stores.length) return null
  return (
    <HScroll maxWidthClassName='w-full max-w-none' className='py-2 md:py-3'>
      {stores.map(s => (
        <MerchantCard
          key={s.id}
          href={`${hrefBase}/${s.slug ?? s.id}`}
          saveId={s.id}
          saveType='STORE'
          image={s.cover_image ?? s.logo_url}
          name={s.name}
          meta={s.location_name ?? s.city ?? undefined}
          tagline={[s.category, s.subcategory].filter(Boolean).join(', ') || undefined}
          offerLabel={cardOfferText(s.store_offers)}
          cardBadge={getCardBadge(s, plan)}
        />
      ))}
    </HScroll>
  )
}
