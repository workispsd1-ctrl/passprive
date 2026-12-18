import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { FEEDBACK_MAX, FEEDBACK_TOPICS, formatFeedbackMessage } from '@/lib/feedback'

/**
 * "Share feedback" (Figma "Flow - Share feedback"): topic, optional 1–5
 * rating, message and reply consent. The `feedback` table only has a message
 * column, so the extra fields are written into it as labelled lines.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { topic?: string; rating?: number | null; message?: string; contact?: boolean }
  const text = String(body.message ?? '').trim()
  const topic = FEEDBACK_TOPICS.find(t => t === body.topic)
  const rating = body.rating == null ? null : Number(body.rating)
  if (!topic) return NextResponse.json({ error: 'Choose what your feedback is about.' }, { status: 400 })
  if (rating != null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
    return NextResponse.json({ error: 'Choose a rating from 1 to 5.' }, { status: 400 })
  }
  if (!text) return NextResponse.json({ error: 'Write your feedback.' }, { status: 400 })
  if (text.length > FEEDBACK_MAX) return NextResponse.json({ error: `Keep it under ${FEEDBACK_MAX.toLocaleString('en-US')} characters.` }, { status: 400 })

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please log in to continue.' }, { status: 401 })

  const { error } = await supabase.from('feedback').insert({
    user_id: user.id,
    user_email: user.email ?? null,
    user_name: user.user_metadata?.full_name ?? null,
    message: formatFeedbackMessage({ topic, rating, message: text, contact: !!body.contact, contactVia: user.email || user.phone || null }),
  })
  if (error) return NextResponse.json({ error: 'Could not send your feedback. Please try again.' }, { status: 500 })
  return NextResponse.json({ ok: true })
}
