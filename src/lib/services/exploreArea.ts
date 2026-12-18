import { createPublicClient } from '@/lib/supabase/public'
import { cachedCatalog, unwrap } from '@/lib/catalogCache'
import { distanceFromArea, isBeachside, isInArea, normalizePlace, placeKind, type ExploreArea } from '@/lib/exploreAreas'
import type { ExploreItem } from '@/lib/exploreFilters'
import { getTouristPricing } from '@/lib/touristCatalog'
import type { FeaturedRestaurant } from '@/lib/types/dining'
import type { TouristPlace } from '@/lib/types/touristPlaces'

const PLACE_FIELDS =
  'id, place_name, phone, area, city, full_address, location_name, slug, cover_image, picture_id, latitude, longitude, description, is_active, price, rating, reviews_count, is_advertised, ad_priority, ad_badge_text, tags, price_child, price_local_adult, price_local_child'

// nearest restaurants to the area's centre; the area test below trims them
const nearbyRestaurants = cachedCatalog('explore-area-restaurants', async (lat: number, lng: number): Promise<FeaturedRestaurant[]> => {
  const res = await createPublicClient().rpc('restaurant_feed', {
    in_lat: lat,
    in_lng: lng,
    in_limit: 300,
    in_offset: 0,
    in_sort: 'distance',
  })
  return (unwrap(res) ?? []) as FeaturedRestaurant[]
}, [])

const allPlaces = cachedCatalog('explore-area-places', async (): Promise<TouristPlace[]> => {
  const res = await createPublicClient().from('tourist_places').select(PLACE_FIELDS).eq('is_active', true)
  return (unwrap(res) ?? []) as unknown as TouristPlace[]
}, [])

const num = (v: unknown) => (v == null || v === '' ? null : Number.isFinite(Number(v)) ? Number(v) : null)

/** Restaurants and tourist places in one Explore area, nearest first. */
export async function getExploreAreaItems(area: ExploreArea): Promise<ExploreItem[]> {
  const [restaurants, places] = await Promise.all([nearbyRestaurants(area.lat, area.lng), allPlaces()])

  const dining: ExploreItem[] = restaurants
    .filter(r => isInArea(area, { lat: r.latitude, lng: r.longitude, texts: [r.area, r.city] }))
    .map(r => ({
      kind: 'dining' as const,
      key: `r-${r.id}`,
      restaurant: r,
      distanceKm: distanceFromArea(area, { lat: r.latitude, lng: r.longitude }),
      price: num(r.cost_for_two),
      rating: Number(r.rating) || 0,
      deal: !!r.has_offer,
      beachside: r.mood.some(m => normalizePlace(m).includes('beach')),
      localPrice: false,
    }))

  const sights: ExploreItem[] = places
    .filter(p => isInArea(area, { lat: p.latitude, lng: p.longitude, texts: [p.area, p.city, p.location_name, p.full_address] }))
    .map(p => {
      const distanceKm = distanceFromArea(area, { lat: p.latitude, lng: p.longitude })
      const { price } = getTouristPricing(p)
      return {
        kind: placeKind(p.tags),
        key: `p-${p.id}`,
        place: { ...p, _distanceKm: distanceKm },
        distanceKm,
        price: price || null,
        rating: Number(p.rating) || 0,
        deal: false,
        beachside: isBeachside(p.tags),
        localPrice: num(p.price_local_adult) != null,
      }
    })

  return [...dining, ...sights].sort((a, b) => (a.distanceKm ?? 99) - (b.distanceKm ?? 99))
}
