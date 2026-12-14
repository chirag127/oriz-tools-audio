import { describe, expect, it } from 'vitest'
import { extensionForMime, formatElapsed, micErrorMessage, pickMimeType } from '../src/lib/recorder'

describe('voice recorder helpers', () => {
  it('pickMimeType picks the first supported', () => {
    expect(pickMimeType((m) => m === 'audio/webm')).toBe('audio/webm')
    expect(pickMimeType(() => false)).toBe('')
    expect(pickMimeType(() => { throw new Error('x') })).toBe('')
  })
  it('extensionForMime', () => {
    expect(extensionForMime('audio/webm;codecs=opus')).toBe('webm')
    expect(extensionForMime('audio/mp4')).toBe('m4a')
    expect(extensionForMime('audio/ogg')).toBe('ogg')
  })
  it('formatElapsed', () => {
    expect(formatElapsed(0)).toBe('00:00')
    expect(formatElapsed(65_900)).toBe('01:05')
  })
  it('micErrorMessage', () => {
    expect(micErrorMessage({ name: 'NotAllowedError' })).toMatch(/blocked/)
    expect(micErrorMessage({ name: 'NotFoundError' })).toMatch(/No microphone/)
    expect(micErrorMessage(null)).toMatch(/Could not/)
  })
})
