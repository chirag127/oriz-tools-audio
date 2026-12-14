/** Pure helpers for the voice recorder. */

const MIME_CANDIDATES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4', 'audio/mpeg']

/** Pick the first MIME type the browser can record. Returns '' when none is known. */
export function pickMimeType(isSupported: (mime: string) => boolean): string {
  for (const m of MIME_CANDIDATES) {
    try {
      if (isSupported(m)) return m
    } catch {
      // some browsers throw on odd strings
    }
  }
  return ''
}

/** File extension for a recorded MIME type. */
export function extensionForMime(mime: string): string {
  const base = mime.split(';')[0].trim().toLowerCase()
  switch (base) {
    case 'audio/webm':
      return 'webm'
    case 'audio/ogg':
      return 'ogg'
    case 'audio/mp4':
      return 'm4a'
    case 'audio/mpeg':
      return 'mp3'
    case 'audio/wav':
    case 'audio/x-wav':
      return 'wav'
    default:
      return 'webm'
  }
}

/** Format elapsed milliseconds as mm:ss. */
export function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor((Number.isFinite(ms) ? ms : 0) / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** Map an mic error to a plain message. */
export function micErrorMessage(err: unknown): string {
  const name = (err as { name?: string } | null)?.name ?? ''
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'Microphone access was blocked. Allow it in the browser address bar and try again.'
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'No microphone was found on this device.'
  if (name === 'NotReadableError') return 'The microphone is in use by another app.'
  return 'Could not start the microphone.'
}
