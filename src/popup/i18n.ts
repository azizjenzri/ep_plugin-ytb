import { createContext, useCallback, useContext, useEffect, useState } from 'react'

export type Lang = 'en' | 'fr' | 'es' | 'de' | 'ar'

export const LANGUAGES: { code: Lang; nativeName: string; rtl?: boolean }[] = [
  { code: 'en', nativeName: 'English' },
  { code: 'fr', nativeName: 'Français' },
  { code: 'es', nativeName: 'Español' },
  { code: 'de', nativeName: 'Deutsch' },
  { code: 'ar', nativeName: 'العربية', rtl: true },
]

const STORAGE_KEY = 'uiLanguage'

/** UI copy used across the popup. Keep keys flat; every language must define every key. */
export type TranslationKey = keyof typeof en

const en = {
  appName: 'EchoParrot',
  appSubtitle: 'YouTube & Website Extractor',
  tabInfo: 'Info',
  tabTranscript: 'Transcript',
  tabSummary: 'Summary',
  tabSettings: 'Settings',
  noVideoTitle: 'No video detected',
  noVideoBody: 'Open a YouTube video\nto start extracting content.',
  extract: 'Extract Video Data',
  extracting: 'Extracting content…',
  reExtract: 'Re-extract',
  connectError: 'Could not connect. Please refresh YouTube and try again.',
  menuLanguage: 'Language',
  menuTheme: 'Theme',
  themeLight: 'Light',
  themeDark: 'Dark',
  themeSystem: 'System',
  menuScraper: 'Website scraper',
  moreSettings: 'More settings…',
  scraperTitle: 'Website Scraper',
  scraperBody: 'Crawl any website and extract its pages as structured text in a separate tool.',
  openScraper: 'Open Scraper',
  scraperUrlLabel: 'Scraper app URL',
  targetUrlLabel: 'Page to scrape',
  showAdvanced: 'Scraper app settings…',
  hideAdvanced: 'Hide scraper app settings',
  chooseFeaturePrompt: 'What do you want to do?',
  featureVideoTitle: 'Scrape Video',
  featureVideoBody: 'Extract transcript, metadata, and summary from a YouTube video.',
  featureUrlTitle: 'Scrape Website',
  featureUrlBody: 'Crawl any website and extract its pages as structured text.',
  detected: 'Detected',
  metaTitle: 'Title',
  metaChannel: 'Channel',
  metaViews: 'Views',
  metaDuration: 'Duration',
  metaUploaded: 'Uploaded',
  transcriptLines: '{n} lines',
  copyAll: 'Copy all',
  copied: 'Copied',
  searchPlaceholder: 'Search…',
  noTranscript: 'No transcript available for this video.',
  noResults: 'No results',
  quickSummary: 'Quick Summary',
  quickSummaryHint: 'Extracted from the transcript locally — no AI, no API key, instant.',
  generateAiSummaryInstead: 'Generate AI Summary instead',
  localSummarySource: 'Local extractive summary — no AI used',
  aiSummarySource: 'AI-generated summary',
  copy: 'Copy',
  back: 'Back',
  localSummaryTooShort: 'Transcript is too short to summarize locally.',
  translatingTranscript: 'Translating transcript…',
}

