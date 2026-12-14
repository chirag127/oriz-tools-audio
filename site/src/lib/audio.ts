/**
 * Pure audio helpers. No DOM, no Web Audio. Unit-tested in tests/audio.test.ts.
 * PCM is held as one Float32Array per channel, samples in the range -1..1.
 */

export interface Pcm {
  sampleRate: number
  channels: Float32Array[]
}

export function pcmDuration(pcm: Pcm): number {
  const n = pcm.channels[0]?.length ?? 0
  return pcm.sampleRate > 0 ? n / pcm.sampleRate : 0
}

/** Clamp a number into a range. NaN becomes the low bound. */
export function clamp(n: number, lo: number, hi: number): number {
  if (Number.isNaN(n)) return lo
  return Math.min(hi, Math.max(lo, n))
}

/** Cut a time range (seconds) out of PCM. Out of range values are clamped. */
export function sliceAudio(pcm: Pcm, startSec: number, endSec: number): Pcm {
  const total = pcm.channels[0]?.length ?? 0
  const a = clamp(Math.round(startSec * pcm.sampleRate), 0, total)
  const b = clamp(Math.round(endSec * pcm.sampleRate), 0, total)
  const from = Math.min(a, b)
  const to = Math.max(a, b)
  return { sampleRate: pcm.sampleRate, channels: pcm.channels.map((c) => c.slice(from, to)) }
}

/** Average all channels into one. */
export function mixToMono(pcm: Pcm): Pcm {
  if (pcm.channels.length <= 1) return pcm
  const len = pcm.channels[0].length
  const out = new Float32Array(len)
  for (const ch of pcm.channels) for (let i = 0; i < len; i++) out[i] += ch[i]
  for (let i = 0; i < len; i++) out[i] /= pcm.channels.length
  return { sampleRate: pcm.sampleRate, channels: [out] }
}

/** Convert float samples (-1..1) to 16 bit signed integers. */
export function floatToInt16(input: Float32Array): Int16Array {
  const out = new Int16Array(input.length)
  for (let i = 0; i < input.length; i++) {
    const s = clamp(input[i], -1, 1)
    out[i] = s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff)
  }
  return out
}

/** Encode PCM as a 16 bit PCM WAV file. */
export function encodeWav(pcm: Pcm): Uint8Array {
  const numCh = Math.max(1, pcm.channels.length)
  const frames = pcm.channels[0]?.length ?? 0
  const dataSize = frames * numCh * 2
  const buf = new ArrayBuffer(44 + dataSize)
  const v = new DataView(buf)
  const str = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i))
  }
  str(0, 'RIFF')
  v.setUint32(4, 36 + dataSize, true)
  str(8, 'WAVE')
  str(12, 'fmt ')
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true)
  v.setUint16(22, numCh, true)
  v.setUint32(24, pcm.sampleRate, true)
  v.setUint32(28, pcm.sampleRate * numCh * 2, true)
  v.setUint16(32, numCh * 2, true)
  v.setUint16(34, 16, true)
  str(36, 'data')
  v.setUint32(40, dataSize, true)
  const ints = pcm.channels.map(floatToInt16)
  let off = 44
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < numCh; c++) {
      v.setInt16(off, ints[c][i], true)
      off += 2
    }
  }
  return new Uint8Array(buf)
}

/** Format seconds as m:ss.t (tenths). */
export function formatTime(sec: number): string {
  const s = Math.max(0, Number.isFinite(sec) ? sec : 0)
  const m = Math.floor(s / 60)
  const rest = s - m * 60
  const whole = Math.floor(rest)
  const tenth = Math.floor((rest - whole) * 10)
  return `${m}:${String(whole).padStart(2, '0')}.${tenth}`
}

/** Parse "90", "1:30" or "1:30.5" into seconds. Returns NaN when invalid. */
export function parseTime(text: string): number {
  const t = text.trim()
  if (!t) return Number.NaN
  const parts = t.split(':')
  if (parts.length > 3 || parts.some((p) => !/^\d+(\.\d+)?$/.test(p))) return Number.NaN
  return parts.reduce((acc, p) => acc * 60 + Number(p), 0)
}

/** Format a byte size for display. */
export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / 1024 / 1024).toFixed(2)} MB`
}

/** Swap the extension of a file name. */
export function renameExt(name: string, ext: string): string {
  const base = name.replace(/\.[^./\\]+$/, '') || 'audio'
  return `${base}.${ext}`
}

/** Min and max peaks per bucket, used to draw a waveform. */
export function peaks(samples: Float32Array, buckets: number): { min: number; max: number }[] {
  const out: { min: number; max: number }[] = []
  if (buckets <= 0) return out
  const size = Math.max(1, Math.floor(samples.length / buckets))
  for (let b = 0; b < buckets; b++) {
    let min = 0
    let max = 0
    const from = b * size
    const to = Math.min(samples.length, from + size)
    for (let i = from; i < to; i++) {
      const s = samples[i]
      if (s < min) min = s
      if (s > max) max = s
    }
    out.push({ min, max })
  }
  return out
}
