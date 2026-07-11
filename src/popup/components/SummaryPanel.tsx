import { useState } from 'react'
import type { VideoData } from '../../types'
import { logDiagnostic } from '../../diagnostics'
import { summarizeTranscript } from '../localSummary'
import { useI18n } from '../i18n'

interface Props { data: VideoData }

export default function SummaryPanel({ data }: Props) {
  const { t } = useI18n()
  const [summary, setSummary] = useState('')
  const [source, setSource] = useState<'local' | 'ai' | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [activeProvider, setActiveProvider] = useState<'anthropic' | 'openai'>('anthropic')

  function generateLocal() {
    setError('')
    const text = summarizeTranscript(data.transcript)
    if (!text) {
      setError(t('localSummaryTooShort'))
      return
    }
    setSource('local')
    setSummary(text)
  }

  async function generate() {
    const result = await chrome.storage.local.get(['provider', 'apiKey', 'openaiApiKey'])
    const provider = ((result.provider as string | undefined) ?? 'anthropic') as 'anthropic' | 'openai'
    setActiveProvider(provider)
    const apiKey = provider === 'openai'
      ? (result.openaiApiKey as string | undefined)
      : (result.apiKey as string | undefined)

    if (!apiKey) {
      setError(`Add your ${provider === 'openai' ? 'OpenAI' : 'Anthropic'} API key in Settings first.`)
      return
    }
    setLoading(true); setError(''); setSummary(''); setSource('ai')

    const transcript = data.transcript.map((l) => l.text).join(' ')
    const prompt = `Summarize this YouTube video in 4-5 concise bullet points. Focus on key insights and main topics.

Title: ${data.metadata.title}
Channel: ${data.metadata.channel}
Duration: ${data.metadata.duration}

Transcript:
${transcript.slice(0, 8000)}

Write only the bullet points, no intro sentence:`

    try {
      const text = provider === 'openai'
        ? await generateWithOpenAI(apiKey, prompt)
        : await generateWithAnthropic(apiKey, prompt)
      setSummary(text)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error generating summary')
      await logDiagnostic(`generateSummary:${provider}`, e)
    } finally {
      setLoading(false)
    }
  }

  async function generateWithAnthropic(apiKey: string, prompt: string): Promise<string> {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
      }),
    })
    if (!res.ok) { const e = await res.json(); throw new Error(e.error?.message ?? `HTTP ${res.status}`) }
    const json = await res.json()
    return json.content[0].text
  }

  async function generateWithOpenAI(apiKey: string, prompt: string): Promise<string> {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
      }),
    })
    if (!res.ok) { const e = await res.json(); throw new Error(e.error?.message ?? `HTTP ${res.status}`) }
    const json = await res.json()
    return json.choices[0].message.content
  }

  function copy() {
    navigator.clipboard.writeText(summary)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <div className="p-3 rounded-xl bg-red-950/40 border border-red-900/40 text-red-400 text-xs">{error}</div>
      )}

      {!summary && !loading && (
        <div className="flex flex-col gap-2">
          <button
            onClick={generateLocal}
            className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 active:bg-red-700 text-white font-semibold text-sm transition-all shadow-lg shadow-red-900/30"
          >
            {t('quickSummary')}
          </button>
          <p className="text-[11px] text-center -mt-1" style={{ color: 'var(--text-faint)' }}>{t('quickSummaryHint')}</p>
          <button
            onClick={generate}
            className="w-full py-2.5 rounded-xl border text-xs font-medium transition-all hover:opacity-80"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}
          >
            {t('generateAiSummaryInstead')}
          </button>
        </div>
      )}

      {loading && (
        <div className="flex flex-col items-center gap-3 py-10">
          <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {activeProvider === 'openai' ? 'GPT is reading the video…' : 'Claude is reading the video…'}
          </span>
        </div>
      )}

      {summary && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px]" style={{ color: 'var(--text-faint)' }}>
              {source === 'local' ? t('localSummarySource') : t('aiSummarySource')}
            </span>
          </div>
          <div className="rounded-xl border p-4 text-sm whitespace-pre-wrap leading-relaxed" style={{ background: 'var(--bg-panel)', borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
            {summary}
          </div>
          <div className="flex gap-2">
            <button
              onClick={copy}
              className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all border ${
                copied ? 'border-green-800/50 bg-green-900/20 text-green-400' : 'hover:opacity-80'
              }`}
              style={copied ? undefined : { borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}
            >
              {copied ? `✓ ${t('copied')}` : t('copy')}
            </button>
            <button
              onClick={() => { setSummary(''); setSource(null) }}
              className="flex-1 py-2 rounded-xl border text-xs font-medium transition-all hover:opacity-80"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}
            >
              {t('back')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
