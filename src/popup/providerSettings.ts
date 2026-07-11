export type Provider = 'anthropic' | 'openai'

export interface ProviderConfig {
  provider: Provider
  apiKey: string
}

/** Reads the active AI provider and its saved API key from extension storage. */
export async function getProviderConfig(): Promise<ProviderConfig> {
  const result = await chrome.storage.local.get(['provider', 'apiKey', 'openaiApiKey'])
  const provider = ((result.provider as string | undefined) ?? 'anthropic') as Provider
  const apiKey = provider === 'openai'
    ? ((result.openaiApiKey as string | undefined) ?? '')
    : ((result.apiKey as string | undefined) ?? '')
  return { provider, apiKey }
}
