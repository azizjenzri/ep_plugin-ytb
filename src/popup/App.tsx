import { useEffect, useRef, useState } from 'react'
import MetadataPanel from './components/MetadataPanel'
import TranscriptPanel from './components/TranscriptPanel'
import SummaryPanel from './components/SummaryPanel'
import SettingsPanel from './components/SettingsPanel'
import SettingsMenu from './components/SettingsMenu'
import ScraperPanel from './components/ScraperPanel'
import FeatureChooser from './components/FeatureChooser'
import { I18nContext, useI18nState, type Lang, type TranslationKey } from './i18n'
import { useTheme } from './theme'
import type { VideoData, ExtractState, TranscriptLine } from '../types'

type Feature = 'chooser' | 'video' | 'url' | 'settings'
type Tab = 'info' | 'transcript' | 'summary'

const TAB_LABELS: Record<Tab, TranslationKey> = {
  info: 'tabInfo',
  transcript: 'tabTranscript',
  summary: 'tabSummary',
}
const TAB_ORDER: Tab[] = ['info', 'transcript', 'summary']

export default function App() {
  const i18n = useI18nState()
  useTheme() // applies + persists the theme preference as a side effect

  const [feature, setFeature] = useState<Feature>('chooser')
  const [tab, setTab] = useState<Tab>('info')
  const [state, setState] = useState<ExtractState>('idle')
  const [data, setData] = useState<VideoData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isYouTube, setIsYouTube] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [translatingTranscript, setTranslatingTranscript] = useState(false)

  const { t, lang } = i18n
  const activeTabIdRef = useRef<number | null>(null)
  // Per-video, per-language cache so toggling the UI language back and forth
  // doesn't keep re-fetching the same translation from YouTube.
  const transcriptCacheRef = useRef<Map<Lang, TranscriptLine[]>>(new Map())

  useEffect(() => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      setIsYouTube(tabs[0]?.url?.includes('youtube.com/watch') ?? false)
      activeTabIdRef.current = tabs[0]?.id ?? null
    })
  }, [])

  async function startExtraction() {
    setError(null)
    setData(null)
    setState('extracting')
    transcriptCacheRef.current = new Map()
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true })
    if (!activeTab.id) return
    activeTabIdRef.current = activeTab.id

    chrome.tabs.sendMessage(activeTab.id, { type: 'EXTRACT_ALL' }, (response) => {
      if (chrome.runtime.lastError || !response) {
        setError(t('connectError'))
        setState('idle')
        return
      }
      if (response.error) { setError(response.error); setState('idle'); return }
      setData(response.data)
      transcriptCacheRef.current.set(lang, response.data.transcript)
      setState('done')
      setTab('info')
    })
  }

  // The transcript the user already extracted should follow the UI language
  // too — re-fetch it translated (via YouTube's own caption translation)
  // whenever the language changes, instead of leaving it stuck in whatever
  // language it happened to be extracted in.
  useEffect(() => {
    if (state !== 'done' || !data) return
    const tabId = activeTabIdRef.current
    if (!tabId) return

    const cached = transcriptCacheRef.current.get(lang)
    if (cached) {
      setData((d) => (d ? { ...d, transcript: cached } : d))
      return
    }

    let cancelled = false
    setTranslatingTranscript(true)
    chrome.tabs.sendMessage(tabId, { type: 'FETCH_TRANSCRIPT_LANG', lang }, (response) => {
      setTranslatingTranscript(false)
      if (cancelled || chrome.runtime.lastError || !response?.transcript?.length) return
      transcriptCacheRef.current.set(lang, response.transcript)
      setData((d) => (d ? { ...d, transcript: response.transcript } : d))
    })
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang])

  return (
    <I18nContext.Provider value={i18n}>
      <div
        className={`flex flex-col relative ${feature === 'chooser' ? '' : 'min-h-[560px]'}`}
        style={{ background: 'var(--bg-app)' }}
      >

        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ background: 'var(--bg-header)', borderColor: 'var(--border)' }}>
          {feature !== 'chooser' && (
            <button
              onClick={() => setFeature('chooser')}
              className="transition-colors p-1 -ml-1 rounded hover:opacity-80"
              style={{ color: 'var(--text-faint)' }}
              aria-label={t('back')}
            >
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
              </svg>
            </button>
          )}
          <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center shrink-0 overflow-hidden">
            <img src="/icons/mainelogo.png" className="w-6 h-6 object-contain" alt={t('appName')} />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-semibold text-sm tracking-wide" style={{ color: 'var(--text-primary)' }}>{t('appName')}</span>
            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{t('appSubtitle')}</span>
          </div>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="ml-auto transition-colors p-1 rounded hover:opacity-80"
            style={{ color: 'var(--text-faint)' }}
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
            </svg>
          </button>
        </div>

        {menuOpen && (
          <SettingsMenu
            onClose={() => setMenuOpen(false)}
            onOpenFullSettings={() => { setFeature('settings'); setMenuOpen(false) }}
            onOpenScraper={() => { setFeature('url'); setMenuOpen(false) }}
          />
        )}

        {/* Body */}
        <div className="flex-1 flex flex-col">
          {feature === 'chooser' && (
            <FeatureChooser
              isYouTube={isYouTube}
              onPickVideo={() => setFeature('video')}
              onPickUrl={() => setFeature('url')}
            />
          )}

          {feature === 'settings' && (
            <div className="flex-1 px-4 py-4">
              <SettingsPanel />
            </div>
          )}

          {feature === 'url' && (
            <div className="flex-1 px-4 py-4">
              <ScraperPanel />
            </div>
          )}

          {feature === 'video' && (
            !isYouTube ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8 text-center">
                <div className="w-16 h-16 rounded-2xl border flex items-center justify-center" style={{ background: 'var(--bg-panel)', borderColor: 'var(--border)' }}>
                  <svg width="28" height="28" fill="none" stroke="#dc2626" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-sm mb-1" style={{ color: 'var(--text-primary)' }}>{t('noVideoTitle')}</p>
                  <p className="text-xs leading-relaxed whitespace-pre-line" style={{ color: 'var(--text-muted)' }}>{t('noVideoBody')}</p>
                </div>
              </div>
            ) : (
              <>
                {/* Extract button / status */}
                <div className="px-4 pt-4">
                  {state === 'idle' && (
                    <button
                      onClick={startExtraction}
                      className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 active:bg-red-700 text-white font-semibold text-sm transition-all duration-150 shadow-lg shadow-red-900/30"
                    >
                      {t('extract')}
                    </button>
                  )}

                  {state === 'extracting' && (
                    <div className="w-full py-2.5 rounded-xl border flex items-center justify-center gap-3" style={{ background: 'var(--bg-panel-alt)', borderColor: 'var(--border)' }}>
                      <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                      <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{t('extracting')}</span>
                    </div>
                  )}

                  {state === 'done' && (
                    <button
                      onClick={startExtraction}
                      className="w-full py-2 rounded-xl border text-xs font-medium transition-all duration-150 hover:opacity-80"
                      style={{ borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}
                    >
                      {t('reExtract')}
                    </button>
                  )}

                  {error && (
                    <div className="mt-3 flex items-start gap-2 p-3 rounded-xl bg-red-950/40 border border-red-900/40">
                      <span className="text-red-400 text-xs leading-relaxed">{error}</span>
                    </div>
                  )}
                </div>

                {/* Tabs */}
                {state === 'done' && data && (
                  <>
                    <div className="flex gap-1 px-4 mt-4">
                      {TAB_ORDER.map((id) => (
                        <button
                          key={id}
                          onClick={() => setTab(id)}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                            tab === id ? 'bg-red-600 text-white shadow-md shadow-red-900/30' : 'hover:bg-white/5'
                          }`}
                          style={tab === id ? undefined : { color: 'var(--text-muted)' }}
                        >
                          {t(TAB_LABELS[id])}
                        </button>
                      ))}
                    </div>

                    <div className="flex-1 px-4 py-4 overflow-y-auto">
                      {tab === 'info' && <MetadataPanel meta={data.metadata} />}
                      {tab === 'transcript' && (
                        <TranscriptPanel transcript={data.transcript} translating={translatingTranscript} />
                      )}
                      {tab === 'summary' && <SummaryPanel data={data} />}
                    </div>
                  </>
                )}
              </>
            )
          )}
        </div>
      </div>
    </I18nContext.Provider>
  )
}
