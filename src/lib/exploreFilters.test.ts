import { describe, expect, it } from 'vitest'
import { DEFAULT_FILTERS, PRICE_MAX, applyExploreFilters, filterCount, type ExploreItem } from './exploreFilters'

const item = (key: string, o: Partial<ExploreItem> & { kind: ExploreItem['kind'] }): ExploreItem =>
  ({ key, distanceKm: 1, price: null, rating: 0, deal: false, beachside: false, localPrice: false, ...o }) as ExploreItem

const items = [
  item('a', { kind: 'dining', distanceKm: 2, price: 1200, rating: 4.6, deal: true }),
  item('b', { kind: 'dining', distanceKm: 0.5, price: 2000, rating: 4.9 }),
  item('c', { kind: 'activity', distanceKm: 1, price: 800, beachside: true, localPrice: true }),
  item('d', { kind: 'sightseeing', distanceKm: null, price: null }),
]
const keys = (list: ExploreItem[]) => list.map(i => i.key)

describe('applyExploreFilters', () => {
  it('lists everything nearest first, unknown distance last', () => {
    expect(keys(applyExploreFilters(items, 'all', DEFAULT_FILTERS))).toEqual(['b', 'c', 'a', 'd'])
  })
  it('applies the chips', () => {
    expect(keys(applyExploreFilters(items, 'deals', DEFAULT_FILTERS))).toEqual(['a'])
    expect(keys(applyExploreFilters(items, 'dining', DEFAULT_FILTERS))).toEqual(['b', 'a'])
    expect(keys(applyExploreFilters(items, 'beachside', DEFAULT_FILTERS))).toEqual(['c'])
    expect(keys(applyExploreFilters(items, 'activity', DEFAULT_FILTERS))).toEqual(['c'])
  })
  it('filters by price range, type, local price and deals', () => {
    expect(keys(applyExploreFilters(items, 'all', { ...DEFAULT_FILTERS, price: [1000, PRICE_MAX] }))).toEqual(['b', 'a'])
    expect(keys(applyExploreFilters(items, 'all', { ...DEFAULT_FILTERS, price: [0, 1500] }))).toEqual(['c', 'a'])
    expect(keys(applyExploreFilters(items, 'all', { ...DEFAULT_FILTERS, kinds: ['sightseeing', 'activity'] }))).toEqual(['c', 'd'])
    expect(keys(applyExploreFilters(items, 'all', { ...DEFAULT_FILTERS, localPriceOnly: true }))).toEqual(['c'])
    expect(keys(applyExploreFilters(items, 'all', { ...DEFAULT_FILTERS, dealsOnly: true }))).toEqual(['a'])
  })
  it('sorts by price and rating', () => {
    expect(keys(applyExploreFilters(items, 'all', { ...DEFAULT_FILTERS, sort: 'price' }))).toEqual(['c', 'a', 'b', 'd'])
    expect(keys(applyExploreFilters(items, 'dining', { ...DEFAULT_FILTERS, sort: 'rating' }))).toEqual(['b', 'a'])
  })
  it('counts the filters that are set', () => {
    expect(filterCount(DEFAULT_FILTERS)).toBe(0)
    expect(filterCount({ ...DEFAULT_FILTERS, sort: 'price', dealsOnly: true })).toBe(2)
  })
})
