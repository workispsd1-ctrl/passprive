import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const API_BASE = (process.env.PAYMENTS_API_URL ?? 'https://nxxacdlmcc.execute-api.ap-south-1.amazonaws.com').replace(/\/+$/, '')

/**
 * Support chat relay — app parity: utils/supportChatApi.js. The browser can't
 * read the httpOnly auth cookie, so these calls go through here and carry the
 * signed-in user's token; guests pass the app's `guest_identifier` instead.
 *
 *   POST session              → /api/support-chat/session
 *   POST message              → /api/support-chat/message
 *   GET  conversation/:chatId → /api/support-chat/conversation/:chatId
 */
async function relay(req: NextRequest, path: string[], method: 'GET' | 'POST') {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  let target: string | null = null
  if (method === 'POST' && path.length === 1 && (path[0] === 'session' || path[0] === 'message')) {
    target = `/api/support-chat/${path[0]}`
  } else if (method === 'GET' && path.length === 2 && path[0] === 'conversation') {
    const guest = req.nextUrl.searchParams.get('guest_identifier')
    target = `/api/support-chat/conversation/${encodeURIComponent(path[1])}`
    if (!session && guest) target += `?guest_identifier=${encodeURIComponent(guest)}`
  }
  if (!target) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const headers: Record<string, string> = { Accept: 'application/json', 'Content-Type': 'application/json' }
  if (session) headers.Authorization = `Bearer ${session.access_token}`

  let body: string | undefined
  if (method === 'POST') {
    const payload = (await req.json().catch(() => ({}))) as Record<string, unknown>
    // a signed-in user is identified by the token, never by a guest id
    if (session) delete payload.guest_identifier
    body = JSON.stringify(payload)
  }

  let upstream: Response
  try {
    upstream = await fetch(`${API_BASE}${target}`, { method, headers, body, signal: AbortSignal.timeout(20000), cache: 'no-store' })
  } catch {
    return NextResponse.json({ error: 'Support chat is unavailable right now.' }, { status: 503 })
  }
  const data = await upstream.json().catch(() => null)
  return NextResponse.json(data ?? {}, { status: upstream.status })
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return relay(req, (await params).path, 'GET')
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return relay(req, (await params).path, 'POST')
}
