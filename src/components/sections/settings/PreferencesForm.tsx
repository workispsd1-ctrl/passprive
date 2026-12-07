'use client'

import { Fragment, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FormError, SettingsIntro, SettingsTopNav, ToggleRow } from './SettingsUi'
import { BUTTON, CARD, DIVIDER, SETTINGS_BODY, SETTINGS_INTRO, SETTINGS_PANEL, T_H4 } from './unit'

export type PrefRow<K extends string> = { key: K | null; label: string; hint: string }
export type PrefGroup<K extends string> = { title: string; rows: PrefRow<K>[]; note?: string }

/**
 * Notifications / Privacy preferences — Figma: intro on the left; on the right
 * groups of toggle rows (20/28 heading, 12, card), 32 apart, then "Save
 * preferences". A row with `key: null` is always on (locked).
 */
export function PreferencesForm<K extends string>({ title, intro, groups, initial, field, children }: {
  title: string
  intro: { title: string; text: string }
  groups: PrefGroup<K>[]
  initial: Record<K, boolean>
  /** body key for PUT /api/settings/preferences */
  field: 'notifications' | 'privacy'
  /** extra panel content after the groups (Privacy's info card) */
  children?: React.ReactNode
}) {
  const router = useRouter()
  const [prefs, setPrefs] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const changed = (Object.keys(initial) as K[]).some(k => prefs[k] !== initial[k])

  async function save() {
    if (saving) return
    if (!changed) { router.push('/settings'); return }
    setSaving(true)
    setError('')
    const res = await fetch('/api/settings/preferences', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [field]: prefs }),
    }).catch(() => null)
    const data = (await res?.json().catch(() => null)) as { error?: string } | null
    if (!res?.ok) { setSaving(false); setError(data?.error ?? 'Failed to save your preferences. Please try again.'); return }
    router.push('/settings?saved=1')
    router.refresh()
  }

  return (
    <>
      <SettingsTopNav title={title} backHref='/settings' />
      <div className={SETTINGS_BODY}>
        <div className={SETTINGS_INTRO}>
          <SettingsIntro title={intro.title} text={intro.text} />
        </div>

        <form className={SETTINGS_PANEL} onSubmit={e => { e.preventDefault(); save() }}>
          {groups.map(group => (
            <section key={group.title} className='flex flex-col gap-12'>
              <h2 className={T_H4}>{group.title}</h2>
              <div className={cn(CARD, 'flex flex-col overflow-hidden')}>
                {group.rows.map((row, i) => (
                  <Fragment key={row.label}>
                    {i > 0 && <span aria-hidden className={DIVIDER} />}
                    {row.key ? (
                      <ToggleRow
                        label={row.label}
                        hint={row.hint}
                        checked={prefs[row.key]}
                        onChange={on => setPrefs(p => ({ ...p, [row.key as K]: on }))}
                      />
                    ) : (
                      <ToggleRow label={row.label} hint={row.hint} checked locked />
                    )}
                  </Fragment>
                ))}
              </div>
              {group.note && <p className='text-[calc(14*var(--u))] leading-20 text-[#605D64] max-lg:text-[13px] max-lg:leading-18'>{group.note}</p>}
            </section>
          ))}

          {children}

          <FormError message={error} />

          <div className='flex flex-col items-end gap-12'>
            <button type='submit' disabled={saving} className={BUTTON}>
              {saving && <Loader2 className='size-18 animate-spin max-lg:size-16' />}
              Save preferences
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
