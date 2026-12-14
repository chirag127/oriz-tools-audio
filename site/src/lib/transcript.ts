/** Pure helpers for speech to text. */

export interface Chunk {
  text: string
  isFinal: boolean
}

/** Join recognition chunks. Final text and interim text are returned apart. */
export function assembleTranscript(chunks: readonly Chunk[]): { final: string; interim: string } {
  const join = (parts: string[]) => parts.map((p) => p.trim()).filter(Boolean).join(' ')
  return {
    final: join(chunks.filter((c) => c.isFinal).map((c) => c.text)),
    interim: join(chunks.filter((c) => !c.isFinal).map((c) => c.text)),
  }
}

/** Tidy a raw transcript: collapse spaces, capitalize sentences, end with a period. */
export function tidyTranscript(text: string): string {
  const t = text.replace(/\s+/g, ' ').replace(/\s+([,.!?;:])/g, '$1').trim()
  if (!t) return ''
  const sentences = t.replace(/(^|[.!?]\s+)([a-z])/g, (_m, p: string, c: string) => p + c.toUpperCase())
  return /[.!?…]$/.test(sentences) ? sentences : `${sentences}.`
}

export function countWords(text: string): number {
  const t = text.trim()
  return t ? t.split(/\s+/).length : 0
}

export const LANGUAGES: readonly { code: string; label: string }[] = [
  { code: 'en-IN', label: 'English (India)' },
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'bn-IN', label: 'Bengali' },
  { code: 'ta-IN', label: 'Tamil' },
  { code: 'te-IN', label: 'Telugu' },
  { code: 'mr-IN', label: 'Marathi' },
  { code: 'gu-IN', label: 'Gujarati' },
  { code: 'kn-IN', label: 'Kannada' },
  { code: 'ml-IN', label: 'Malayalam' },
  { code: 'pa-IN', label: 'Punjabi' },
  { code: 'es-ES', label: 'Spanish' },
  { code: 'fr-FR', label: 'French' },
  { code: 'de-DE', label: 'German' },
]

/** Return the code when known, otherwise the default. */
export function normalizeLanguage(code: string | null | undefined): string {
  return LANGUAGES.some((l) => l.code === code) ? (code as string) : 'en-IN'
}
