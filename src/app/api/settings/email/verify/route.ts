import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { describeEmailError, isEmail } from '@/lib/accountPrefs'

/**
 * Account settings → Verify email: checks the 6-digit code sent to the new
 * address. When the project asks both addresses to confirm ("secure email
 * change"), the address only switches once the current one confirms too —
 * `pending` tells the page so.
 */
export async function POST(request: Request) {
  const { email, code } = (await request.json().catch(() => ({}))) as { email?: string; code?: string }
  const next = String(email ?? '').trim().toLowerCase()
  const token = String(code ?? '').trim()
  if (!isEmail(next)) return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
  if (!/^\d{6}$/.test(token)) return NextResponse.json({ error: 'Enter the 6-digit code.' }, { status: 400 })

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Your session has expired. Please log in again.' }, { status: 401 })

  const { data, error } = await supabase.auth.verifyOtp({ email: next, token, type: 'email_change' })
  if (error) {
    console.error('[settings/email/verify]', error.message)
    return NextResponse.json({ error: describeEmailError(error.message) }, { status: 400 })
  }

  const updated = data.user?.email?.toLowerCase() === next
  if (updated) {
    // keep the profile row in step with the login address
    const { error: rowError } = await supabase.from('users').update({ email: next, updated_at: new Date().toISOString() }).eq('id', user.id)
    if (rowError) console.error('[settings/email/verify] users row:', rowError.message)
  }
  return NextResponse.json({ ok: true, pending: !updated })
}