const fr: typeof en = {
  appName: 'EchoParrot',
  appSubtitle: 'Extracteur YouTube et sites web',
  tabInfo: 'Infos',
  tabTranscript: 'Transcription',
  tabSummary: 'Résumé',
  tabSettings: 'Paramètres',
  noVideoTitle: 'Aucune vidéo détectée',
  noVideoBody: 'Ouvrez une vidéo YouTube\npour commencer l’extraction.',
  extract: 'Extraire les données',
  extracting: 'Extraction en cours…',
  reExtract: 'Réextraire',
  connectError: 'Connexion impossible. Actualisez YouTube et réessayez.',
  menuLanguage: 'Langue',
  menuTheme: 'Thème',
  themeLight: 'Clair',
  themeDark: 'Sombre',
  themeSystem: 'Système',
  menuScraper: 'Extracteur de site',
  moreSettings: 'Plus de paramètres…',
  scraperTitle: 'Extracteur de site web',
  scraperBody: 'Explorez n’importe quel site et extrayez ses pages sous forme de texte structuré dans un outil séparé.',
  openScraper: 'Ouvrir le scraper',
  scraperUrlLabel: 'URL de l’outil de scraping',
  targetUrlLabel: 'Page à explorer',
  showAdvanced: 'Paramètres de l’outil de scraping…',
  hideAdvanced: 'Masquer les paramètres de l’outil',
  chooseFeaturePrompt: 'Que voulez-vous faire ?',
  featureVideoTitle: 'Extraire une vidéo',
  featureVideoBody: 'Extrayez la transcription, les métadonnées et un résumé d’une vidéo YouTube.',
  featureUrlTitle: 'Explorer un site',
  featureUrlBody: 'Explorez n’importe quel site et extrayez ses pages sous forme de texte structuré.',
  detected: 'Détecté',
  metaTitle: 'Titre',
  metaChannel: 'Chaîne',
  metaViews: 'Vues',
  metaDuration: 'Durée',
  metaUploaded: 'Publiée',
  transcriptLines: '{n} lignes',
  copyAll: 'Tout copier',
  copied: 'Copié',
  searchPlaceholder: 'Rechercher…',
  noTranscript: 'Aucune transcription disponible pour cette vidéo.',
  noResults: 'Aucun résultat',
  quickSummary: 'Résumé rapide',
  quickSummaryHint: 'Extrait localement de la transcription — sans IA, sans clé API, instantané.',
  generateAiSummaryInstead: 'Générer un résumé IA à la place',
  localSummarySource: 'Résumé extractif local — sans IA',
  aiSummarySource: 'Résumé généré par IA',
  copy: 'Copier',
  back: 'Retour',
  localSummaryTooShort: 'La transcription est trop courte pour un résumé local.',
  translatingTranscript: 'Traduction de la transcription…',
}

const es: typeof en = {
  appName: 'EchoParrot',
  appSubtitle: 'Extractor de YouTube y sitios web',
  tabInfo: 'Info',
  tabTranscript: 'Transcripción',
  tabSummary: 'Resumen',
  tabSettings: 'Ajustes',
  noVideoTitle: 'No se detectó ningún vídeo',
  noVideoBody: 'Abre un vídeo de YouTube\npara empezar a extraer contenido.',
  extract: 'Extraer datos del vídeo',
  extracting: 'Extrayendo contenido…',
  reExtract: 'Volver a extraer',
  connectError: 'No se pudo conectar. Actualiza YouTube e inténtalo de nuevo.',
  menuLanguage: 'Idioma',
  menuTheme: 'Tema',
  themeLight: 'Claro',
  themeDark: 'Oscuro',
  themeSystem: 'Sistema',
  menuScraper: 'Extractor de sitios',
  moreSettings: 'Más ajustes…',
  scraperTitle: 'Extractor de sitios web',
  scraperBody: 'Rastrea cualquier sitio web y extrae sus páginas como texto estructurado en una herramienta separada.',
  openScraper: 'Abrir el scraper',
  scraperUrlLabel: 'URL de la herramienta de scraping',
  targetUrlLabel: 'Página a rastrear',
  showAdvanced: 'Ajustes de la herramienta de scraping…',
  hideAdvanced: 'Ocultar ajustes de la herramienta',
  chooseFeaturePrompt: '¿Qué quieres hacer?',
  featureVideoTitle: 'Extraer vídeo',
  featureVideoBody: 'Extrae la transcripción, los metadatos y un resumen de un vídeo de YouTube.',
  featureUrlTitle: 'Rastrear sitio web',
  featureUrlBody: 'Rastrea cualquier sitio web y extrae sus páginas como texto estructurado.',
  detected: 'Detectado',
  metaTitle: 'Título',
  metaChannel: 'Canal',
  metaViews: 'Vistas',
  metaDuration: 'Duración',
  metaUploaded: 'Publicado',
  transcriptLines: '{n} líneas',
  copyAll: 'Copiar todo',
  copied: 'Copiado',
  searchPlaceholder: 'Buscar…',
  noTranscript: 'No hay transcripción disponible para este vídeo.',
  noResults: 'Sin resultados',
  quickSummary: 'Resumen rápido',
  quickSummaryHint: 'Extraído localmente de la transcripción — sin IA, sin clave API, al instante.',
  generateAiSummaryInstead: 'Generar resumen con IA en su lugar',
  localSummarySource: 'Resumen extractivo local — sin IA',
  aiSummarySource: 'Resumen generado por IA',
  copy: 'Copiar',
  back: 'Atrás',
  localSummaryTooShort: 'La transcripción es demasiado corta para resumirla localmente.',
  translatingTranscript: 'Traduciendo la transcripción…',
}

