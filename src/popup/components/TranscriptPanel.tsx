import { useMemo, useState } from 'react'
import type { TranscriptLine } from '../../types'
import { useI18n } from '../i18n'
import { useCopyFeedback } from '../useCopyFeedback'

interface Props { transcript: TranscriptLine[]; translating?: boolean }

function fmt(s: number) {
  const m = Math.floor(s / 60), sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}

export default function TranscriptPanel({ transcript, translating }: Props) {
  const { t } = useI18n()
  const [search, setSearch] = useState('')
  const { copied, copy } = useCopyFeedback()

  const filtered = useMemo(
    () => (search ? transcript.filter((l) => l.text.toLowerCase().includes(search.toLowerCase())) : transcript),
    [transcript, search],
  )

  function copyAll() {
    copy(transcript.map((l) => l.text).join(' '))
  }

  if (!transcript.length) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
        <div className="w-12 h-12 rounded-xl border flex items-center justify-center" style={{ background: 'var(--bg-panel)', borderColor: 'var(--border)' }}>
          <svg width="20" height="20" fill="none" stroke="var(--text-faint)" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
          </svg>
        </div>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{t('noTranscript')}</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {translating && (
        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px]" style={{ background: 'var(--bg-panel-alt)', color: 'var(--text-muted)' }}>
          <div className="w-3 h-3 border-2 border-red-500 border-t-transparent rounded-full animate-spin shrink-0" />
          {t('translatingTranscript')}
        </div>
      )}
      <div className="flex items-center justify-between">
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{t('transcriptLines', { n: transcript.length })}</span>
        <button
          onClick={copyAll}
          className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg transition-all border ${
            copied ? 'bg-green-900/40 text-green-400 border-transparent' : 'hover:opacity-80'
          }`}
          style={copied ? undefined : { background: 'var(--bg-panel-alt)', color: 'var(--text-muted)', borderColor: 'var(--border)' }}
        >
          {copied ? `✓ ${t('copied')}` : t('copyAll')}
        </button>
      </div>

      <div className="relative">
        <svg className="absolute left-2.5 top-1/2 -translate-y-1/2" width="13" height="13" fill="none" stroke="var(--text-faint)" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
        </svg>
        <input
          type="text"
          placeholder={t('searchPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border rounded-xl pl-8 pr-3 py-2 text-xs outline-none focus:border-red-800 transition-colors"
          style={{ background: 'var(--bg-panel)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
        />
      </div>

      <div className="flex flex-col gap-0.5 max-h-60 overflow-y-auto">
        {filtered.map((line, i) => (
          <div key={i} className="flex gap-3 px-2 py-1.5 rounded-lg hover:bg-white/5 group">
            <span className="text-red-500/70 font-mono text-[10px] pt-px shrink-0 w-8">{fmt(line.start)}</span>
            <span className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{line.text}</span>
          </div>
        ))}
        {!filtered.length && <p className="text-xs text-center py-6" style={{ color: 'var(--text-faint)' }}>{t('noResults')}</p>}
      </div>
    </div>
  )
}
