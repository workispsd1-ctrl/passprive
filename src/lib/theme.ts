/**
 * Appearance — app parity: App.tsx themeMode 'system' | 'light' | 'dark',
 * kept on the device (AsyncStorage 'themeMode' → localStorage here). Default
 * is 'light' (the app defaults to 'system'), so nobody gets dark until they
 * pick it. The resolved theme is written to <html data-theme> (+ `.dark` for
 * shadcn ui). Every colour class gets a dark counterpart from the generated
 * src/app/theme-dark.css; fine-tune a screen with the `pp-dark:` variant.
 */
export type ThemeMode = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

export const THEME_KEY = 'pp_theme'
const EVENT = 'pp:theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

export function parseThemeMode(value: unknown): ThemeMode {
  return value === 'dark' || value === 'system' ? value : 'light'
}

export function resolveTheme(mode: ThemeMode, deviceDark: boolean): ResolvedTheme {
  return mode === 'system' ? (deviceDark ? 'dark' : 'light') : mode
}

/**
 * Inline <head> script: sets data-theme before first paint (no flash) and
 * follows the device while the mode is 'system'.
 */
export const THEME_SCRIPT = `(function(){try{var k=${JSON.stringify(THEME_KEY)},q=matchMedia(${JSON.stringify(DARK_QUERY)});function a(){var m=localStorage.getItem(k),d=m==='dark'||(m==='system'&&q.matches),h=document.documentElement;h.dataset.theme=d?'dark':'light';h.classList.toggle('dark',d)}a();q.addEventListener('change',a);addEventListener('storage',function(e){if(e.key===k)a()});addEventListener(${JSON.stringify(EVENT)},a)}catch(e){}})()`

/* ---- client store (useSyncExternalStore) ---- */

export function readThemeMode(): ThemeMode {
  try { return parseThemeMode(localStorage.getItem(THEME_KEY)) } catch { return 'light' }
}

export function readDeviceDark(): boolean {
  return typeof matchMedia === 'function' && matchMedia(DARK_QUERY).matches
}

export function setThemeMode(mode: ThemeMode) {
  try {
    if (mode === 'light') localStorage.removeItem(THEME_KEY)
    else localStorage.setItem(THEME_KEY, mode)
  } catch { /* private mode — still applied for this page */ }
  const theme = resolveTheme(mode, readDeviceDark())
  document.documentElement.dataset.theme = theme
  document.documentElement.classList.toggle('dark', theme === 'dark') // shadcn ui `dark:` styles
  window.dispatchEvent(new Event(EVENT))
}

export function subscribeTheme(onChange: () => void) {
  const q = matchMedia(DARK_QUERY)
  const onStorage = (e: StorageEvent) => { if (e.key === THEME_KEY) onChange() }
  q.addEventListener('change', onChange)
  window.addEventListener(EVENT, onChange)
  window.addEventListener('storage', onStorage)
  return () => {
    q.removeEventListener('change', onChange)
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener('storage', onStorage)
  }
}
