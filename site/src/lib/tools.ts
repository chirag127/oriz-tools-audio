export const TOOLS = [
  { slug: 'text-to-speech', name: 'Text to speech', tagline: 'Read any text aloud with the voices on your device.' },
  { slug: 'convert', name: 'Convert audio', tagline: 'Turn audio into WAV or MP3 in your browser.' },
  { slug: 'trim', name: 'Trim audio', tagline: 'Cut an audio file to the part you want.' },
  { slug: 'voice-recorder', name: 'Voice recorder', tagline: 'Record your voice and save the file.' },
  { slug: 'speech-to-text', name: 'Speech to text', tagline: 'Turn your speech into text as you talk.' },
] as const

export type ToolSlug = (typeof TOOLS)[number]['slug']

export const HOME = '/tools/audio/'
export const toolHref = (slug: string) => `${HOME}${slug}/`

const link = (slug: ToolSlug) => {
  const t = TOOLS.find((x) => x.slug === slug)
  if (!t) throw new Error(`Unknown tool ${slug}`)
  return { label: t.name, href: toolHref(t.slug) }
}

/** Sidebar of this site: the audio home, then the tools in small groups. */
export const SIDEBAR = {
  label: 'Audio tools',
  items: [{ label: 'All audio tools', href: HOME }],
  groups: [
    { label: 'Speech', items: [link('text-to-speech'), link('speech-to-text')] },
    { label: 'Edit and convert', items: [link('convert'), link('trim')] },
    { label: 'Record', items: [link('voice-recorder')] },
  ],
}

/** The other Oriz tool groups, for the "More tools" header menu and the footer. */
export const OTHER_GROUPS = [
  { label: 'Files and PDF', href: '/tools/files/' },
  { label: 'Images', href: '/tools/images/' },
  { label: 'Video', href: '/tools/video/' },
  { label: 'Text', href: '/tools/text/' },
  { label: 'Developer', href: '/tools/dev/' },
  { label: 'Design', href: '/tools/design/' },
  { label: 'Convert', href: '/tools/convert/' },
  { label: 'Calculators', href: '/tools/calc/' },
  { label: 'Security', href: '/tools/security/' },
  { label: 'AI', href: '/tools/ai/' },
  { label: 'Web and SEO', href: '/tools/web/' },
]

export function relatedFor(slug: string) {
  return TOOLS.filter((t) => t.slug !== slug)
    .slice(0, 4)
    .map((t) => ({ name: t.name, tagline: t.tagline, href: toolHref(t.slug) }))
}
