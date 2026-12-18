import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { areaBySlug } from '@/lib/exploreAreas'
import { getExploreAreaItems } from '@/lib/services/exploreArea'
import { ExploreResults } from './ExploreResults'

type Props = { params: Promise<{ area: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const area = areaBySlug((await params).area)
  return area
    ? { title: `Explore ${area.name} | PassPrivé`, alternates: { canonical: `/explore/${area.slug}` } }
    : {}
}

/** Figma "Dining — Desktop 1920": what's in one location, with filters and the island map. */
export default async function ExploreAreaPage({ params }: Props) {
  const area = areaBySlug((await params).area)
  if (!area) notFound()
  const items = await getExploreAreaItems(area)
  return <ExploreResults area={area} items={items} />
}
