import type { Metadata } from 'next'
import { PriveCreditsView } from '../prive-credits/PriveCreditsView'

export const metadata: Metadata = {
  title: 'Privé Credits',
  description: 'Your Privé Credits balance, how to earn more, and every credit earned or used.',
}

/** The balance layout of the Privé Credits page, always (even at Rs 0) — the header coin, profile menu and stat card land here. */
export default function WalletPage() {
  return <PriveCreditsView slot='wallet' layout='wallet' />
}
