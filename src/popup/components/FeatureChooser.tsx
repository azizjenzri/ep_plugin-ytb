import { useI18n } from '../i18n'

interface Props {
  isYouTube: boolean
  onPickVideo: () => void
  onPickUrl: () => void
}

function VideoIcon() {
  return (
    <svg width="20" height="20" fill="none" stroke="#dc2626" strokeWidth="1.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
    </svg>
  )
}

function GlobeIcon() {
  return (
    <svg width="20" height="20" fill="none" stroke="#dc2626" strokeWidth="1.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418" />
    </svg>
  )
}

export default function FeatureChooser({ isYouTube, onPickVideo, onPickUrl }: Props) {
  const { t } = useI18n()

  return (
    <div className="flex flex-col gap-3 p-5">
      <p className="text-center text-xs mb-1" style={{ color: 'var(--text-muted)' }}>{t('chooseFeaturePrompt')}</p>

      <button
        onClick={onPickVideo}
        className="relative flex items-center gap-3 p-4 rounded-2xl border text-left transition-all duration-150 hover:opacity-90"
        style={{ background: 'var(--bg-panel)', borderColor: 'var(--border)' }}
      >
        {isYouTube && (
          <span className="absolute top-2 right-2 text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-red-600 text-white">
            {t('detected')}
          </span>
        )}
        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'var(--bg-panel-alt)' }}>
          <VideoIcon />
        </div>
        <div>
          <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>{t('featureVideoTitle')}</p>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{t('featureVideoBody')}</p>
        </div>
      </button>

      <button
        onClick={onPickUrl}
        className="relative flex items-center gap-3 p-4 rounded-2xl border text-left transition-all duration-150 hover:opacity-90"
        style={{ background: 'var(--bg-panel)', borderColor: 'var(--border)' }}
      >
        {!isYouTube && (
          <span className="absolute top-2 right-2 text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-red-600 text-white">
            {t('detected')}
          </span>
        )}
        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'var(--bg-panel-alt)' }}>
          <GlobeIcon />
        </div>
        <div>
          <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>{t('featureUrlTitle')}</p>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{t('featureUrlBody')}</p>
        </div>
      </button>
    </div>
  )
}
