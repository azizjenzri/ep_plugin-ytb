import type { TranscriptLine } from '../types'

/**
 * Purely extractive, offline summarizer: no LLM, no network call, no API
 * key. Scores each transcript line by how many "important" (frequent,
 * non-stopword) terms it contains, then keeps the highest-scoring lines in
 * their original chronological order.
 *
 * This works well specifically because YouTube auto-captions arrive
 * pre-segmented into short phrases — we treat each caption line as a
 * candidate summary sentence rather than trying to re-split on punctuation
 * that auto-captions usually don't have.
 */

const STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'if', 'then', 'so', 'to', 'of', 'in',
  'on', 'at', 'for', 'with', 'about', 'as', 'by', 'is', 'are', 'was', 'were',
  'be', 'been', 'being', 'this', 'that', 'these', 'those', 'it', 'its',
  'i', 'you', 'he', 'she', 'we', 'they', 'them', 'his', 'her', 'our', 'your',
  'their', 'my', 'me', 'us', 'him', 'do', 'does', 'did', 'have', 'has', 'had',
  'not', 'no', 'yes', 'just', 'like', 'so', 'get', 'got', 'go', 'going',
  'can', 'could', 'will', 'would', 'should', 'up', 'out', 'all', 'there',
  'here', 'what', 'when', 'where', 'who', 'how', 'why', 'which', 'from',
  'into', 'over', 'again', 'also', 'very', 'really', 'okay', 'ok', 'um', 'uh',
  'know', 'think', 'want', 'one', 'now', 'right', 'well', 'because', 'more',
])

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w))
}

export interface LocalSummaryOptions {
  /** number of transcript lines to keep, default scales with transcript length */
  maxLines?: number
}

/** Returns a bullet-point extractive summary, or '' if the transcript is too sparse to summarize. */
export function summarizeTranscript(lines: TranscriptLine[], options: LocalSummaryOptions = {}): string {
  const usable = lines.filter((l) => l.text.trim().length > 0)
  if (usable.length === 0) return ''

  // Global term frequency across the whole transcript.
  const freq = new Map<string, number>()
  for (const line of usable) {
    for (const word of tokenize(line.text)) {
      freq.set(word, (freq.get(word) ?? 0) + 1)
    }
  }

  // Score each line by its average term importance, so short filler lines
  // ("yeah okay so") don't win just by chance and long lines aren't
  // auto-favored just for having more words.
  const scored = usable.map((line, index) => {
    const words = tokenize(line.text)
    const score = words.length === 0
      ? 0
      : words.reduce((sum, w) => sum + (freq.get(w) ?? 0), 0) / words.length
    return { line, index, score }
  })

  const maxLines = options.maxLines ?? Math.min(10, Math.max(4, Math.round(usable.length * 0.08)))

  const top = [...scored]
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxLines)
    .sort((a, b) => a.index - b.index) // restore chronological order

  if (top.length === 0) return ''

  return top.map(({ line }) => `• ${formatTimestamp(line.start)}  ${line.text.trim()}`).join('\n')
}

function formatTimestamp(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}
