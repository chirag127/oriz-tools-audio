import type { Pcm } from './audio'

/** Decode an audio file in the browser into PCM. Throws if the format is not supported. */
export async function decodeFile(file: File): Promise<Pcm> {
  const Ctx: typeof AudioContext | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) throw new Error('This browser has no Web Audio support.')
  const ctx = new Ctx()
  try {
    const buf = await ctx.decodeAudioData(await file.arrayBuffer())
    const channels: Float32Array[] = []
    for (let c = 0; c < buf.numberOfChannels; c++) channels.push(buf.getChannelData(c).slice())
    return { sampleRate: buf.sampleRate, channels }
  } catch {
    throw new Error('Could not read this audio file. Try WAV, MP3, M4A, OGG or FLAC.')
  } finally {
    void ctx.close()
  }
}

export function downloadBytes(bytes: Uint8Array, name: string, type: string): string {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  return url
}
