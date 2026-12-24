import { useState } from 'react';
import { encodeWav, formatBytes, mixToMono, pcmDuration, renameExt, type Pcm, formatTime } from '~/lib/audio';
import { decodeFile, downloadBytes } from '~/lib/decode';
import { encodeMp3, MP3_BITRATES } from '~/lib/mp3';
import { FilePick } from './FilePick';
import { Button, Field, NativeSelect, NativeSelectOption, Notice } from './ui';

export default function ConvertTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pcm, setPcm] = useState<Pcm | null>(null);
  const [format, setFormat] = useState<'mp3' | 'wav'>('mp3');
  const [kbps, setKbps] = useState(128);
  const [mono, setMono] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState('');

  async function load(f: File) {
    setError('');
    setResult('');
    setFile(f);
    setPcm(null);
    try {
      setPcm(await decodeFile(f));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function run() {
    if (!pcm || !file) return;
    setBusy(true);
    setError('');
    // Let the button state paint before the heavy encode.
    setTimeout(() => {
      try {
        const src = mono ? mixToMono(pcm) : pcm;
        const bytes = format === 'mp3' ? encodeMp3(src, kbps) : encodeWav(src);
        const name = renameExt(file.name, format);
        downloadBytes(bytes, name, format === 'mp3' ? 'audio/mpeg' : 'audio/wav');
        setResult(`${name} saved (${formatBytes(bytes.length)}).`);
      } catch (e) {
        setError((e as Error).message || 'Conversion failed.');
      } finally {
        setBusy(false);
      }
    }, 20);
  }

  return (
    <div className="space-y-4">
      <FilePick onFile={load} />
      {file && pcm && (
        <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
          {file.name}: {formatTime(pcmDuration(pcm))}, {pcm.sampleRate} Hz, {pcm.channels.length} channel(s), {formatBytes(file.size)}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Output format" htmlFor="fmt">
          <NativeSelect id="fmt" value={format} onChange={(e) => setFormat(e.target.value as 'mp3' | 'wav')}>
            <NativeSelectOption value="mp3">MP3</NativeSelectOption>
            <NativeSelectOption value="wav">WAV (lossless)</NativeSelectOption>
          </NativeSelect>
        </Field>
        <Field label="MP3 bitrate" htmlFor="kbps">
          <NativeSelect id="kbps" value={kbps} disabled={format !== 'mp3'} onChange={(e) => setKbps(Number(e.target.value))}>
            {MP3_BITRATES.map((b) => (
              <NativeSelectOption key={b} value={b}>
                {b} kbps
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <Field label="Channels" htmlFor="ch">
          <NativeSelect id="ch" value={mono ? 'mono' : 'keep'} onChange={(e) => setMono(e.target.value === 'mono')}>
            <NativeSelectOption value="keep">Keep original</NativeSelectOption>
            <NativeSelectOption value="mono">Mono</NativeSelectOption>
          </NativeSelect>
        </Field>
      </div>
      <Button type="button" disabled={!pcm || busy} onClick={run}>
        {busy ? 'Converting...' : `Convert to ${format.toUpperCase()}`}
      </Button>
      {error && <Notice kind="error">{error}</Notice>}
      {result && <Notice>{result}</Notice>}
    </div>
  );
}
