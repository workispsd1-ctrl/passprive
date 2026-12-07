import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/** Account settings → Personal details: saves the full name only (users.full_name). */
export async function PATCH(request: Request) {
  const { fullName } = (await request.json().catch(() => ({}))) as { fullName?: string }
  const name = String(fullName ?? '').trim()
  if (!name) return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 })
  if (name.length > 120) return NextResponse.json({ error: 'That’s too long — please shorten it.' }, { status: 400 })

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Your session has expired. Please log in again.' }, { status: 401 })

  const { error } = await supabase
    .from('users')
    .update({ full_name: name, updated_at: new Date().toISOString() })
    .eq('id', user.id)
  if (error) {
    console.error('[settings/name]', error.message)
    return NextResponse.json({ error: 'Failed to save changes. Please try again.' }, { status: 500 })
  }
  return NextResponse.json({ ok: true })
}
