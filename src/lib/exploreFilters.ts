import type { PlaceKind } from '@/lib/exploreAreas'
import type { FeaturedRestaurant } from '@/lib/types/dining'
import type { TouristPlace } from '@/lib/types/touristPlaces'

/** One result on an Explore by Area page — a restaurant or a tourist place. */
export type ExploreItem =
  | (ExploreCommon & { kind: 'dining'; restaurant: FeaturedRestaurant })
  | (ExploreCommon & { kind: PlaceKind; place: TouristPlace & { _distanceKm: number | null } })

type ExploreCommon = {
  key: string
  /** km from the area's centre */
  distanceKm: number | null
  /** MUR — cost for two, or the place's (local) adult price; null when unknown */
  price: number | null
  rating: number
  /** has a live offer */
  deal: boolean
  beachside: boolean
  /** a local (resident) price is published */
  localPrice: boolean
}

export type ExploreKind = ExploreItem['kind']
/** the quick chips over the results */
export type ExploreChip = 'all' | 'deals' | 'dining' | 'beachside' | 'activity'
export type ExploreSort = 'nearest' | 'price' | 'rating'

export const SORTS: { key: ExploreSort; label: string }[] = [
  { key: 'nearest', label: 'Nearest first' },
  { key: 'price', label: 'Price low to high' },
  { key: 'rating', label: 'Ratings high to low' },
]

export const PRICE_MIN = 0
export const PRICE_MAX = 10000

export type ExploreFilters = {
  localPriceOnly: boolean
  sort: ExploreSort
  /** MUR; [PRICE_MIN, PRICE_MAX] = any price */
  price: [number, number]
  /** empty = every type */
  kinds: ExploreKind[]
  dealsOnly: boolean
}

export const DEFAULT_FILTERS: ExploreFilters = { localPriceOnly: false, sort: 'nearest', price: [PRICE_MIN, PRICE_MAX], kinds: [], dealsOnly: false }

export const filterCount = (f: ExploreFilters) =>
  [f.localPriceOnly, f.sort !== 'nearest', f.price[0] > PRICE_MIN || f.price[1] < PRICE_MAX, f.kinds.length > 0, f.dealsOnly].filter(Boolean).length

function matchesChip(item: ExploreItem, chip: ExploreChip) {
  switch (chip) {
    case 'deals': return item.deal
    case 'dining': return item.kind === 'dining'
    case 'beachside': return item.beachside
    case 'activity': return item.kind === 'activity'
    default: return true
  }
}

/** chip + Filter & sort → the list to show */
export function applyExploreFilters(items: ExploreItem[], chip: ExploreChip, f: ExploreFilters): ExploreItem[] {
  const priced = f.price[0] > PRICE_MIN || f.price[1] < PRICE_MAX
  const out = items.filter(item =>
    matchesChip(item, chip) &&
    (!f.localPriceOnly || item.localPrice) &&
    (!f.dealsOnly || item.deal) &&
    (!f.kinds.length || f.kinds.includes(item.kind)) &&
    // a set range drops anything without a price; the top of the slider means "and above"
    (!priced || (item.price != null && item.price >= f.price[0] && (f.price[1] >= PRICE_MAX || item.price <= f.price[1]))),
  )
  const far = (d: number | null) => d ?? Number.POSITIVE_INFINITY
  if (f.sort === 'price') return out.sort((a, b) => (a.price ?? Number.POSITIVE_INFINITY) - (b.price ?? Number.POSITIVE_INFINITY))
  if (f.sort === 'rating') return out.sort((a, b) => b.rating - a.rating)
  return out.sort((a, b) => far(a.distanceKm) - far(b.distanceKm))
}
