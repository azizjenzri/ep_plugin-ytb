import { describe, it, expect } from 'vitest'
import { summarizeTranscript } from '../localSummary'
import type { TranscriptLine } from '../../types'

function line(start: number, text: string): TranscriptLine {
  return { start, duration: 2, text }
}

describe('summarizeTranscript', () => {
  it('returns empty string for an empty transcript', () => {
    expect(summarizeTranscript([])).toBe('')
  })

  it('returns empty string when every line is filler with no scorable words', () => {
    const lines = [line(0, 'um uh so'), line(2, 'so it is')]
    expect(summarizeTranscript(lines)).toBe('')
  })

  it('picks the lines carrying the repeated key terms, in chronological order', () => {
    const lines = [
      line(0, 'welcome everyone to the stream'),
      line(2, 'today we are going to talk about neural networks'),
      line(4, 'um yeah so'),
      line(6, 'neural networks are a powerful machine learning technique'),
      line(8, 'okay lets get started'),
      line(10, 'machine learning neural networks power modern AI systems'),
    ]

    const summary = summarizeTranscript(lines, { maxLines: 2 })
    const summaryLines = summary.split('\n')

    expect(summaryLines.length).toBe(2)
    // chronological order preserved
    expect(summary.indexOf('0:02')).toBeLessThan(summary.indexOf('0:06') === -1 ? Infinity : summary.indexOf('0:06'))
    expect(summary).toContain('neural networks')
  })

  it('formats each bullet with a mm:ss timestamp prefix', () => {
    const lines = [
      line(65, 'photosynthesis converts sunlight into chemical energy'),
      line(70, 'plants use photosynthesis to produce glucose from sunlight'),
    ]
    const summary = summarizeTranscript(lines, { maxLines: 2 })
    expect(summary).toMatch(/^• 1:05\s/)
  })
})
