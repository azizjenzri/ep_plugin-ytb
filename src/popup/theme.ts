import { useCallback, useEffect, useState } from 'react'

export type ThemePreference = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

const STORAGE_KEY = 'theme'

function resolveSystemTheme(): ResolvedTheme {
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

function resolve(pref: ThemePreference): ResolvedTheme {
  return pref === 'system' ? resolveSystemTheme() : pref
}

function applyTheme(resolved: ResolvedTheme): void {
  document.documentElement.setAttribute('data-theme', resolved)
}

/**
 * Reads/writes the theme preference in chrome.storage.local, applies it to
 * the document immediately (and on system-theme changes when set to
 * 'system'), and exposes a setter that persists + re-applies synchronously
 * so there's no flash of the wrong palette after the user picks one.
 */
export function useTheme(): { preference: ThemePreference; setPreference: (p: ThemePreference) => void } {
  const [preference, setPreferenceState] = useState<ThemePreference>('dark')

  useEffect(() => {
    let cancelled = false
    chrome.storage.local.get(STORAGE_KEY).then((r) => {
      if (cancelled) return
      const stored = (r[STORAGE_KEY] as ThemePreference | undefined) ?? 'dark'
      setPreferenceState(stored)
      applyTheme(resolve(stored))
    })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (preference !== 'system') return
    const mql = window.matchMedia('(prefers-color-scheme: light)')
    const onChange = () => applyTheme(resolve('system'))
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [preference])

  const setPreference = useCallback((p: ThemePreference) => {
    setPreferenceState(p)
    applyTheme(resolve(p))
    void chrome.storage.local.set({ [STORAGE_KEY]: p })
  }, [])

  return { preference, setPreference }
}
