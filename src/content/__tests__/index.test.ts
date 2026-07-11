import { describe, it, expect, vi, beforeEach } from 'vitest'

const extractMetadataMock = vi.fn()
const fetchTranscriptMock = vi.fn()
const fetchTranscriptInLanguageMock = vi.fn()
const logDiagnosticMock = vi.fn().mockResolvedValue(undefined)

vi.mock('../metadata', () => ({ extractMetadata: extractMetadataMock }))
vi.mock('../transcript', () => ({
  fetchTranscript: fetchTranscriptMock,
  fetchTranscriptInLanguage: fetchTranscriptInLanguageMock,
}))
vi.mock('../../diagnostics', () => ({ logDiagnostic: logDiagnosticMock }))

type Listener = (message: unknown, sender: unknown, sendResponse: (response: unknown) => void) => boolean

/** Loads content/index.ts fresh and captures the listener it registers with chrome.runtime.onMessage. */
async function loadListener(): Promise<Listener> {
  let captured: Listener | undefined
  vi.stubGlobal('chrome', {
    runtime: {
      onMessage: {
        addListener: (fn: Listener) => { captured = fn },
      },
    },
  })
  vi.resetModules()
  await import('../index')
  if (!captured) throw new Error('listener was not registered')
  return captured
}

const METADATA = { title: 't', channel: 'c', views: 'v', duration: 'd', uploadDate: 'u', url: 'url', videoId: 'id' }
const TRANSCRIPT = [{ start: 0, duration: 1, text: 'hi' }]

beforeEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
  extractMetadataMock.mockReset()
  fetchTranscriptMock.mockReset()
  fetchTranscriptInLanguageMock.mockReset()
  logDiagnosticMock.mockClear()
})

describe('EXTRACT_ALL message handler', () => {
  it('ignores unrelated message types', async () => {
    const listener = await loadListener()
    const sendResponse = vi.fn()
    const keepChannelOpen = listener({ type: 'SOMETHING_ELSE' }, {}, sendResponse)
    expect(keepChannelOpen).toBe(false)
    expect(sendResponse).not.toHaveBeenCalled()
  })

  it('resolves with both results when everything succeeds', async () => {
    extractMetadataMock.mockResolvedValue(METADATA)
    fetchTranscriptMock.mockResolvedValue(TRANSCRIPT)
    const listener = await loadListener()

    const data = await new Promise((resolve) => {
      listener({ type: 'EXTRACT_ALL' }, {}, (response) => resolve((response as { data: unknown }).data))
    })

    expect(data).toEqual({ metadata: METADATA, transcript: TRANSCRIPT })
  })

  it('falls back to empty metadata when extractMetadata throws, without dropping the transcript', async () => {
    extractMetadataMock.mockRejectedValue(new Error('DOM changed'))
    fetchTranscriptMock.mockResolvedValue(TRANSCRIPT)
    const listener = await loadListener()

    const data = await new Promise<{ metadata: unknown; transcript: unknown }>((resolve) => {
      listener({ type: 'EXTRACT_ALL' }, {}, (response) => resolve((response as { data: typeof data }).data))
    })

    expect(data.transcript).toEqual(TRANSCRIPT)
    expect(data.metadata).toEqual({ title: '', channel: '', views: '', duration: '', uploadDate: '', url: '', videoId: '' })
    expect(logDiagnosticMock).toHaveBeenCalledWith('extractMetadata', expect.any(Error))
  })

  it('falls back to empty transcript when fetchTranscript hangs past the timeout', async () => {
    vi.useFakeTimers()
    extractMetadataMock.mockResolvedValue(METADATA)
    fetchTranscriptMock.mockImplementation(() => new Promise(() => {})) // never resolves
    const listener = await loadListener()

    let data: { metadata: unknown; transcript: unknown } | undefined
    listener({ type: 'EXTRACT_ALL' }, {}, (response) => { data = (response as { data: typeof data }).data })

    await vi.advanceTimersByTimeAsync(15000)

    expect(data?.metadata).toEqual(METADATA)
    expect(data?.transcript).toEqual([])
    expect(logDiagnosticMock).toHaveBeenCalledWith('fetchTranscript', expect.any(Error))
    vi.useRealTimers()
  })

  it('never calls sendResponse more than once', async () => {
    extractMetadataMock.mockResolvedValue(METADATA)
    fetchTranscriptMock.mockResolvedValue(TRANSCRIPT)
    const listener = await loadListener()
    const sendResponse = vi.fn()

    await new Promise<void>((resolve) => {
      listener({ type: 'EXTRACT_ALL' }, {}, (response) => { sendResponse(response); resolve() })
    })

    expect(sendResponse).toHaveBeenCalledTimes(1)
  })
})

describe('FETCH_TRANSCRIPT_LANG message handler', () => {
  it('returns a translated transcript on success', async () => {
    fetchTranscriptInLanguageMock.mockResolvedValue(TRANSCRIPT)
    const listener = await loadListener()

    const response = await new Promise<{ transcript: unknown }>((resolve) => {
      listener({ type: 'FETCH_TRANSCRIPT_LANG', lang: 'fr' }, {}, (r) => resolve(r as { transcript: unknown }))
    })

    expect(fetchTranscriptInLanguageMock).toHaveBeenCalledWith('fr')
    expect(response.transcript).toEqual(TRANSCRIPT)
  })

  it('resolves with null (not an error/hang) when translation is unavailable', async () => {
    fetchTranscriptInLanguageMock.mockResolvedValue(null)
    const listener = await loadListener()

    const response = await new Promise<{ transcript: unknown }>((resolve) => {
      listener({ type: 'FETCH_TRANSCRIPT_LANG', lang: 'de' }, {}, (r) => resolve(r as { transcript: unknown }))
    })

    expect(response.transcript).toBeNull()
  })

  it('resolves with null when fetchTranscriptInLanguage throws, and logs it', async () => {
    fetchTranscriptInLanguageMock.mockRejectedValue(new Error('network down'))
    const listener = await loadListener()

    const response = await new Promise<{ transcript: unknown }>((resolve) => {
      listener({ type: 'FETCH_TRANSCRIPT_LANG', lang: 'es' }, {}, (r) => resolve(r as { transcript: unknown }))
    })

    expect(response.transcript).toBeNull()
    expect(logDiagnosticMock).toHaveBeenCalledWith('fetchTranscriptInLanguage', expect.any(Error))
  })
})
