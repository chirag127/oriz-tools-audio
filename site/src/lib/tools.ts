export const TOOLS = [
  { slug: 'text-to-speech', name: 'Text to speech', tagline: 'Read any text aloud with the voices on your device.' },
  { slug: 'convert', name: 'Convert audio', tagline: 'Turn audio into WAV or MP3 in your browser.' },
  { slug: 'trim', name: 'Trim audio', tagline: 'Cut an audio file to the part you want.' },
  { slug: 'voice-recorder', name: 'Voice recorder', tagline: 'Record your voice and save the file.' },
  { slug: 'speech-to-text', name: 'Speech to text', tagline: 'Turn your speech into text as you talk.' },
] as const

export function relatedFor(slug: string) {
  return TOOLS.filter((t) => t.slug !== slug)
    .slice(0, 4)
    .map((t) => ({ name: t.name, tagline: t.tagline, href: `/tools/audio/${t.slug}/` }))
}
