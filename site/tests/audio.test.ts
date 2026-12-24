import { describe, expect, it } from 'vitest'
import {
  clamp,
  encodeWav,
  floatToInt16,
  formatBytes,
  formatTime,
  mixToMono,
  parseTime,
  pcmDuration,
  peaks,
  renameExt,
  sliceAudio,
} from '../src/lib/audio'

const tone = (n: number, sampleRate = 8000) => ({
  sampleRate,
  channels: [Float32Array.from({ length: n }, (_, i) => Math.sin(i / 10))],
})

describe('sliceAudio (trim)', () => {
  it('cuts the requested range', () => {
    const pcm = tone(8000)
    const out = sliceAudio(pcm, 0.25, 0.75)
    expect(out.channels[0].length).toBe(4000)
    expect(pcmDuration(out)).toBeCloseTo(0.5)
  })
  it('clamps out of range and swaps reversed bounds', () => {
    const pcm = tone(8000)
    expect(sliceAudio(pcm, -5, 99).channels[0].length).toBe(8000)
    expect(sliceAudio(pcm, 0.75, 0.25).channels[0].length).toBe(4000)
  })
})

describe('encodeWav (convert)', () => {
  it('writes a valid 16 bit header', () => {
    const wav = encodeWav(tone(100, 44100))
    const v = new DataView(wav.buffer)
    const tag = (o: number) => String.fromCharCode(...wav.slice(o, o + 4))
    expect(tag(0)).toBe('RIFF')
    expect(tag(8)).toBe('WAVE')
    expect(tag(36)).toBe('data')
    expect(v.getUint32(24, true)).toBe(44100)
    expect(v.getUint16(22, true)).toBe(1)
    expect(v.getUint32(40, true)).toBe(200)
    expect(wav.length).toBe(244)
  })
  it('interleaves two channels', () => {
    const wav = encodeWav({ sampleRate: 8000, channels: [new Float32Array([1, 0]), new Float32Array([-1, 0])] })
    const v = new DataView(wav.buffer)
    expect(v.getInt16(44, true)).toBe(0x7fff)
    expect(v.getInt16(46, true)).toBe(-0x8000)
    expect(wav.length).toBe(44 + 8)
  })
})

describe('sample helpers', () => {
  it('floatToInt16 clamps', () => {
    expect(Array.from(floatToInt16(Float32Array.from([2, -2, 0])))).toEqual([32767, -32768, 0])
  })
  it('mixToMono averages channels', () => {
    const m = mixToMono({ sampleRate: 8000, channels: [Float32Array.from([1, 0]), Float32Array.from([0, 1])] })
    expect(m.channels).toHaveLength(1)
    expect(Array.from(m.channels[0])).toEqual([0.5, 0.5])
  })
  it('clamp handles NaN', () => {
    expect(clamp(Number.NaN, 1, 2)).toBe(1)
    expect(clamp(5, 1, 2)).toBe(2)
  })
  it('peaks returns min and max per bucket', () => {
    const p = peaks(Float32Array.from([0.5, -0.25, 1, -1]), 2)
    expect(p).toEqual([{ min: -0.25, max: 0.5 }, { min: -1, max: 1 }])
  })
  it('includes the final sample when the bucket count does not divide the length', () => {
    expect(peaks(Float32Array.from([0, 0, 0, 0, 1]), 2)).toEqual([{ min: 0, max: 0 }, { min: 0, max: 1 }])
  })
})

describe('time and name helpers', () => {
  it('formatTime', () => {
    expect(formatTime(65.37)).toBe('1:05.3')
    expect(formatTime(-3)).toBe('0:00.0')
  })
  it('parseTime', () => {
    expect(parseTime('90')).toBe(90)
    expect(parseTime('1:30.5')).toBe(90.5)
    expect(parseTime('1:00:00')).toBe(3600)
    expect(parseTime('abc')).toBeNaN()
    expect(parseTime('')).toBeNaN()
  })
  it('formatBytes', () => {
    expect(formatBytes(500)).toBe('500 B')
    expect(formatBytes(2048)).toBe('2.0 KB')
    expect(formatBytes(3 * 1024 * 1024)).toBe('3.00 MB')
  })
  it('renameExt', () => {
    expect(renameExt('song.final.m4a', 'mp3')).toBe('song.final.mp3')
    expect(renameExt('noext', 'wav')).toBe('noext.wav')
  })
})
