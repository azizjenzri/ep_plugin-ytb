import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  parseTimestamp,
  dedupe,
  parseSegmentElements,
  parseXml,
  selectCaptionTrack,
  type CaptionTrack,
} from '../transcript'

function loadFixture(name: string): string {
  return readFileSync(join(__dirname, 'fixtures', name), 'utf-8')
}

function segmentsFromFixture(name: string): Element[] {
  document.body.innerHTML = loadFixture(name)
  return Array.from(document.querySelectorAll('ytd-transcript-segment-renderer'))
}

describe('parseTimestamp', () => {
  it('parses mm:ss', () => expect(parseTimestamp('1:23')).toBe(83))
  it('parses hh:mm:ss', () => expect(parseTimestamp('1:02:03')).toBe(3723))
  it('defaults malformed input to 0', () => expect(parseTimestamp('')).toBe(0))
})

describe('dedupe', () => {
  it('drops lines with the same rounded start + text', () => {
    const lines = [
      { start: 1.2, duration: 0, text: 'hello' },
      { start: 1.4, duration: 0, text: 'hello' },
      { start: 5, duration: 0, text: 'world' },
    ]
    expect(dedupe(lines)).toEqual([
      { start: 1.2, duration: 0, text: 'hello' },
      { start: 5, duration: 0, text: 'world' },
    ])
  })
})

describe('parseSegmentElements (DOM scrape)', () => {
  it('extracts timestamp + text from the current YouTube transcript panel markup', () => {
    const segments = segmentsFromFixture('transcript-panel-english.html')
    const lines = parseSegmentElements(segments)
    expect(lines).toHaveLength(3)
    expect(lines?.[0]).toEqual({ start: 0, duration: 0, text: 'Welcome back to the channel' })
    expect(lines?.[2]).toEqual({ start: 83, duration: 0, text: "Let's dive into the code" })
  })

  // Regression guard for the caption-language bug: DOM scraping must work
  // for any language's transcript panel, not just English.
  it('extracts non-Latin script transcripts (Arabic) unchanged', () => {
    const segments = segmentsFromFixture('transcript-panel-arabic.html')
    const lines = parseSegmentElements(segments)
    expect(lines).toHaveLength(2)
    expect(lines?.[0].text).toBe('تتوقف من جزيرة')
    expect(lines?.[0].start).toBe(47)
  })

  it('skips segments with no text and defaults missing timestamps to 0', () => {
    const segments = segmentsFromFixture('transcript-panel-missing-timestamp.html')
    const lines = parseSegmentElements(segments)
    // First segment has text but no timestamp element -> defaults to 0:00
    expect(lines).toEqual([{ start: 0, duration: 0, text: 'No timestamp element in this segment' }])
  })

  it('returns null when there is no usable text at all', () => {
    document.body.innerHTML = '<ytd-transcript-segment-renderer></ytd-transcript-segment-renderer>'
    const segments = Array.from(document.querySelectorAll('ytd-transcript-segment-renderer'))
    expect(parseSegmentElements(segments)).toBeNull()
  })
})

describe('parseXml (caption track fallback)', () => {
  it('parses timed_text XML and unescapes HTML entities', () => {
    const xml = loadFixture('caption-track.xml')
    const lines = parseXml(xml)
    expect(lines).toHaveLength(3)
    expect(lines[0]).toEqual({ start: 0, duration: 2.5, text: 'Bonjour & bienvenue' })
    expect(lines[1].text).toBe("Aujourd'hui on parle de tests")
    expect(lines[2].text).toBe('C\'est "important"')
  })
})

describe('selectCaptionTrack', () => {
  it('returns null when there are no tracks', () => {
    expect(selectCaptionTrack([])).toBeNull()
  })

  it('prefers English when present', () => {
    const tracks: CaptionTrack[] = [
      { baseUrl: 'fr-url', languageCode: 'fr' },
      { baseUrl: 'en-url', languageCode: 'en' },
    ]
    expect(selectCaptionTrack(tracks)?.baseUrl).toBe('en-url')
  })

  // Regression guard: this function used to hard-filter to ['en', 'ar'] only,
  // silently returning nothing for French, German, etc.
  it('falls back to the first available track for any other language', () => {
    const tracks: CaptionTrack[] = [{ baseUrl: 'fr-url', languageCode: 'fr' }]
    expect(selectCaptionTrack(tracks)?.baseUrl).toBe('fr-url')
  })

  it('does not require the track to be Arabic or English specifically', () => {
    const tracks: CaptionTrack[] = [{ baseUrl: 'de-url', languageCode: 'de' }]
    expect(selectCaptionTrack(tracks)).not.toBeNull()
  })
})
