import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/services/user'
import { ShareFeedback } from './ShareFeedback'

export const metadata: Metadata = { title: 'Share feedback | PassPrivé', robots: { index: false } }

/** Figma "Flow - Share feedback" — Start → Ready to send → Sent. */
export default async function FeedbackPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/')
  return <ShareFeedback contactVia={user.email || user.phone || ''} />
}
