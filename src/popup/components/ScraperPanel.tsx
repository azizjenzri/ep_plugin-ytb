import { useEffect, useState } from 'react'
import { useI18n } from '../i18n'

export const DEFAULT_SCRAPER_URL = 'http://localhost:5173'
const APP_URL_STORAGE_KEY = 'scraperUrl'

function GlobeIcon() {
  return (
    <svg width="26" height="26" fill="none" stroke="#dc2626" strokeWidth="1.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418" />
    </svg>
  )
}

/** Builds the scraper app URL, deep-linking straight into a crawl of `targetUrl` when provided. */
function buildScraperLink(appUrl: string, targetUrl: string): string {
  const base = (appUrl.trim() || DEFAULT_SCRAPER_URL).replace(/\/+$/, '')
  const target = targetUrl.trim()
  return target ? `${base}/?url=${encodeURIComponent(target)}` : base
}

export default function ScraperPanel() {
  const { t } = useI18n()
  const [appUrl, setAppUrl] = useState(DEFAULT_SCRAPER_URL)
  const [targetUrl, setTargetUrl] = useState('')
  const [showAdvanced, setShowAdvanced] = useState(false)

  useEffect(() => {
    chrome.storage.local.get(APP_URL_STORAGE_KEY).then((r) => {
      const stored = r[APP_URL_STORAGE_KEY] as string | undefined
      if (stored) setAppUrl(stored)
    })
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      setTargetUrl(tabs[0]?.url ?? '')
    })
  }, [])

  function handleAppUrlChange(next: string) {
    setAppUrl(next)
    void chrome.storage.local.set({ [APP_URL_STORAGE_KEY]: next })
  }

  function openScraper() {
    void chrome.tabs.create({ url: buildScraperLink(appUrl, targetUrl) })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-center gap-3 py-2 text-center">
        <div className="w-14 h-14 rounded-2xl border flex items-center justify-center" style={{ background: 'var(--bg-panel)', borderColor: 'var(--border)' }}>
          <GlobeIcon />
        </div>
        <div>
          <p className="font-medium text-sm mb-1" style={{ color: 'var(--text-primary)' }}>{t('scraperTitle')}</p>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{t('scraperBody')}</p>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>{t('targetUrlLabel')}</label>
        <input
          type="text"
          value={targetUrl}
          onChange={(e) => setTargetUrl(e.target.value)}
          placeholder="https://example.com"
          className="w-full border focus:border-red-800 rounded-xl px-3 py-2.5 text-sm outline-none transition-colors"
          style={{ background: 'var(--bg-panel)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
        />
      </div>

      <button
        onClick={openScraper}
        disabled={!targetUrl.trim()}
        className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 active:bg-red-700 text-white font-semibold text-sm transition-all duration-150 shadow-lg shadow-red-900/30 disabled:opacity-50"
      >
        {t('openScraper')}
      </button>

      <button
        onClick={() => setShowAdvanced((s) => !s)}
        className="text-[11px] text-left transition-colors hover:opacity-80"
        style={{ color: 'var(--text-faint)' }}
      >
        {showAdvanced ? t('hideAdvanced') : t('showAdvanced')}
      </button>

      {showAdvanced && (
        <div className="flex flex-col gap-1.5 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
          <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>{t('scraperUrlLabel')}</label>
          <input
            type="text"
            value={appUrl}
            onChange={(e) => handleAppUrlChange(e.target.value)}
            placeholder={DEFAULT_SCRAPER_URL}
            className="w-full border focus:border-red-800 rounded-xl px-3 py-2.5 text-sm outline-none transition-colors"
            style={{ background: 'var(--bg-panel)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
          />
        </div>
      )}
    </div>
  )
}
