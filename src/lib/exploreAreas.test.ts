import { describe, expect, it } from 'vitest'
import { areaBySlug, isBeachside, isInArea, normalizePlace, placeKind } from './exploreAreas'

const grandBaie = areaBySlug('grand-baie')!
const flic = areaBySlug('flic-en-flac')!

describe('normalizePlace', () => {
  it('drops accents, case and punctuation', () => {
    expect(normalizePlace('Péreybère')).toBe('pereybere')
    expect(normalizePlace('Flic-en-Flac')).toBe('flic en flac')
  })
})

describe('isInArea', () => {
  it('matches the place name in the address', () => {
    expect(isInArea(flic, { texts: ['Coastal Rd, Flic en Flac', null] })).toBe(true)
    expect(isInArea(grandBaie, { texts: ['Sunset Boulevard', 'Grand Baie'] })).toBe(true)
  })
  it('does not match a name inside another word', () => {
    expect(isInArea(areaBySlug('le-morne')!, { texts: ['Le Mornesque Road'] })).toBe(false)
  })
  it('falls back to the distance from the centre', () => {
    expect(isInArea(grandBaie, { lat: -20.02, lng: 57.585, texts: ['WG56+R24'] })).toBe(true)
    expect(isInArea(grandBaie, { lat: -20.16, lng: 57.5, texts: ['Port Louis'] })).toBe(false)
    expect(isInArea(grandBaie, { lat: null, lng: null, texts: [] })).toBe(false)
  })
})

describe('tourist tags', () => {
  it('splits activities from sightseeing', () => {
    expect(placeKind(['thrills & advantures'])).toBe('activity')
    expect(placeKind(['golf and leisure', 'local finders'])).toBe('activity')
    expect(placeKind(['natural wonder', 'mauritius stories'])).toBe('sightseeing')
    expect(placeKind(null)).toBe('sightseeing')
  })
  it('finds beachside places', () => {
    expect(isBeachside(['beach finder'])).toBe(true)
    expect(isBeachside(['ocean & islands'])).toBe(true)
    expect(isBeachside(['museum finder'])).toBe(false)
  })
})
