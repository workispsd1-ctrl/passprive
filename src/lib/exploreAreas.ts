import { haversineKm } from '@/lib/utils'

/**
 * Explore by Area — Figma "Flow- Explore by Area": nine Mauritius locations in
 * three regions. A place belongs to a location when its address names it, or
 * when it sits within RADIUS_KM of the location's centre (addresses are often
 * a street or a plus code, so the coordinates do most of the work).
 */
export type ExploreRegion = 'North' | 'West' | 'East'
export type ExploreArea = { slug: string; name: string; region: ExploreRegion; lat: number; lng: number; aliases?: string[] }

export const RADIUS_KM = 4

export const EXPLORE_AREAS: ExploreArea[] = [
  { slug: 'grand-baie', name: 'Grand Baie', region: 'North', lat: -20.013, lng: 57.58, aliases: ['grand bay'] },
  { slug: 'trou-aux-biches', name: 'Trou aux Biches', region: 'North', lat: -20.035, lng: 57.545 },
  { slug: 'pereybere', name: 'Pereybere', region: 'North', lat: -19.995, lng: 57.592 },
  { slug: 'flic-en-flac', name: 'Flic en Flac', region: 'West', lat: -20.275, lng: 57.37 },
  { slug: 'le-morne', name: 'Le Morne', region: 'West', lat: -20.456, lng: 57.312 },
  { slug: 'chamarel', name: 'Chamarel', region: 'West', lat: -20.426, lng: 57.386 },
  { slug: 'belle-mare', name: 'Belle Mare', region: 'East', lat: -20.19, lng: 57.77 },
  { slug: 'blue-bay', name: 'Blue Bay', region: 'East', lat: -20.443, lng: 57.714 },
  { slug: 'bel-ombre', name: 'Bel Ombre', region: 'East', lat: -20.5, lng: 57.405 },
]

export const EXPLORE_REGIONS: ExploreRegion[] = ['North', 'West', 'East']
export const DEFAULT_AREA = EXPLORE_AREAS[0]

export const areaBySlug = (slug: string) => EXPLORE_AREAS.find(a => a.slug === slug) ?? null

/** lower case, no accents or punctuation: "Péreybère" → "pereybere", "Flic-en-Flac" → "flic en flac" */
export const normalizePlace = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

export type Locatable = { lat?: number | string | null; lng?: number | string | null; texts: (string | null | undefined)[] }

/** km from the area's centre, or null without coordinates */
export function distanceFromArea(area: ExploreArea, p: Pick<Locatable, 'lat' | 'lng'>): number | null {
  if (p.lat == null || p.lng == null || p.lat === '' || p.lng === '') return null
  const lat = Number(p.lat)
  const lng = Number(p.lng)
  return Number.isFinite(lat) && Number.isFinite(lng) ? haversineKm(area.lat, area.lng, lat, lng) : null
}

export function isInArea(area: ExploreArea, p: Locatable): boolean {
  const names = [area.name, ...(area.aliases ?? [])].map(normalizePlace)
  const text = ` ${p.texts.filter(Boolean).map(t => normalizePlace(String(t))).join(' ')} `
  if (names.some(n => text.includes(` ${n} `))) return true
  const km = distanceFromArea(area, p)
  return km != null && km <= RADIUS_KM
}

/*
 * Tourist places carry mood tags (tourist_places.tags). Beach / sea tags make
 * a place "Beachside"; adventure, sea, golf and wildlife are "Activities";
 * the rest (nature, history, museums, markets, food) is "Sightseeing".
 */
const BEACH_TAGS = ['beach', 'ocean', 'island']
const ACTIVITY_TAGS = ['thrill', 'advent', 'ocean', 'golf', 'leisure', 'wild', '18']

export type PlaceKind = 'activity' | 'sightseeing'

export function placeKind(tags: string[] | null | undefined): PlaceKind {
  const t = (tags ?? []).map(normalizePlace)
  return t.some(tag => ACTIVITY_TAGS.some(k => tag.includes(k))) ? 'activity' : 'sightseeing'
}

export const isBeachside = (tags: string[] | null | undefined) =>
  (tags ?? []).map(normalizePlace).some(tag => BEACH_TAGS.some(k => tag.includes(k)))
