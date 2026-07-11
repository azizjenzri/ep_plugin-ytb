export interface VideoMetadata {
  title: string
  channel: string
  views: string
  duration: string
  uploadDate: string
  url: string
  videoId: string
}

export interface TranscriptLine {
  start: number
  duration: number
  text: string
}

export interface VideoData {
  metadata: VideoMetadata
  transcript: TranscriptLine[]
}

export type ExtractState = 'idle' | 'extracting' | 'done'
