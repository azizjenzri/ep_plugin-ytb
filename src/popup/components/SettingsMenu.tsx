import { useEffect, useRef, useState } from 'react'
import { useI18n, LANGUAGES, type Lang } from '../i18n'
import { useTheme, type ThemePreference } from '../theme'

interface Props {
  onClose: () => void
  onOpenFullSettings: () => void
  onOpenScraper: () => void
}

type Submenu = 'language' | 'theme' | null

function ChevronRight() {
  return (
    <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="shrink-0 opacity-50">
      <path strokeLinecap="round" strokeLinejoin="round" d="m9 5 7 7-7 7" />
    </svg>
  )
}

function Check() {
  return (
    <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" className="shrink-0 text-red-500">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  )
}

function LanguageIcon() {
  return (
    <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" className="shrink-0">
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 21l5.25-11.25L21 21m-9-3.75h7.5M3 5.621a48.474 48.474 0 0 1 6-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 0 1-3.827-5.802" />
    </svg>
  )
}

function ThemeIcon() {
  return (
    <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" className="shrink-0">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
    </svg>
  )
}

function ScraperIcon() {
  return (
    <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" className="shrink-0">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
    </svg>
  )
}

const THEME_OPTIONS: ThemePreference[] = ['light', 'dark', 'system']
const THEME_LABEL_KEY = { light: 'themeLight', dark: 'themeDark', system: 'themeSystem' } as const

/**
 * Two-level flyout settings popover, anchored under the header gear icon.
 * Handles UI language and theme preference — separate from the full
 * Settings tab, which still owns API keys / diagnostics.
 */
export default function SettingsMenu({ onClose, onOpenFullSettings, onOpenScraper }: Props) {
  const { lang, setLang, t } = useI18n()
  const { preference, setPreference } = useTheme()
  const [submenu, setSubmenu] = useState<Submenu>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) onClose()
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div ref={rootRef} className="absolute right-4 top-14 z-50 flex items-start gap-1">
      <div className="w-40 rounded-xl border p-1 shadow-2xl" style={{ background: 'var(--bg-overlay)', borderColor: 'var(--border-strong)' }}>
        <button
          onClick={() => setSubmenu(submenu === 'language' ? null : 'language')}
          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors hover:bg-white/5"
          style={{ color: 'var(--text-primary)', background: submenu === 'language' ? 'var(--bg-panel-alt)' : undefined }}
        >
          <LanguageIcon />
          <span className="flex-1 text-left">{t('menuLanguage')}</span>
          <ChevronRight />
        </button>
        <button
          onClick={() => setSubmenu(submenu === 'theme' ? null : 'theme')}
          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors hover:bg-white/5"
          style={{ color: 'var(--text-primary)', background: submenu === 'theme' ? 'var(--bg-panel-alt)' : undefined }}
        >
          <ThemeIcon />
          <span className="flex-1 text-left">{t('menuTheme')}</span>
          <ChevronRight />
        </button>
        <div className="h-px my-1" style={{ background: 'var(--border)' }} />
        <button
          onClick={() => { onOpenScraper(); onClose() }}
          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-left transition-colors hover:bg-white/5"
          style={{ color: 'var(--text-primary)' }}
        >
          <ScraperIcon />
          <span className="flex-1 text-left">{t('menuScraper')}</span>
        </button>
        <button
          onClick={() => { onOpenFullSettings(); onClose() }}
          className="w-full px-2.5 py-2 rounded-lg text-xs text-left transition-colors hover:bg-white/5"
          style={{ color: 'var(--text-muted)' }}
        >
          {t('moreSettings')}
        </button>
      </div>

      {submenu === 'language' && (
        <div className="w-36 rounded-xl border p-1 shadow-2xl" style={{ background: 'var(--bg-overlay)', borderColor: 'var(--border-strong)' }}>
          {LANGUAGES.map(({ code, nativeName }) => (
            <button
              key={code}
              onClick={() => { setLang(code as Lang); setSubmenu(null) }}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors hover:bg-white/5"
              style={{ color: lang === code ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: lang === code ? 600 : 400 }}
            >
              <span className="w-3.5">{lang === code && <Check />}</span>
              <span className="flex-1 text-left">{nativeName}</span>
            </button>
          ))}
        </div>
      )}

      {submenu === 'theme' && (
        <div className="w-32 rounded-xl border p-1 shadow-2xl" style={{ background: 'var(--bg-overlay)', borderColor: 'var(--border-strong)' }}>
          {THEME_OPTIONS.map((option) => (
            <button
              key={option}
              onClick={() => { setPreference(option); setSubmenu(null) }}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors hover:bg-white/5"
              style={{ color: preference === option ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: preference === option ? 600 : 400 }}
            >
              <span className="w-3.5">{preference === option && <Check />}</span>
              <span className="flex-1 text-left">{t(THEME_LABEL_KEY[option])}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
