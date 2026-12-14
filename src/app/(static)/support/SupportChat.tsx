'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, CircleCheck, Loader2, MessageSquareText, SendHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PROFILE_UNIT } from '@/components/sections/profile/units'
import { BookingCard } from '@/components/sections/profile/ProfileActiveBookings'
import type { ProfileBooking } from '@/lib/services/profileSummary'

/**
 * Live support chat — app parity: screens/SupportChatScreen.jsx +
 * utils/supportChatApi.js. "Lona" (AI) answers first; a confirmed handoff
 * moves the chat to a live agent. The app listens to `chat_messages` over
 * Supabase realtime; the browser has no readable session for that, so while an
 * agent has the chat it re-reads the conversation every few seconds instead.
 */

const STATUS = { OPEN: 'OPEN', HANDOFF_REQUESTED: 'HANDOFF_REQUESTED', HANDED_OFF: 'HANDED_OFF', RESOLVED: 'RESOLVED', CLOSED: 'CLOSED' } as const
const GUEST_ID_KEY = 'support_chat_guest_identifier'
const AGENT_POLL_MS = 4000

type Msg = { id: string; role: string; message: string; created_at: string; pending?: boolean; failed?: boolean }
type ChatResponse = { chat_id?: string; status?: string; ai_enabled?: boolean; ai_disabled?: boolean; handoff_requested?: boolean; response?: string; messages?: unknown[]; conversation?: { status?: string } }

const aiEnabledFor = (status: string) => status === STATUS.OPEN || status === STATUS.HANDOFF_REQUESTED

class ChatError extends Error {
  constructor(message: string, readonly status: number) { super(message) }
}

async function call(path: string, init?: RequestInit): Promise<ChatResponse> {
  const res = await fetch(`/api/support-chat/${path}`, { ...init, headers: { 'Content-Type': 'application/json' }, cache: 'no-store' })
  const data = (await res.json().catch(() => null)) as (ChatResponse & { error?: string; message?: string }) | null
  if (!res.ok) throw new ChatError(data?.error || data?.message || `Request failed (${res.status})`, res.status)
  return data ?? {}
}

function guestIdentifier(signedIn: boolean) {
  if (signedIn) return ''
  try {
    const existing = localStorage.getItem(GUEST_ID_KEY)?.trim()
    if (existing) return existing
    const next = `guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
    localStorage.setItem(GUEST_ID_KEY, next)
    return next
  } catch {
    return `guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
  }
}

function normalize(list: unknown[] = []): Msg[] {
  const seen = new Set<string>()
  return list
    .map((raw, i) => {
      const item = (raw ?? {}) as Record<string, unknown>
      return {
        id: String(item.id || `m_${i}_${item.created_at || ''}`),
        role: String(item.role || 'assistant'),
        message: String(item.message || '').trim(),
        created_at: String(item.created_at || new Date().toISOString()),
      }
    })
    .filter(m => m.message && !seen.has(m.id) && seen.add(m.id))
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
}

const sameMessage = (a: Msg, b: Msg) =>
  a.role === b.role && a.message.trim() === b.message.trim() &&
  Math.abs(new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) <= 15000

/** server transcript + any local messages it hasn't echoed yet */
function merge(server: Msg[], local: Msg[]) {
  const extra = local.filter(l => (l.pending || l.failed) && !server.some(s => sameMessage(s, l) || (l.role === 'user' && s.role === 'user' && s.message.trim() === l.message.trim())))
  return [...server, ...extra].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
}

function assistantReply(resp: ChatResponse, confirmHandoff: boolean) {
  const handedOff = resp.status === STATUS.HANDED_OFF || resp.status === STATUS.RESOLVED || resp.status === STATUS.CLOSED || !!resp.ai_disabled
  if (confirmHandoff || handedOff) return 'Connecting you to a live agent now.'
  if (resp.handoff_requested) return 'Could you please confirm: do you want to connect with an agent?'
  return String(resp.response || '').trim()
}

