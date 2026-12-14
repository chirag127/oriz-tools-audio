import { describe, expect, it } from 'vitest'
import { encodeMp3 } from '../src/lib/mp3'

describe('encodeMp3 (convert)', () => {
  it('produces an MP3 stream with a frame sync', () => {
    const n = 8000 * 2
    const pcm = { sampleRate: 44100, channels: [Float32Array.from({ length: n }, (_, i) => Math.sin(i / 8) * 0.5)] }
    const mp3 = encodeMp3(pcm, 128)
    expect(mp3.length).toBeGreaterThan(100)
    let sync = -1
    for (let i = 0; i < mp3.length - 1; i++) if (mp3[i] === 0xff && (mp3[i + 1] & 0xe0) === 0xe0) { sync = i; break }
    expect(sync).toBeGreaterThanOrEqual(0)
  })
})
