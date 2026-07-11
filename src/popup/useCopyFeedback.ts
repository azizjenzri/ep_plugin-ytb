import { useCallback, useState } from 'react'

/** Copies text to the clipboard and flashes `copied` back to false after `duration` ms. */
export function useCopyFeedback(duration = 1800) {
  const [copied, setCopied] = useState(false)

  const copy = useCallback((text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), duration)
  }, [duration])

  return { copied, copy }
}
