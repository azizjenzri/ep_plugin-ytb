import { extractMetadata } from './metadata'
import { fetchTranscript, fetchTranscriptInLanguage } from './transcript'
import { logDiagnostic } from '../diagnostics'
import type { VideoMetadata, TranscriptLine } from '../types'

const EMPTY_METADATA: VideoMetadata = {
  title: '', channel: '', views: '', duration: '', uploadDate: '', url: '', videoId: '',
}
const EMPTY_TRANSCRIPT: TranscriptLine[] = []

/** No single extractor is allowed to hang the popup forever. */
const EXTRACT_TIMEOUT_MS = 15000

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs)
    promise.then(
      (value) => { clearTimeout(timer); resolve(value) },
      (error) => { clearTimeout(timer); reject(error) }
    )
  })
}

/**
 * Runs an extractor and guarantees it resolves — never rejects, never hangs
 * past the timeout. Any failure (thrown error, rejected promise, timeout)
 * is logged and swallowed in favor of the fallback value, so one broken
 * subsystem (a YouTube DOM change, a network hiccup) can never take the
 * whole response down with it.
 */
async function safeExtract<T>(label: string, run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await withTimeout(run(), EXTRACT_TIMEOUT_MS, label)
  } catch (e) {
    try { await logDiagnostic(label, e) } catch { /* diagnostics storage itself must never throw upward */ }
    return fallback
  }
}

/** Guarantees sendResponse fires exactly once, even across multiple async paths racing to respond. */
function respondOnce(sendResponse: (response: unknown) => void): (response: unknown) => void {
  let responded = false
  return (response) => {
    if (responded) return
    responded = true
    try { sendResponse(response) } catch { /* popup gone — nothing to deliver to */ }
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'EXTRACT_ALL') {
    const respond = respondOnce(sendResponse)

    ;(async () => {
      const [metadata, transcript] = await Promise.all([
        safeExtract('extractMetadata', extractMetadata, EMPTY_METADATA),
        safeExtract('fetchTranscript', fetchTranscript, EMPTY_TRANSCRIPT),
      ])
      respond({ data: { metadata, transcript } })
    })().catch(async (e) => {
      // Unreachable in practice — safeExtract already swallows everything —
      // but this is the backstop that guarantees the popup never spins forever.
      try { await logDiagnostic('EXTRACT_ALL', e) } catch { /* ignore */ }
      respond({ data: { metadata: EMPTY_METADATA, transcript: EMPTY_TRANSCRIPT } })
    })

    return true // keep the message channel open for the async response
  }

  if (message?.type === 'FETCH_TRANSCRIPT_LANG') {
    const respond = respondOnce(sendResponse)
    const lang = typeof message.lang === 'string' ? message.lang : ''

    ;(async () => {
      const transcript = await safeExtract(
        'fetchTranscriptInLanguage',
        () => fetchTranscriptInLanguage(lang),
        null
      )
      respond({ transcript })
    })().catch(async (e) => {
      try { await logDiagnostic('FETCH_TRANSCRIPT_LANG', e) } catch { /* ignore */ }
      respond({ transcript: null })
    })

    return true
  }

  return false
})
