import { useEffect, useState } from 'react'
import { getDiagnostics, clearDiagnostics } from '../../diagnostics'
import type { Provider } from '../providerSettings'

export default function SettingsPanel() {
  const [provider, setProvider] = useState<Provider>('anthropic')
  const [apiKey, setApiKey] = useState('')
  const [openaiApiKey, setOpenaiApiKey] = useState('')
  const [saved, setSaved] = useState(false)
  const [show, setShow] = useState(false)
  const [diagnosticsCount, setDiagnosticsCount] = useState(0)

  useEffect(() => {
    getDiagnostics().then((entries) => setDiagnosticsCount(entries.length))
  }, [])

  async function exportDiagnostics() {
    const entries = await getDiagnostics()
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `echoparrot-diagnostics-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function handleClearDiagnostics() {
    await clearDiagnostics()
    setDiagnosticsCount(0)
  }

  useEffect(() => {
    chrome.storage.local.get(['provider', 'apiKey', 'openaiApiKey'], (r) => {
      if (r.provider) setProvider(r.provider as Provider)
      if (r.apiKey) setApiKey(r.apiKey as string)
      if (r.openaiApiKey) setOpenaiApiKey(r.openaiApiKey as string)
    })
  }, [])

  function save() {
    chrome.storage.local.set({ provider, apiKey, openaiApiKey }, () => {
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>AI Provider</label>
        <div className="grid grid-cols-2 gap-2">
          {(['anthropic', 'openai'] as Provider[]).map((p) => (
            <button
              key={p}
              onClick={() => setProvider(p)}
              className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                provider === p
                  ? 'border-red-700 bg-red-950/40 text-white'
                  : 'hover:opacity-80'
              }`}
              style={provider === p ? undefined : { borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}
            >
              {p === 'anthropic' ? 'Anthropic (Claude)' : 'OpenAI (GPT)'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
          {provider === 'anthropic' ? 'Anthropic API Key' : 'OpenAI API Key'}
        </label>
        <div className="relative">
          <input
            type={show ? 'text' : 'password'}
            value={provider === 'anthropic' ? apiKey : openaiApiKey}
            onChange={(e) =>
              provider === 'anthropic' ? setApiKey(e.target.value) : setOpenaiApiKey(e.target.value)
            }
            placeholder={provider === 'anthropic' ? 'sk-ant-…' : 'sk-…'}
            className="w-full border focus:border-red-800 rounded-xl px-3 py-2.5 text-sm outline-none transition-colors pr-10"
            style={{ background: 'var(--bg-panel)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
          />
          <button
            onClick={() => setShow(!show)}
            className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors hover:opacity-80"
            style={{ color: 'var(--text-faint)' }}
          >
            {show ? (
              <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
              </svg>
            ) : (
              <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
              </svg>
            )}
          </button>
        </div>
        <p className="text-[11px]" style={{ color: 'var(--text-faint)' }}>
          {provider === 'anthropic'
            ? 'Get your key at console.anthropic.com · stored locally only'
            : 'Get your key at platform.openai.com · stored locally only'}
        </p>
      </div>

      <button
        onClick={save}
        className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all ${
          saved
            ? 'bg-green-700 text-white'
            : 'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-900/30'
        }`}
      >
        {saved ? '✓ Saved' : 'Save Settings'}
      </button>

      <div className="flex flex-col gap-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Diagnostics</label>
          <span className="text-[11px]" style={{ color: 'var(--text-faint)' }}>{diagnosticsCount} logged error{diagnosticsCount === 1 ? '' : 's'}</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportDiagnostics}
            disabled={!diagnosticsCount}
            className="flex-1 py-2 rounded-xl border text-xs font-medium transition-all hover:opacity-80 disabled:opacity-40"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}
          >
            Export
          </button>
          <button
            onClick={handleClearDiagnostics}
            disabled={!diagnosticsCount}
            className="flex-1 py-2 rounded-xl border text-xs font-medium transition-all hover:opacity-80 disabled:opacity-40"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}
          >
            Clear
          </button>
        </div>
        <p className="text-[11px]" style={{ color: 'var(--text-faint)' }}>
          Errors from extraction/summary are logged locally only. Export the file if you need to send it to support.
        </p>
      </div>

      <div className="pt-2 border-t text-center" style={{ borderColor: 'var(--border)' }}>
        <p className="text-[10px]" style={{ color: 'var(--text-faint)' }}>EchoParrot v1.0 · YouTube & Website Extractor</p>
      </div>
    </div>
  )
}
