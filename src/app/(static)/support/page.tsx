import type { Metadata } from 'next'
import { getCurrentUser } from '@/lib/services/user'
import { getActiveBookings } from '@/lib/services/profileSummary'
import { SupportChat } from './SupportChat'

export const metadata: Metadata = {
  title: 'Chat with us | PassPrivé',
  description: 'Chat with PassPrivé support about your bookings, payments and account.',
}

/** App parity: screens/SupportChatScreen.jsx — "Chat with us"; Figma "Flow - Chat with us". */
export default async function SupportPage() {
  const user = await getCurrentUser()
  const fullName = user?.name?.trim() || ''
  // the soonest upcoming booking, for the "Your upcoming booking" card
  const bookings = user ? await getActiveBookings(user.id).catch(() => []) : []
  return (
    <SupportChat
      user={user ? { fullName, firstName: (fullName || user.email || 'You').split(' ')[0], email: user.email ?? '', phone: user.phone ?? '' } : null}
      booking={bookings[0] ?? null}
    />
  )
}
