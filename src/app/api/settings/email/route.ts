import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { describeEmailError, isEmail } from '@/lib/accountPrefs'

/**
 * Account settings → Change email: asks Supabase Auth to move the account to
 * a new address. Supabase emails a 6-digit code to it (the "Change email
 * address" template's {{ .Token }}); the current address keeps working until
 * the code is verified at /api/settings/email/verify. Also used for "Resend code".
 */
export async function POST(request: Request) {
  const { email } = (await request.json().catch(() => ({}))) as { email?: string }
  const next = String(email ?? '').trim().toLowerCase()
  if (!isEmail(next)) return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Your session has expired. Please log in again.' }, { status: 401 })
  if (user.email?.toLowerCase() === next) {
    return NextResponse.json({ error: 'That’s already your email address.' }, { status: 400 })
  }

  const { error } = await supabase.auth.updateUser({ email: next })
  if (error) {
    console.error('[settings/email]', error.message)
    return NextResponse.json({ error: describeEmailError(error.message) }, { status: error.status === 429 ? 429 : 400 })
  }
  return NextResponse.json({ ok: true })
}
