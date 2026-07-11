import type { TranscriptLine } from '../types'

function wait(ms: number) { return new Promise((r) => setTimeout(r, ms)) }

export function parseTimestamp(ts: string): number {
  const parts = ts.trim().split(':').map(Number)
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
  if (parts.length === 2) return parts[0] * 60 + parts[1]
  return 0
}

export function dedupe(lines: TranscriptLine[]): TranscriptLine[] {
  const seen = new Set<string>()
  return lines.filter((l) => {
    const key = `${Math.round(l.start)}_${l.text}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

// Poll for a condition until it's truthy or the timeout elapses
async function pollUntil<T>(fn: () => T | null, timeoutMs: number, intervalMs = 250): Promise<T | null> {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    const result = fn()
    if (result) return result
    await wait(intervalMs)
  }
  return fn()
}

// Read from the transcript panel if it's already open or can be opened
async function scrapeTranscriptPanel(): Promise<TranscriptLine[] | null> {
  // Check if panel is already rendered
  let segments = document.querySelectorAll('ytd-transcript-segment-renderer')

  if (!segments.length) {
    // Try clicking the "Show transcript" button in the description area
    const buttons = Array.from(document.querySelectorAll('button, tp-yt-paper-button, yt-button-shape button'))
    const transcriptBtn = buttons.find((b) =>
      b.textContent?.toLowerCase().includes('transcript') ||
      b.getAttribute('aria-label')?.toLowerCase().includes('transcript')
    )
    if (transcriptBtn) {
      ;(transcriptBtn as HTMLElement).click()
      const found = await pollUntil(
        () => {
          const s = document.querySelectorAll('ytd-transcript-segment-renderer')
          return s.length ? s : null
        },
        6000
      )
      if (found) segments = found
    }
  }

  if (!segments.length) {
    // Try via the 3-dot menu below the video
    const moreBtn = document.querySelector<HTMLElement>(
      'ytd-video-primary-info-renderer #button-shape button, ' +
      '#above-the-fold #menu button[aria-label], ' +
      'ytd-menu-renderer #button button'
    )
    if (moreBtn) {
      moreBtn.click()
      await wait(600)
      const menuItems = Array.from(document.querySelectorAll(
        'ytd-menu-service-item-renderer, tp-yt-paper-item, yt-formatted-string'
      ))
      const item = menuItems.find((el) => el.textContent?.toLowerCase().includes('transcript'))
      if (item) {
        ;(item as HTMLElement).click()
        const found = await pollUntil(
          () => {
            const s = document.querySelectorAll('ytd-transcript-segment-renderer')
            return s.length ? s : null
          },
          6000
        )
        if (found) segments = found
      }
    }
  }

  if (!segments.length) return null
  return parseSegmentElements(segments)
}

// Pure DOM-parsing step, split out from scrapeTranscriptPanel so it can be
// unit-tested against fixture markup without simulating clicks/timers.
export function parseSegmentElements(segments: NodeListOf<Element> | Element[]): TranscriptLine[] | null {
  const lines: TranscriptLine[] = []
  segments.forEach((seg) => {
    const timeEl = seg.querySelector(
      '.segment-timestamp, [class*="timestamp"], yt-formatted-string[class*="timestamp"]'
    )
    const textEl = seg.querySelector(
      '.segment-text, [class*="segment-text"], yt-formatted-string:not([class*="timestamp"])'
    )
    const text = textEl?.textContent?.trim() ?? ''
    const timeStr = timeEl?.textContent?.trim() ?? '0:00'
    if (text) lines.push({ start: parseTimestamp(timeStr), duration: 0, text })
  })

  return lines.length ? lines : null
}

// Parse ytInitialPlayerResponse from page scripts
function extractPlayerResponse(): Record<string, unknown> | null {
  const scripts = Array.from(document.querySelectorAll('script'))
  for (const script of scripts) {
    const text = script.textContent ?? ''
    const idx = text.indexOf('ytInitialPlayerResponse')
    if (idx === -1) continue
    const start = text.indexOf('{', idx)
    if (start === -1) continue
    let depth = 0, i = start
    while (i < text.length) {
      const ch = text[i]
      if (ch === '"') {
        i++
        while (i < text.length) {
          if (text[i] === '\\') { i += 2; continue }
          if (text[i] === '"') break
          i++
        }
      } else if (ch === '{') depth++
      else if (ch === '}') {
        depth--
        if (depth === 0) {
          try { return JSON.parse(text.slice(start, i + 1)) as Record<string, unknown> } catch { break }
        }
      }
      i++
    }
  }
  return null
}

export function parseXml(xml: string): TranscriptLine[] {
  const doc = new DOMParser().parseFromString(xml, 'text/xml')
  return Array.from(doc.querySelectorAll('text'))
    .map((el) => ({
      start: parseFloat(el.getAttribute('start') ?? '0'),
      duration: parseFloat(el.getAttribute('dur') ?? '0'),
      text: (el.textContent ?? '')
        .replace(/&amp;/g, '&').replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim(),
    }))
    .filter((l) => l.text.length > 0)
}

export interface CaptionTrack { baseUrl: string; languageCode: string }

// Prefer English if available, otherwise accept whatever track exists (any language).
// Regression guard: this used to hard-filter to ['en', 'ar'] and silently drop every
// other language (see the French/Arabic-only bug).
export function selectCaptionTrack(tracks: CaptionTrack[]): CaptionTrack | null {
  if (!tracks.length) return null
  return tracks.find((t) => t.languageCode.startsWith('en')) ?? tracks[0]
}

function getCaptionTracks(player: Record<string, unknown>): CaptionTrack[] {
  return ((
    (player.captions as Record<string, unknown>)
      ?.playerCaptionsTracklistRenderer as Record<string, unknown>
  )?.captionTracks as CaptionTrack[] | undefined) ?? []
}

/**
 * Fetches a caption track's timed text XML. When `tlang` is given, asks
 * YouTube's own server-side caption translation to produce that language
 * (works even if only one manual/auto track exists in the video's original
 * language) — this is YouTube translating, not us calling an AI API.
 */
async function fetchTrackXml(track: CaptionTrack, tlang?: string): Promise<string | null> {
  const base = track.baseUrl.split('&fmt=')[0]
  const tlangParam = tlang ? `&tlang=${encodeURIComponent(tlang)}` : ''
  for (const suffix of ['', '&fmt=xml', '&fmt=srv1', '&fmt=srv3']) {
    try {
      const res = await fetch(base + tlangParam + suffix)
      if (!res.ok) continue
      const text = await res.text()
      if (text.includes('<text')) return text
    } catch { continue }
  }
  return null
}

async function fetchFromCaptionUrl(): Promise<TranscriptLine[]> {
  const player = extractPlayerResponse()
  if (!player) return []

  const track = selectCaptionTrack(getCaptionTracks(player))
  if (!track?.baseUrl) return []

  const xml = await fetchTrackXml(track)
  return xml ? parseXml(xml) : []
}

export async function fetchTranscript(): Promise<TranscriptLine[]> {
  // Primary: scrape the YouTube transcript panel (any language, no API)
  try {
    const panel = await scrapeTranscriptPanel()
    if (panel && panel.length > 0) return dedupe(panel)
  } catch { /* fall through */ }

  // Fallback: fetch caption XML
  try {
    const lines = await fetchFromCaptionUrl()
    if (lines.length > 0) return dedupe(lines)
  } catch { /* fall through */ }

  return []
}

/**
 * Re-fetches the transcript translated into `lang` (an ISO 639-1 code, e.g.
 * 'fr', 'es', 'de', 'ar'). Prefers an existing track that's already in that
 * language (better quality than machine translation) and only falls back to
 * YouTube's `tlang` auto-translation when no native track matches.
 *
 * Returns null when translation isn't possible at all (no player response,
 * no caption tracks, network failure) so the caller can distinguish "keep
 * showing what we have" from "there was genuinely nothing to translate".
 */
export async function fetchTranscriptInLanguage(lang: string): Promise<TranscriptLine[] | null> {
  const player = extractPlayerResponse()
  if (!player) return null

  const tracks = getCaptionTracks(player)
  if (!tracks.length) return null

  const nativeMatch = tracks.find((t) => t.languageCode.split('-')[0] === lang)
  const track = nativeMatch ?? tracks[0]
  const xml = await fetchTrackXml(track, nativeMatch ? undefined : lang)
  if (!xml) return null

  const lines = parseXml(xml)
  return lines.length ? dedupe(lines) : null
}
