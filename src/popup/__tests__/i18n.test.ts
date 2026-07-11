import { describe, it, expect } from 'vitest'
import { translate, LANGUAGES, type TranslationKey } from '../i18n'

const EN_KEYS: TranslationKey[] = [
  'appName', 'appSubtitle', 'tabInfo', 'tabTranscript', 'tabSummary', 'tabSettings',
  'noVideoTitle', 'noVideoBody', 'extract', 'extracting', 'reExtract', 'connectError',
  'menuLanguage', 'menuTheme', 'themeLight', 'themeDark', 'themeSystem', 'moreSettings',
  'metaTitle', 'metaChannel', 'metaViews', 'metaDuration', 'metaUploaded', 'transcriptLines',
  'copyAll', 'copied', 'searchPlaceholder', 'noTranscript', 'noResults', 'quickSummary',
  'quickSummaryHint', 'generateAiSummaryInstead', 'localSummarySource', 'aiSummarySource',
  'copy', 'back', 'localSummaryTooShort',
]

describe('translate', () => {
  it('every language defines a non-empty string for every key', () => {
    for (const { code } of LANGUAGES) {
      for (const key of EN_KEYS) {
        const value = translate(code, key)
        expect(value, `${code}.${key} should be a non-empty string`).toBeTruthy()
      }
    }
  })

  it('interpolates {n}-style variables', () => {
    expect(translate('en', 'transcriptLines', { n: 42 })).toBe('42 lines')
    expect(translate('fr', 'transcriptLines', { n: 3 })).toBe('3 lignes')
  })

  it('marks Arabic as the only RTL language', () => {
    const rtl = LANGUAGES.filter((l) => l.rtl).map((l) => l.code)
    expect(rtl).toEqual(['ar'])
  })
})
