import { describe, expect, it } from 'vitest'
import { parseThemeMode, resolveTheme } from './theme'

describe('parseThemeMode', () => {
  it('keeps dark and system', () => {
    expect(parseThemeMode('dark')).toBe('dark')
    expect(parseThemeMode('system')).toBe('system')
  })
  it('falls back to light', () => {
    expect(parseThemeMode(null)).toBe('light')
    expect(parseThemeMode('light')).toBe('light')
    expect(parseThemeMode('blue')).toBe('light')
  })
})

describe('resolveTheme', () => {
  it('follows the device only for system', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })
})
