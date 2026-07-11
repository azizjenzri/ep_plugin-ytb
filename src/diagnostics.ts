export interface DiagnosticEntry {
  timestamp: string
  context: string
  message: string
  stack?: string
  videoUrl?: string
}

const STORAGE_KEY = 'diagnostics'
const MAX_ENTRIES = 100

// Local-only error log so we can debug customer reports without a telemetry
// backend. Ring-buffered in chrome.storage.local; exported on demand from Settings.
export async function logDiagnostic(context: string, error: unknown): Promise<void> {
  const entry: DiagnosticEntry = {
    timestamp: new Date().toISOString(),
    context,
    message: error instanceof Error ? error.message : String(error),
    stack: error instanceof Error ? error.stack : undefined,
    videoUrl: typeof location !== 'undefined' ? location.href : undefined,
  }

  try {
    const { [STORAGE_KEY]: existing = [] } = await chrome.storage.local.get(STORAGE_KEY)
    const entries: DiagnosticEntry[] = Array.isArray(existing) ? existing : []
    entries.push(entry)
    while (entries.length > MAX_ENTRIES) entries.shift()
    await chrome.storage.local.set({ [STORAGE_KEY]: entries })
  } catch {
    // storage itself is unavailable — nothing more we can do locally
  }
}

export async function getDiagnostics(): Promise<DiagnosticEntry[]> {
  const { [STORAGE_KEY]: existing = [] } = await chrome.storage.local.get(STORAGE_KEY)
  return Array.isArray(existing) ? existing : []
}

export async function clearDiagnostics(): Promise<void> {
  await chrome.storage.local.remove(STORAGE_KEY)
}
