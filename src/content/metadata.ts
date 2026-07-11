import type { VideoMetadata } from '../types'

export async function extractMetadata(): Promise<VideoMetadata> {
  const url = window.location.href
  const videoId = new URLSearchParams(window.location.search).get('v') ?? ''

  const title =
    document.querySelector('h1.ytd-video-primary-info-renderer')?.textContent?.trim() ??
    document.querySelector('yt-formatted-string.ytd-video-primary-info-renderer')?.textContent?.trim() ??
    document.title.replace(' - YouTube', '').trim()

  const channel =
    document.querySelector('#channel-name a')?.textContent?.trim() ??
    document.querySelector('ytd-channel-name a')?.textContent?.trim() ??
    document.querySelector('#owner-name a')?.textContent?.trim() ??
    ''

  const views =
    document.querySelector('.view-count')?.textContent?.trim() ??
    document.querySelector('ytd-video-view-count-renderer span')?.textContent?.trim() ??
    ''

  // Duration from the video element
  const video = document.querySelector<HTMLVideoElement>('video')
  const durationSecs = video?.duration ?? 0
  const duration = durationSecs
    ? formatDuration(durationSecs)
    : document.querySelector('.ytp-time-duration')?.textContent?.trim() ?? ''

  const uploadDate =
    document.querySelector('#info-strings yt-formatted-string')?.textContent?.trim() ??
    document.querySelector('ytd-video-primary-info-renderer #info-strings')?.textContent?.trim() ??
    ''

  return { title, channel, views, duration, uploadDate, url, videoId }
}

function formatDuration(secs: number): string {
  const h = Math.floor(secs / 3600)
  const m = Math.floor((secs % 3600) / 60)
  const s = Math.floor(secs % 60)
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  return `${m}:${s.toString().padStart(2, '0')}`
}
