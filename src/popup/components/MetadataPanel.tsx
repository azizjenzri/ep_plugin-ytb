import type { VideoMetadata } from '../../types'
import { useI18n } from '../i18n'

interface Props { meta: VideoMetadata }

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border p-3 flex flex-col gap-1" style={{ background: 'var(--bg-panel)', borderColor: 'var(--border)' }}>
      <span className="text-[10px] uppercase tracking-widest font-medium" style={{ color: 'var(--text-muted)' }}>{label}</span>
      <span className="text-sm font-medium leading-snug" style={{ color: 'var(--text-primary)' }}>{value || '—'}</span>
    </div>
  )
}

export default function MetadataPanel({ meta }: Props) {
  const { t } = useI18n()
  return (
    <div className="flex flex-col gap-3">
      {/* Title card */}
      <div className="rounded-xl border p-3" style={{ background: 'var(--bg-panel)', borderColor: 'var(--border)' }}>
        <span className="text-[10px] uppercase tracking-widest font-medium" style={{ color: 'var(--text-muted)' }}>{t('metaTitle')}</span>
        <p className="text-sm font-semibold mt-1 leading-snug line-clamp-2" style={{ color: 'var(--text-primary)' }}>{meta.title || '—'}</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-2">
        <StatCard label={t('metaChannel')} value={meta.channel} />
        <StatCard label={t('metaViews')} value={meta.views} />
        <StatCard label={t('metaDuration')} value={meta.duration} />
        <StatCard label={t('metaUploaded')} value={meta.uploadDate} />
      </div>

      {/* URL */}
      <a
        href={meta.url}
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-2 p-2.5 rounded-xl border hover:border-red-900/50 transition-colors group"
        style={{ background: 'var(--bg-panel)', borderColor: 'var(--border)' }}
      >
        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" className="text-red-500 shrink-0">
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244" />
        </svg>
        <span className="text-xs truncate transition-colors" style={{ color: 'var(--text-muted)' }}>{meta.url}</span>
      </a>
    </div>
  )
}
