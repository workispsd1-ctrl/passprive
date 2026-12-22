import type { Metadata } from 'next'
import { PriveCreditsView } from './PriveCreditsView'

export const metadata: Metadata = {
  title: 'Privé Credits',
  description: 'Earn cashback as Privé Credits every time you pay your bill with PassPrivé, and redeem it on your next payment.',
}

export default function PriveCreditsPage() {
  return <PriveCreditsView slot='prive-credits' />
}
