import type { Metadata } from 'next'
import { AppearanceClient } from './AppearanceClient'

export const metadata: Metadata = {
  title: 'Appearance | PassPrivé',
  robots: { index: false },
}

/** Account settings → Appearance — Figma "Flow - Appearance" (Light / Dark / Use device settings). */
export default function AppearancePage() {
  return <AppearanceClient />
}
