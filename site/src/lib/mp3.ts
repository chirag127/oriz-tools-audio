import { Mp3Encoder } from '@breezystack/lamejs'
import { floatToInt16, mixToMono, type Pcm } from './audio'

export const MP3_BITRATES = [64, 96, 128, 192, 256, 320] as const

/** Encode PCM as MP3 with lamejs. Uses at most two channels. */
export function encodeMp3(input: Pcm, kbps = 128): Uint8Array {
  const pcm = input.channels.length > 2 ? mixToMono(input) : input
  const numCh = pcm.channels.length >= 2 ? 2 : 1
  const enc = new Mp3Encoder(numCh, pcm.sampleRate, kbps)
  const left = floatToInt16(pcm.channels[0])
  const right = numCh === 2 ? floatToInt16(pcm.channels[1]) : undefined
  const block = 1152
  const chunks: Uint8Array[] = []
  for (let i = 0; i < left.length; i += block) {
    const l = left.subarray(i, i + block)
    const out = right ? enc.encodeBuffer(l, right.subarray(i, i + block)) : enc.encodeBuffer(l)
    if (out.length > 0) chunks.push(new Uint8Array(out))
  }
  const tail = enc.flush()
  if (tail.length > 0) chunks.push(new Uint8Array(tail))
  const total = chunks.reduce((n, c) => n + c.length, 0)
  const result = new Uint8Array(total)
  let off = 0
  for (const c of chunks) {
    result.set(c, off)
    off += c.length
  }
  return result
}