const de: typeof en = {
  appName: 'EchoParrot',
  appSubtitle: 'YouTube- & Website-Extraktor',
  tabInfo: 'Info',
  tabTranscript: 'Transkript',
  tabSummary: 'Zusammenfassung',
  tabSettings: 'Einstellungen',
  noVideoTitle: 'Kein Video erkannt',
  noVideoBody: 'Öffne ein YouTube-Video,\num mit der Extraktion zu beginnen.',
  extract: 'Videodaten extrahieren',
  extracting: 'Inhalt wird extrahiert…',
  reExtract: 'Erneut extrahieren',
  connectError: 'Verbindung fehlgeschlagen. YouTube aktualisieren und erneut versuchen.',
  menuLanguage: 'Sprache',
  menuTheme: 'Design',
  themeLight: 'Hell',
  themeDark: 'Dunkel',
  themeSystem: 'System',
  menuScraper: 'Website-Scraper',
  moreSettings: 'Weitere Einstellungen…',
  scraperTitle: 'Website-Scraper',
  scraperBody: 'Durchsuche jede Website und extrahiere ihre Seiten als strukturierten Text in einem separaten Tool.',
  openScraper: 'Scraper öffnen',
  scraperUrlLabel: 'URL des Scraper-Tools',
  targetUrlLabel: 'Zu durchsuchende Seite',
  showAdvanced: 'Scraper-Tool-Einstellungen…',
  hideAdvanced: 'Scraper-Tool-Einstellungen ausblenden',
  chooseFeaturePrompt: 'Was möchtest du tun?',
  featureVideoTitle: 'Video extrahieren',
  featureVideoBody: 'Transkript, Metadaten und Zusammenfassung eines YouTube-Videos extrahieren.',
  featureUrlTitle: 'Website durchsuchen',
  featureUrlBody: 'Durchsuche jede Website und extrahiere ihre Seiten als strukturierten Text.',
  detected: 'Erkannt',
  metaTitle: 'Titel',
  metaChannel: 'Kanal',
  metaViews: 'Aufrufe',
  metaDuration: 'Dauer',
  metaUploaded: 'Hochgeladen',
  transcriptLines: '{n} Zeilen',
  copyAll: 'Alles kopieren',
  copied: 'Kopiert',
  searchPlaceholder: 'Suchen…',
  noTranscript: 'Für dieses Video ist kein Transkript verfügbar.',
  noResults: 'Keine Ergebnisse',
  quickSummary: 'Schnellzusammenfassung',
  quickSummaryHint: 'Lokal aus dem Transkript extrahiert — ohne KI, ohne API-Schlüssel, sofort.',
  generateAiSummaryInstead: 'Stattdessen KI-Zusammenfassung erstellen',
  localSummarySource: 'Lokale extraktive Zusammenfassung — ohne KI',
  aiSummarySource: 'KI-generierte Zusammenfassung',
  copy: 'Kopieren',
  back: 'Zurück',
  localSummaryTooShort: 'Das Transkript ist zu kurz für eine lokale Zusammenfassung.',
  translatingTranscript: 'Transkript wird übersetzt…',
}

