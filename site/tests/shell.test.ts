// Build-output check for the shared kit shell. Run `pnpm build` first; it reads the static pages in out/.
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { TOOLS } from '../src/lib/tools'

const outDir = new URL('../out/tools/audio/', import.meta.url)
const page = (path: string) => {
  const file = new URL(`${path}index.html`, outDir)
  if (!existsSync(file)) throw new Error(`Missing ${file.pathname}. Run pnpm build first.`)
  return readFileSync(file, 'utf8')
}
const pages = ['', ...TOOLS.map((t) => `${t.slug}/`)]
const headerOf = (html: string) => html.match(/<header data-oriz-header[\s\S]*?<\/header>/)?.[0] ?? ''

describe.each(pages)('page /tools/audio/%s', (path) => {
  const html = page(path)

  it('uses the kit header with no pill buttons', () => {
    const header = headerOf(html)
    expect(header).not.toBe('')
    expect(header).not.toContain('rounded-full')
    expect(header).toContain('data-oriz-logo')
  })

  it('has one kit sidebar that lists every audio tool and marks the current page', () => {
    const sidebar = html.match(/<nav aria-label="Audio tools"[\s\S]*?<\/nav>/)?.[0] ?? ''
    expect(sidebar).not.toBe('')
    expect(sidebar).toContain('href="/tools/audio/"')
    for (const t of TOOLS) expect(sidebar).toContain(`href="/tools/audio/${t.slug}/"`)
    expect(sidebar).toMatch(new RegExp(`href="/tools/audio/${path}" aria-current="page"`))
  })

  it('uses the kit page frame width', () => {
    expect(html).toContain('data-oriz-frame-content')
    expect(html).not.toContain('max-w-4xl')
  })

  it('has the kit footer with the AGPL license and the Cookies link', () => {
    const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? ''
    expect(footer).toContain('AGPL-3.0-or-later')
    expect(footer).toContain('href="/legal/cookies/">Cookies</a>')
    expect(html).not.toMatch(/\bMIT\b/)
    expect(html).not.toContain('Cookie policy')
  })

  it('has no sticky header or sidebar', () => {
    expect(html).not.toMatch(/class="[^"]*\bsticky\b/)
  })
})

describe('home page cards', () => {
  it('lists every tool as a kit link card with a description', () => {
    const html = page('')
    const cards = html.match(/<a href="[^"]+" class="group\/card[\s\S]*?<\/a>/g) ?? []
    expect(cards).toHaveLength(TOOLS.length)
    for (const card of cards) expect(card).toContain('data-oriz-card-description')
  })
})
