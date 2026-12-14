import { describe, expect, it } from 'vitest'
import { assembleTranscript, countWords, normalizeLanguage, tidyTranscript } from '../src/lib/transcript'

describe('speech to text helpers', () => {
  it('assembleTranscript splits final and interim', () => {
    const r = assembleTranscript([
      { text: ' hello ', isFinal: true },
      { text: 'world', isFinal: true },
      { text: 'how are', isFinal: false },
    ])
    expect(r).toEqual({ final: 'hello world', interim: 'how are' })
  })
  it('tidyTranscript capitalizes and ends with a period', () => {
    expect(tidyTranscript('  hello   world . this is it')).toBe('Hello world. This is it.')
    expect(tidyTranscript('')).toBe('')
    expect(tidyTranscript('Done!')).toBe('Done!')
  })
  it('countWords', () => {
    expect(countWords('  a b  c ')).toBe(3)
    expect(countWords('')).toBe(0)
  })
  it('normalizeLanguage', () => {
    expect(normalizeLanguage('hi-IN')).toBe('hi-IN')
    expect(normalizeLanguage('xx')).toBe('en-IN')
    expect(normalizeLanguage(null)).toBe('en-IN')
  })
})