const ar: typeof en = {
  appName: 'EchoParrot',
  appSubtitle: 'أداة استخراج يوتيوب والمواقع',
  tabInfo: 'معلومات',
  tabTranscript: 'النص',
  tabSummary: 'الملخص',
  tabSettings: 'الإعدادات',
  noVideoTitle: 'لم يتم العثور على فيديو',
  noVideoBody: 'افتح فيديو يوتيوب\nلبدء استخراج المحتوى.',
  extract: 'استخراج بيانات الفيديو',
  extracting: 'جارٍ استخراج المحتوى…',
  reExtract: 'إعادة الاستخراج',
  connectError: 'تعذّر الاتصال. حدّث صفحة يوتيوب وحاول مرة أخرى.',
  menuLanguage: 'اللغة',
  menuTheme: 'المظهر',
  themeLight: 'فاتح',
  themeDark: 'داكن',
  themeSystem: 'النظام',
  menuScraper: 'كاشط المواقع',
  moreSettings: 'مزيد من الإعدادات…',
  scraperTitle: 'كاشط المواقع',
  scraperBody: 'افحص أي موقع واستخرج صفحاته كنص منظم في أداة منفصلة.',
  openScraper: 'فتح الكاشط',
  scraperUrlLabel: 'رابط أداة الكشط',
  targetUrlLabel: 'الصفحة المراد كشطها',
  showAdvanced: 'إعدادات أداة الكشط…',
  hideAdvanced: 'إخفاء إعدادات أداة الكشط',
  chooseFeaturePrompt: 'ماذا تريد أن تفعل؟',
  featureVideoTitle: 'استخراج فيديو',
  featureVideoBody: 'استخراج النص والبيانات الوصفية والملخص من فيديو يوتيوب.',
  featureUrlTitle: 'كشط موقع',
  featureUrlBody: 'افحص أي موقع واستخرج صفحاته كنص منظم.',
  detected: 'تم الكشف',
  metaTitle: 'العنوان',
  metaChannel: 'القناة',
  metaViews: 'المشاهدات',
  metaDuration: 'المدة',
  metaUploaded: 'تاريخ النشر',
  transcriptLines: '{n} سطرًا',
  copyAll: 'نسخ الكل',
  copied: 'تم النسخ',
  searchPlaceholder: 'بحث…',
  noTranscript: 'لا يتوفر نص لهذا الفيديو.',
  noResults: 'لا توجد نتائج',
  quickSummary: 'ملخص سريع',
  quickSummaryHint: 'مستخرج محليًا من النص — بدون ذكاء اصطناعي، بدون مفتاح API، فوري.',
  generateAiSummaryInstead: 'إنشاء ملخص بالذكاء الاصطناعي بدلاً من ذلك',
  localSummarySource: 'ملخص استخلاصي محلي — بدون ذكاء اصطناعي',
  aiSummarySource: 'ملخص من إنشاء الذكاء الاصطناعي',
  copy: 'نسخ',
  back: 'رجوع',
  localSummaryTooShort: 'النص أقصر من أن يُلخّص محليًا.',
  translatingTranscript: 'جارٍ ترجمة النص…',
}

const DICTIONARIES: Record<Lang, typeof en> = { en, fr, es, de, ar }

export function translate(lang: Lang, key: TranslationKey, vars?: Record<string, string | number>): string {
  let str = DICTIONARIES[lang][key] ?? DICTIONARIES.en[key]
  if (vars) {
    for (const [k, v] of Object.entries(vars)) str = str.replace(`{${k}}`, String(v))
  }
  return str
}

interface I18nContextValue {
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string
}

export const I18nContext = createContext<I18nContextValue | null>(null)

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within an I18nProvider')
  return ctx
}

/** Reads/writes the UI language preference and applies dir="rtl" for Arabic. */
export function useI18nState(): I18nContextValue {
  const [lang, setLangState] = useState<Lang>('en')

  useEffect(() => {
    let cancelled = false
    chrome.storage.local.get(STORAGE_KEY).then((r) => {
      if (cancelled) return
      const stored = r[STORAGE_KEY] as Lang | undefined
      if (stored && stored in DICTIONARIES) setLangState(stored)
    })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    const isRtl = LANGUAGES.find((l) => l.code === lang)?.rtl ?? false
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr'
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    void chrome.storage.local.set({ [STORAGE_KEY]: l })
  }, [])

  const t = useCallback((key: TranslationKey, vars?: Record<string, string | number>) => translate(lang, key, vars), [lang])

  return { lang, setLang, t }
}
