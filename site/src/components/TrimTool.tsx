import { useMemo, useRef, useState } from 'react';
import { encodeWav, formatBytes, formatTime, parseTime, pcmDuration, renameExt, sliceAudio, type Pcm } from '~/lib/audio';
import { decodeFile, downloadBytes } from '~/lib/decode';
import { encodeMp3 } from '~/lib/mp3';
import { FilePick } from './FilePick';
import { Waveform } from './Waveform';
import { Button, Field, NativeSelect, NativeSelectOption, Notice } from './ui';

export default function TrimTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pcm, setPcm] = useState<Pcm | null>(null);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);
  const [format, setFormat] = useState<'wav' | 'mp3'>('wav');
  const [error, setError] = useState('');
  const [result, setResult] = useState('');
  const audioRef = useRef<HTMLAudioElement>(null);
  const previewUrl = useRef('');

  const duration = pcm ? pcmDuration(pcm) : 0;
  const trimmed = useMemo(() => (pcm ? sliceAudio(pcm, start, end) : null), [pcm, start, end]);

  async function load(f: File) {
    setError('');
    setResult('');
    setFile(f);
    setPcm(null);
    try {
      const p = await decodeFile(f);
      setPcm(p);
      setStart(0);
      setEnd(pcmDuration(p));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function setTime(kind: 'start' | 'end', text: string) {
    const t = parseTime(text);
    if (Number.isNaN(t)) return;
    if (kind === 'start') setStart(Math.min(t, end));
    else setEnd(Math.max(Math.min(t, duration), start));
  }

  function preview() {
    if (!trimmed) return;
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    previewUrl.current = URL.createObjectURL(new Blob([encodeWav(trimmed) as BlobPart], { type: 'audio/wav' }));
    if (audioRef.current) {
      audioRef.current.src = previewUrl.current;
      void audioRef.current.play();
    }
  }

  function save() {
    if (!trimmed || !file) return;
    const bytes = format === 'mp3' ? encodeMp3(trimmed, 192) : encodeWav(trimmed);
    const name = renameExt(file.name.replace(/(\.[^.]+)?$/, '-trimmed$1'), format);
    downloadBytes(bytes, name, format === 'mp3' ? 'audio/mpeg' : 'audio/wav');
    setResult(`${name} saved (${formatBytes(bytes.length)}).`);
  }

  return (
    <div className="space-y-4">
      <FilePick onFile={load} />
      {error && <Notice kind="error">{error}</Notice>}
      {pcm && (
        <>
          <Waveform samples={pcm.channels[0]} start={duration ? start / duration : 0} end={duration ? end / duration : 1} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={`Start (${formatTime(start)})`} htmlFor="start">
              <input id="start" type="range" min={0} max={duration} step={0.01} value={start} className="w-full" onChange={(e) => setStart(Math.min(Number(e.target.value), end))} />
              <input aria-label="Start time" className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base md:text-sm" defaultValue={formatTime(start)} key={`s${start.toFixed(1)}`} onBlur={(e) => setTime('start', e.target.value)} />
            </Field>
            <Field label={`End (${formatTime(end)})`} htmlFor="end">
              <input id="end" type="range" min={0} max={duration} step={0.01} value={end} className="w-full" onChange={(e) => setEnd(Math.max(Number(e.target.value), start))} />
              <input aria-label="End time" className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base md:text-sm" defaultValue={formatTime(end)} key={`e${end.toFixed(1)}`} onBlur={(e) => setTime('end', e.target.value)} />
            </Field>
          </div>
          <p className="text-sm text-muted-foreground">Selected length: {formatTime(end - start)} of {formatTime(duration)}.</p>
          <div className="flex flex-wrap items-end gap-3">
            <Field label="Save as" htmlFor="tfmt">
              <NativeSelect id="tfmt" value={format} onChange={(e) => setFormat(e.target.value as 'wav' | 'mp3')}>
                <NativeSelectOption value="wav">WAV</NativeSelectOption>
                <NativeSelectOption value="mp3">MP3</NativeSelectOption>
              </NativeSelect>
            </Field>
            <Button type="button" variant="outline" onClick={preview} disabled={end - start <= 0}>Preview</Button>
            <Button type="button" onClick={save} disabled={end - start <= 0}>Save trimmed audio</Button>
          </div>
          <audio ref={audioRef} controls className="w-full" />
        </>
      )}
      {result && <Notice>{result}</Notice>}
    </div>
  );
}
