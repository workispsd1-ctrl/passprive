import type { Metadata } from 'next'
import { ExploreLanding } from './ExploreLanding'

export const metadata: Metadata = {
  title: 'Explore by area | PassPrivé',
  description: 'Pick a location in Mauritius and see the dining, activities and sights around it.',
  alternates: { canonical: '/explore' },
}

/** Figma "Explore by location — Desktop 1920". */
export default function ExplorePage() {
  return <ExploreLanding />
}
