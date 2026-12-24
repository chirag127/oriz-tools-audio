import { useEffect, useRef, useState } from 'react';
import { formatBytes } from '~/lib/audio';
import { extensionForMime, formatElapsed, micErrorMessage, pickMimeType } from '~/lib/recorder';
import { Button, Notice } from './ui';

type State = 'idle' | 'recording' | 'paused' | 'done';

export default function RecorderTool() {
  const supported = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';
  const [state, setState] = useState<State>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState('');
  const [clip, setClip] = useState<{ url: string; ext: string; size: number } | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef(0);
  const base = useRef(0);
  const startedAt = useRef(0);

  useEffect(
    () => () => {
      window.clearInterval(timer.current);
      stream.current?.getTracks().forEach((t) => t.stop());
    },
    [],
  );

  function tick() {
    setElapsed(base.current + (Date.now() - startedAt.current));
  }

  async function start() {
    setError('');
    if (clip) URL.revokeObjectURL(clip.url);
    setClip(null);
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = s;
      const mime = pickMimeType((m) => MediaRecorder.isTypeSupported(m));
      const r = mime ? new MediaRecorder(s, { mimeType: mime }) : new MediaRecorder(s);
      chunks.current = [];
      r.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.current.push(e.data);
      };
      r.onstop = () => {
        const type = r.mimeType || mime || 'audio/webm';
        const blob = new Blob(chunks.current, { type });
        setClip({ url: URL.createObjectURL(blob), ext: extensionForMime(type), size: blob.size });
        s.getTracks().forEach((t) => t.stop());
        setState('done');
      };
      rec.current = r;
      r.start(250);
      base.current = 0;
      startedAt.current = Date.now();
      setElapsed(0);
      timer.current = window.setInterval(tick, 200);
      setState('recording');
    } catch (e) {
      setError(micErrorMessage(e));
    }
  }

  function pause() {
    rec.current?.pause();
    window.clearInterval(timer.current);
    base.current += Date.now() - startedAt.current;
    setState('paused');
  }

  function resume() {
    rec.current?.resume();
    startedAt.current = Date.now();
    timer.current = window.setInterval(tick, 200);
    setState('recording');
  }

  function stop() {
    window.clearInterval(timer.current);
    if (state === 'recording') base.current += Date.now() - startedAt.current;
    setElapsed(base.current);
    rec.current?.stop();
  }

  if (!supported) return <Notice kind="error">This browser cannot record audio. Try a recent Chrome, Edge, Firefox or Safari.</Notice>;

  return (
    <div className="space-y-4">
      <p className="font-mono text-4xl tabular-nums" aria-live="off">{formatElapsed(elapsed)}</p>
      <div className="flex flex-wrap gap-3">
        {(state === 'idle' || state === 'done') && <Button type="button" onClick={start}>{state === 'done' ? 'Record again' : 'Start recording'}</Button>}
        {state === 'recording' && <Button type="button" variant="outline" onClick={pause}>Pause</Button>}
        {state === 'paused' && <Button type="button" variant="outline" onClick={resume}>Resume</Button>}
        {(state === 'recording' || state === 'paused') && <Button type="button" variant="destructive" onClick={stop}>Stop</Button>}
      </div>
      {state === 'recording' && <p className="text-sm text-muted-foreground" role="status">Recording...</p>}
      {error && <Notice kind="error">{error}</Notice>}
      {clip && (
        <div className="space-y-3">
          <audio controls src={clip.url} className="w-full" />
          <Button asChild className="h-auto min-h-9 max-w-full whitespace-normal [overflow-wrap:anywhere]">
            <a href={clip.url} download={`recording.${clip.ext}`}>Download recording.{clip.ext} ({formatBytes(clip.size)})</a>
          </Button>
        </div>
      )}
    </div>
  );
}