const dayKey = (iso: string) => { const d = new Date(iso); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}` }
function dayLabel(iso: string) {
  const d = new Date(iso)
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1)
  if (dayKey(iso) === dayKey(new Date().toISOString())) return 'Today'
  if (dayKey(iso) === dayKey(yesterday.toISOString())) return 'Yesterday'
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
const time12 = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })


/*
 * Figma "Flow - Chat with us · 01–05 Desktop 1920" (css.txt): nav 80 tall at
 * 32 with a rule at 128; a 480 left column (welcome, upcoming booking, help
 * topics) and a 1048 conversation column at 700. Lengths are design px
 * through `--u` (exact at 1920, proportional on other desktops), phones in px.
 *
 *   01 Help topics   — nothing said yet
 *   02 Booking help  — "My booking" asks which booking before connecting
 *   03 Connecting    — handed to the team, no specialist reply yet
 *   04 Live support  — specialist replies; "That's all, thank you"
 *   05 Resolved      — the team resolved / closed the chat
 */
const INK = 'text-[#1D1B20]'
const MUTED = 'text-[#605D64]'
const T_12 = cn('text-[calc(12*var(--u))] leading-18 max-lg:text-[12px]', MUTED)
const T_14 = cn('text-[calc(14*var(--u))] leading-20 max-lg:text-[13px] max-lg:leading-18', MUTED)
const T_16 = 'text-[calc(16*var(--u))] leading-24 max-lg:text-[15px] max-lg:leading-22'
const T_H2 = cn('text-[calc(28*var(--u))] leading-36 font-bold max-lg:text-[22px] max-lg:leading-30', INK)
const T_H3 = cn('text-[calc(24*var(--u))] leading-32 font-bold max-lg:text-[20px] max-lg:leading-28', INK)
const BTN = 'inline-flex h-54 w-360 shrink-0 items-center justify-center rounded-[calc(27*var(--u))] text-[calc(16*var(--u))] leading-21 font-semibold tracking-[-0.02em] transition-colors disabled:opacity-60 max-lg:h-48 max-lg:w-full max-lg:rounded-[24px] max-lg:text-[15px]'
const BTN_PRIMARY = cn(BTN, 'bg-[#FF4800] text-white hover:bg-[#E64100]')
const BTN_OUTLINE = cn(BTN, 'border border-[#FF4800] bg-white text-[#FF4800] hover:bg-[#FFF4EF]')

const TOPICS = [
  { label: 'My booking', message: 'I need help with my booking.' },
  { label: 'Payments & rewards', message: 'I need help with payments & rewards.' },
  { label: 'Membership & account', message: 'I need help with my membership & account.' },
  { label: 'Something else', message: 'I have another question.' },
] as const

const bookingWhen = (b: ProfileBooking) => [b.date, b.time].filter(Boolean).join(' · ')
const bookingParty = (b: ProfileBooking) => [b.guests ? `${b.guests} Guest${b.guests === 1 ? '' : 's'}` : '', titleCase(b.status)].filter(Boolean).join(' · ')
const titleCase = (v: string) => v.toLowerCase().replace(/[_-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
const bookingMessage = (b: ProfileBooking) =>
  `I need help with my booking at ${b.name} on ${b.date}${b.time ? ` at ${b.time}` : ''}${b.guests ? ` for ${b.guests} guest${b.guests === 1 ? '' : 's'}` : ''} (${titleCase(b.status)}).`

/** the team's replies — anything not from the user or the AI assistant */
const isSpecialist = (m: Msg) => m.role !== 'user' && m.role !== 'assistant' && m.role !== 'system'

type User = { firstName: string; fullName: string; email: string; phone: string }

export function SupportChat({ user, booking }: { user: User | null; booking: ProfileBooking | null }) {
  const router = useRouter()
  const [initializing, setInitializing] = useState(true)
  const [chatId, setChatId] = useState('')
  const [guestId, setGuestId] = useState('')
  const [status, setStatus] = useState<string>(STATUS.OPEN)
  const [handoffRequested, setHandoffRequested] = useState(false)
  const [aiDisabled, setAiDisabled] = useState(false)
  const [messages, setMessages] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [errorText, setErrorText] = useState('')
  // 02 — "My booking" asks about the upcoming booking before connecting
  const [askingBooking, setAskingBooking] = useState(false)
  // the booking this chat is about (banner + handoff summary)
  const [contextBooking, setContextBooking] = useState<ProfileBooking | null>(null)
  // 03 — "Back to conversation" while waiting for a specialist
  const [showTranscript, setShowTranscript] = useState(false)
  const [welcomeAt, setWelcomeAt] = useState(() => new Date().toISOString())
  const listRef = useRef<HTMLDivElement>(null)
  const inFlight = useRef(false)
  const handoffNoticeShown = useRef(false)

  const loadTranscript = useCallback(async (id: string, guest: string) => {
    if (!id) return
    try {
      const q = guest ? `?guest_identifier=${encodeURIComponent(guest)}` : ''
      const convo = await call(`conversation/${encodeURIComponent(id)}${q}`)
      const server = normalize(convo.messages ?? [])
      setMessages(prev => merge(server, prev))
      const next = convo.conversation?.status
      if (next) {
        setStatus(next)
        setHandoffRequested(next === STATUS.HANDOFF_REQUESTED)
        setAiDisabled(!aiEnabledFor(next))
        if (aiEnabledFor(next)) handoffNoticeShown.current = false
      }
    } catch (err) {
      if (err instanceof ChatError && err.status === 404) setChatId('')
    }
  }, [])

  // initializing / errorText start fresh; a retry resets them first (see `retry`)
  const setupSession = useCallback(async () => {
    try {
      const guest = guestIdentifier(!!user)
      setGuestId(guest)
      const session = await call('session', {
        method: 'POST',
        body: JSON.stringify({ channel: 'web', metadata: { platform: 'web' }, ...(guest ? { guest_identifier: guest } : {}) }),
      })
      const id = String(session.chat_id || '').trim()
      const nextStatus = session.status || STATUS.OPEN
      setChatId(id)
      setStatus(nextStatus)
      setAiDisabled(session.ai_enabled === false || !aiEnabledFor(nextStatus))
      await loadTranscript(id, guest)
    } catch (err) {
      setErrorText(err instanceof ChatError && (err.status === 401 || err.status === 403)
        ? 'Session expired. Please sign in again to continue.'
        : 'Unable to load support chat.')
    } finally {
      setInitializing(false)
    }
  }, [user, loadTranscript])

  // started from a timer so a dev double-mount doesn't open two sessions
  useEffect(() => {
    const timer = setTimeout(setupSession, 0)
    return () => clearTimeout(timer)
  }, [setupSession])

  const retry = useCallback(() => {
    setInitializing(true)
    setErrorText('')
    setupSession()
  }, [setupSession])

  // live-agent mode: re-read the conversation so the specialist's replies show up
  useEffect(() => {
    if (!chatId || !aiDisabled || status === STATUS.CLOSED || status === STATUS.RESOLVED) return
    const timer = setInterval(() => loadTranscript(chatId, guestId), AGENT_POLL_MS)
    return () => clearInterval(timer)
  }, [chatId, aiDisabled, status, guestId, loadTranscript])

  const send = useCallback(async (text?: string, confirmHandoff = false) => {
    const messageText = String(text ?? input).trim()
    if (!messageText || !chatId || inFlight.current) return
    const lower = messageText.toLowerCase()
    const affirmative = lower === 'yes' || lower === 'y' || ['connect me', 'connect to agent', 'connect with agent', 'connect to support'].some(p => lower.includes(p))
    const shouldConfirm = confirmHandoff || (handoffRequested && affirmative)

    inFlight.current = true
    setSending(true)
    setErrorText('')
    const localId = `local_${Date.now()}`
    setMessages(prev => [...prev.filter(m => !(m.failed && m.message === messageText)), { id: localId, role: 'user', message: messageText, created_at: new Date().toISOString(), pending: true }])
    setInput('')

    try {
      const resp = await call('message', {
        method: 'POST',
        body: JSON.stringify({
          chat_id: chatId,
          message: messageText,
          channel: 'web',
          confirm_handoff: shouldConfirm,
          metadata: { screen: 'support_chat' },
          ...(guestId ? { guest_identifier: guestId } : {}),
          ...(user ? { user_context: { full_name: user.fullName, phone: user.phone, email: user.email } } : {}),
        }),
      })
      const nextStatus = resp.status || status
      const nextAiDisabled = !!resp.ai_disabled || !aiEnabledFor(nextStatus)
      setStatus(nextStatus)
      setHandoffRequested(!!resp.handoff_requested)
      setAiDisabled(nextAiDisabled)
      if (nextAiDisabled && shouldConfirm) setShowTranscript(false)
      setMessages(prev => {
        const confirmed = prev.map(m => (m.id === localId ? { ...m, pending: false } : m))
        // with a live agent, keep the message pending until the transcript echoes it
        if (nextAiDisabled && !shouldConfirm) return prev
        const reply = assistantReply(resp, shouldConfirm)
        if (!reply || (nextAiDisabled && handoffNoticeShown.current)) return confirmed
        if (nextAiDisabled) handoffNoticeShown.current = true
        return [...confirmed, { id: `assistant_${Date.now()}`, role: 'assistant', message: reply, created_at: new Date().toISOString() }]
      })
    } catch (err) {
      setMessages(prev => prev.map(m => (m.id === localId ? { ...m, pending: false, failed: true } : m)))
      const code = err instanceof ChatError ? err.status : 0
      if (code === 404) {
        retry()
      } else {
        setErrorText(code >= 500 ? 'Message failed. Please retry.' : 'Unable to send message right now.')
      }
    } finally {
      inFlight.current = false
      setSending(false)
    }
  }, [chatId, guestId, handoffRequested, input, retry, status, user])

  const pickTopic = (topic: (typeof TOPICS)[number]) => {
    if (topic.label === 'My booking' && booking && !aiDisabled) {
      setAskingBooking(true)
      return
    }
    setAskingBooking(false)
    send(topic.message)
  }

  // 02 → 03: send the booking to the team and ask for a specialist
  const connectAboutBooking = (b: ProfileBooking) => {
    setAskingBooking(false)
    setContextBooking(b)
    send(bookingMessage(b), true)
  }

  const startOver = () => {
    setMessages([])
    setChatId('')
    setStatus(STATUS.OPEN)
    setAskingBooking(false)
    setContextBooking(null)
    setShowTranscript(false)
    handoffNoticeShown.current = false
    setWelcomeAt(new Date().toISOString())
    retry()
  }

  const ended = status === STATUS.RESOLVED || status === STATUS.CLOSED
  const specialistJoined = messages.some(isSpecialist)
  // handed over to the team and no specialist has replied yet
  const waiting = aiDisabled && !ended && !specialistJoined
  const phase: 'topics' | 'chat' | 'connecting' | 'ended' =
    ended ? 'ended'
    : waiting && !showTranscript ? 'connecting'
    : messages.length > 0 || askingBooking ? 'chat'
    : 'topics'

  const firstName = user?.firstName || ''
  const items = useMemo(() => {
    const leading: Msg[] = messages.length > 0 || askingBooking
      ? [{ id: 'welcome-msg', role: 'assistant', message: `Hi${firstName ? ` ${firstName}` : ''}! I’m here to help with your bookings, payments and membership.`, created_at: messages[0]?.created_at || welcomeAt }]
      : []
    let lastDay = ''
    let lastRole = ''
    let joined = false
    type Item = { type: 'divider'; id: string; label: string } | { type: 'msg'; msg: Msg; showLabel: boolean }
    return [...leading, ...messages].flatMap(m => {
      const out: Item[] = []
      if (dayKey(m.created_at) !== lastDay) {
        lastDay = dayKey(m.created_at)
        lastRole = ''
        out.push({ type: 'divider', id: `d-${lastDay}`, label: `${dayLabel(m.created_at)} · ${time12(m.created_at)}` })
      }
      if (isSpecialist(m) && !joined) {
        joined = true
        lastRole = ''
        out.push({ type: 'divider', id: `joined-${m.id}`, label: `Support specialist joined · ${time12(m.created_at)}` })
      }
      out.push({ type: 'msg', msg: m, showLabel: m.role !== lastRole })
      lastRole = m.role
      return out
    })
  }, [messages, askingBooking, firstName, welcomeAt])

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [items.length, askingBooking, phase])

  const back = () => (window.history.length > 1 ? router.back() : router.push('/'))
  const endedAt = messages.at(-1)?.created_at

  return (
    <main className={cn(PROFILE_UNIT, 'bg-white px-172 pt-32 pb-80 font-(family-name:--font-dm-sans) max-lg:px-16 max-lg:pt-12 max-lg:pb-40')}>
      {/* Chat navigation — 80 tall, 16 gap; Navigation divider 16 under it */}
      <header className='flex h-80 items-center gap-16 border-b border-[#E6E0E9] max-lg:h-64 max-lg:gap-12'>
        <button type='button' aria-label='Back' onClick={back} className='flex size-40 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[#F5EFF7]'>
          <ChevronLeft className='size-20 text-[#938F96] opacity-87' strokeWidth={2.4} />
        </button>
        <div className='flex min-w-0 flex-1 flex-col'>
          <h1 className={T_H3}>Chat with us</h1>
          <p className={T_14}>Privé Plus support{specialistJoined && !ended && aiDisabled ? ' · Connected' : ''}</p>
        </div>
        <MessageSquareText aria-hidden className='size-24 shrink-0 text-[#938F96]' strokeWidth={1.8} />
      </header>

      {/* 48 under the rule: 480 left column, 48 gap, 1048 conversation */}
      <div className='mt-47 flex items-start gap-48 max-lg:mt-20 max-lg:flex-col max-lg:items-stretch max-lg:gap-24'>
        <aside className={cn('flex w-480 shrink-0 flex-col max-lg:w-full', phase !== 'topics' && 'max-lg:hidden')}>
          <div className='flex flex-col gap-8'>
            <h2 className={T_H2}>Hi{firstName ? ` ${firstName}` : ' there'}, how can we help?</h2>
            <p className={cn(T_16, MUTED)}>Choose a topic to start a conversation with our support team.</p>
          </div>
          {booking && (
            // Figma card is 480 wide — the profile's 528 card at 480/528
            <div className='mt-48 lg:[--spacing:var(--u)] lg:[--u:calc(100vw/1920*480/528)] max-lg:mt-20'>
              <BookingCard b={booking} />
            </div>
          )}
          {phase === 'topics' ? (
            <p className={cn(T_12, 'mt-40 max-lg:mt-12')}>Your conversations stay saved here.</p>
          ) : (
            <div className='mt-48 flex flex-col gap-8 max-lg:hidden'>
              <h3 className={cn(T_16, 'font-bold', INK)}>What is your question about?</h3>
              <TopicList compact onPick={pickTopic} disabled={sending || !chatId} />
            </div>
          )}
        </aside>

        {/* Conversation — 1048 × 640, then the actions */}
        <section className='flex w-1048 min-w-0 flex-col lg:h-[calc(800*var(--u))] max-lg:w-full'>
          {initializing ? (
            <div className={cn(T_14, 'flex flex-1 flex-col items-center justify-center gap-8 py-96')}>
              <Loader2 className='size-20 animate-spin text-[#FF4800]' />
              Loading support chat…
            </div>
          ) : (
            <>
              {errorText && (
                <button type='button' onClick={retry} className='mx-48 mt-16 rounded-[calc(12*var(--u))] bg-red-50 px-16 py-10 text-left text-[calc(14*var(--u))] text-red-600 max-lg:mx-0 max-lg:text-[13px]'>
                  {errorText} Tap to retry.
                </button>
              )}

              {phase === 'topics' && (
                <>
                  <div className='flex flex-1 flex-col gap-24 px-48 pt-48 max-lg:px-0 max-lg:pt-0 max-lg:gap-12'>
                    <h2 className={T_H3}>What is your question about?</h2>
                    <TopicList onPick={pickTopic} disabled={!chatId} />
                  </div>
                  {booking && (
                    <div className='px-48 pt-24 max-lg:px-0'>
                      <button type='button' disabled={!chatId} onClick={() => setAskingBooking(true)} className={BTN_PRIMARY}>Chat about this booking</button>
                    </div>
                  )}
                </>
              )}

              {phase === 'connecting' && (
                <div className='flex flex-1 flex-col items-center gap-32 p-48 text-center max-lg:gap-20 max-lg:px-0 max-lg:py-24'>
                  <div className='flex flex-col items-center gap-12'>
                    <span className='flex size-64 items-center justify-center rounded-full bg-[#FFFBFF]'>
                      <MessageSquareText aria-hidden className='size-24 text-[#605D64]' strokeWidth={1.8} />
                    </span>
                    <h2 className={T_H2}>You’re in the right place</h2>
                    <p className={cn(T_16, MUTED)}>We’re connecting you with a support specialist.</p>
                  </div>
                  <div className='flex w-600 max-w-full flex-col gap-16 rounded-[calc(12*var(--u))] border border-[#E6E0E9] p-24 text-left max-lg:w-full max-lg:rounded-[12px] max-lg:p-16'>
                    <h3 className={cn('text-[calc(18*var(--u))] leading-26 font-bold max-lg:text-[16px] max-lg:leading-24', INK)}>
                      {contextBooking ? 'Booking assistance' : 'Support request'}
                    </h3>
                    {contextBooking && (
                      <p className={cn(T_16, MUTED)}>
                        {contextBooking.name} · {bookingWhen(contextBooking)}
                        <br />
                        {bookingParty(contextBooking)}
                      </p>
                    )}
                    <div className='h-px bg-[#E6E0E9]' />
                    <p className={cn(T_14, 'flex items-center gap-8 font-semibold')}>
                      <CircleCheck aria-hidden className='size-20 shrink-0 text-[#30A70D]' strokeWidth={2} />
                      {contextBooking ? 'Conversation & booking details shared' : 'Conversation shared'}
                    </p>
                  </div>
                  <p className={cn(T_14, 'font-semibold', INK)}>Finding an available specialist…</p>
                  <div className='mt-auto flex flex-col items-center gap-8 max-lg:w-full'>
                    <button type='button' onClick={() => setShowTranscript(true)} className={BTN_OUTLINE}>Back to conversation</button>
                    <p className={T_12}>Your messages will stay saved.</p>
                  </div>
                </div>
              )}

              {phase === 'ended' && (
                <div className='flex flex-1 flex-col items-center gap-24 px-32 pt-32 text-center max-lg:px-0 max-lg:pt-24'>
                  <div className='flex flex-col items-center gap-8'>
                    <CircleCheck aria-hidden className='size-40 text-[#30A70D]' strokeWidth={2} />
                    <h2 className={T_H2}>{status === STATUS.RESOLVED ? `All sorted${firstName ? `, ${firstName}` : ''}` : 'This conversation has been closed'}</h2>
                    <p className={cn(T_16, MUTED)}>
                      {status === STATUS.RESOLVED ? 'We’re happy we could help.' : 'It was closed due to inactivity.'}
                    </p>
                    {endedAt && <p className={T_12}>Conversation ended · {time12(endedAt)}</p>}
                  </div>
                  <p className={T_12}>You can return to Chat with us whenever you need a hand.</p>
                  <button type='button' onClick={startOver} className={cn(BTN_PRIMARY, 'mt-auto')}>Start a new chat</button>
                </div>
              )}

              {phase === 'chat' && (
                <>
                  <div ref={listRef} className='flex min-h-0 flex-1 flex-col gap-24 overflow-y-auto px-48 pt-48 pb-24 max-lg:max-h-[60dvh] max-lg:gap-16 max-lg:px-0 max-lg:pt-0'>
                    {contextBooking && (
                      <div className='flex flex-col gap-4 rounded-[calc(12*var(--u))] bg-[#FFFBFF] p-16 max-lg:rounded-[12px]'>
                        <p className={cn(T_16, 'font-bold', INK)}>{contextBooking.name} · {titleCase(contextBooking.status)}</p>
                        <p className={T_14}>{[bookingWhen(contextBooking), contextBooking.guests ? `${contextBooking.guests} Guest${contextBooking.guests === 1 ? '' : 's'}` : ''].filter(Boolean).join(' · ')}</p>
                      </div>
                    )}
                    {items.map(item =>
                      item.type === 'divider' ? (
                        <p key={item.id} className={cn(T_12, 'text-center')}>{item.label}</p>
                      ) : (
                        <Bubble key={item.msg.id} msg={item.msg} showLabel={item.showLabel} onRetry={() => send(item.msg.message)} />
                      ),
                    )}
                    {askingBooking && booking && (
                      <>
                        <Bubble msg={{ id: 'ask-user', role: 'user', message: 'I need help with my booking.', created_at: welcomeAt }} showLabel />
                        <div className='flex flex-col items-start gap-8'>
                          <p className={cn(T_12, 'font-semibold')}>Privé Plus assistant</p>
                          <div className='flex w-600 max-w-full flex-col gap-12 rounded-[calc(12*var(--u))] bg-[#FFFBFF] p-16 max-lg:w-full max-lg:rounded-[12px]'>
                            <p className={cn(T_16, INK)}>Is this the booking you need help with?</p>
                            <div className='flex flex-col gap-4 rounded-[calc(8*var(--u))] border border-[#E6E0E9] bg-white p-16 max-lg:rounded-[8px]'>
                              <p className={cn('text-[calc(18*var(--u))] leading-26 font-bold max-lg:text-[16px]', INK)}>{booking.name}</p>
                              <p className={T_14}>{bookingWhen(booking)}</p>
                              <p className={T_14}>{bookingParty(booking)}</p>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Chat actions */}
                  {askingBooking && booking ? (
                    <div className='flex gap-16 px-48 pt-24 max-lg:flex-col max-lg:gap-10 max-lg:px-0'>
                      <button type='button' disabled={sending || !chatId} onClick={() => connectAboutBooking(booking)} className={BTN_PRIMARY}>Yes, connect me to support</button>
                      <button type='button' onClick={() => setAskingBooking(false)} className={BTN_OUTLINE}>No, choose another topic</button>
                    </div>
                  ) : (
                    <div className='flex flex-col items-end gap-18 px-48 max-lg:gap-12 max-lg:px-0 max-lg:pt-12'>
                      <form
                        onSubmit={e => { e.preventDefault(); send() }}
                        className='flex h-54 w-full items-center gap-12 rounded-full border border-[#E6E0E9] pr-8 pl-16 focus-within:border-[#FF4800] max-lg:h-48'
                      >
                        <input
                          value={input}
                          onChange={e => setInput(e.target.value)}
                          placeholder='Type a message…'
                          aria-label='Message'
                          className={cn(T_16, INK, 'h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#605D64]')}
                        />
                        <button
                          type='submit'
                          aria-label='Send'
                          disabled={!input.trim() || sending || !chatId}
                          className='flex size-40 shrink-0 items-center justify-center rounded-full bg-[#FF4800] text-white transition-opacity disabled:opacity-30 max-lg:size-36'
                        >
                          {sending ? <Loader2 className='size-18 animate-spin' /> : <SendHorizontal className='size-18' />}
                        </button>
                      </form>
                      {specialistJoined && aiDisabled && (
                        <button type='button' disabled={sending} onClick={() => send('That’s all, thank you')} className={cn(BTN_PRIMARY, 'w-280')}>
                          That’s all, thank you
                        </button>
                      )}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  )
}

/** Topic list — 1 #E6E0E9, radius 12; 72 rows (48 in the left column). */
function TopicList({ onPick, disabled, compact }: { onPick: (t: (typeof TOPICS)[number]) => void; disabled?: boolean; compact?: boolean }) {
  return (
    <div className='flex flex-col overflow-hidden rounded-[calc(12*var(--u))] border border-[#E6E0E9] max-lg:rounded-[12px]'>
      {TOPICS.map((t, i) => (
        <button
          key={t.label}
          type='button'
          disabled={disabled}
          onClick={() => onPick(t)}
          className={cn(
            'flex w-full items-center gap-12 text-left transition-colors hover:bg-[#FFFBFF] disabled:opacity-60',
            compact ? 'h-48 px-16' : 'h-72 px-24 max-lg:h-56 max-lg:px-16',
            i > 0 && 'border-t border-[#E6E0E9]',
          )}
        >
          <span className={cn(T_16, 'flex-1 font-semibold', INK)}>{t.label}</span>
          <ChevronRight aria-hidden className='size-18 shrink-0 text-[#938F96] opacity-87' strokeWidth={2} />
        </button>
      ))}
    </div>
  )
}

/** Message — 12/18 sender label, 16 padding, radius 12, 600 max; yours #172545 on the right. */
function Bubble({ msg, showLabel, onRetry }: { msg: Msg; showLabel: boolean; onRetry?: () => void }) {
  const mine = msg.role === 'user'
  const label = mine ? 'You' : isSpecialist(msg) ? 'Privé Plus support' : 'Privé Plus assistant'
  const body = (
    <div
      className={cn(
        'max-w-600 rounded-[calc(12*var(--u))] p-16 text-[calc(16*var(--u))] leading-24 whitespace-pre-wrap max-lg:max-w-[85%] max-lg:rounded-[12px] max-lg:p-12 max-lg:text-[15px] max-lg:leading-22',
        mine ? 'w-600 bg-[#172545] text-white max-lg:w-auto' : 'bg-[#FFFBFF] text-[#1D1B20]',
        msg.pending && 'opacity-70',
        msg.failed && 'ring-1 ring-red-400',
      )}
    >
      {msg.message}
      {msg.failed && <span className='mt-4 block text-[calc(12*var(--u))] text-red-300 max-lg:text-[12px]'>Not sent. Tap to retry.</span>}
    </div>
  )
  return (
    <div className={cn('flex flex-col gap-8', mine ? 'items-end' : 'items-start')}>
      {showLabel && <p className={cn(T_12, 'font-semibold')}>{label}</p>}
      {msg.failed ? <button type='button' onClick={onRetry} className='contents'>{body}</button> : body}
    </div>
  )
}
