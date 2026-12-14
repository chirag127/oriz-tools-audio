import { useEffect, useRef, useState } from 'react';
import { assembleTranscript, countWords, LANGUAGES, normalizeLanguage, tidyTranscript } from '~/lib/transcript';
import { Button, Field, NativeSelect, NativeSelectOption, Notice, Textarea } from './ui';

interface RecResult { 0: { transcript: string }; isFinal: boolean }
interface Rec {
  lang: string; continuous: boolean; interimResults: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<RecResult> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void; stop(): void;
}

export default function SttTool() {
  const [supported, setSupported] = useState(true);
  const [lang, setLang] = useState('en-IN');
  const [listening, setListening] = useState(false);
  const [final, setFinal] = useState('');
  const [interim, setInterim] = useState('');
  const [error, setError] = useState('');
  const rec = useRef<Rec | null>(null);
  const wanted = useRef(false);
  const base = useRef('');
  const finalRef = useRef('');

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    if (!(w.SpeechRecognition ?? w.webkitSpeechRecognition)) setSupported(false);
    return () => { wanted.current = false; rec.current?.stop(); };
  }, []);

  function start() {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) return;
    setError('');
    const r = new Ctor();
    r.lang = lang;
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e) => {
      const chunks = Array.from(e.results).map((x) => ({ text: x[0].transcript, isFinal: x.isFinal }));
      const a = assembleTranscript(chunks);
      setFinal([base.current, a.final].filter(Boolean).join(' ').trim());
      setInterim(a.interim);
      // a session reports all its results again, so rebuild from the text saved before this session
    };
    r.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      wanted.current = false;
      setError(e.error === 'not-allowed' ? 'Microphone access was blocked. Allow it and try again.' : `Speech error: ${e.error}`);
    };
    r.onend = () => {
      if (wanted.current) { base.current = finalRef.current; r.start(); return; }
      setListening(false);
      setInterim('');
    };
    rec.current = r;
    base.current = final;
    wanted.current = true;
    r.start();
    setListening(true);
  }

  function stop() {
    wanted.current = false;
    rec.current?.stop();
  }

  if (!supported) return <Notice kind="error">This browser has no speech recognition. Try Chrome or Edge. Recognition may use the browser vendor's speech service.</Notice>;

  finalRef.current = final;
  const shown = [final, interim].filter(Boolean).join(' ');
  return (
    <div className="space-y-4">
      <Field label="Language" htmlFor="stt-lang">
        <NativeSelect id="stt-lang" value={lang} disabled={listening} onChange={(e) => setLang(normalizeLanguage(e.target.value))}>
          {LANGUAGES.map((l) => <NativeSelectOption key={l.code} value={l.code}>{l.label}</NativeSelectOption>)}
        </NativeSelect>
      </Field>
      <div className="flex flex-wrap gap-3">
        {!listening ? <Button type="button" onClick={start}>Start listening</Button> : <Button type="button" variant="destructive" onClick={stop}>Stop</Button>}
        <Button type="button" variant="outline" onClick={() => setFinal(tidyTranscript(final))} disabled={!final}>Tidy text</Button>
        <Button type="button" variant="outline" onClick={() => navigator.clipboard?.writeText(final)} disabled={!final}>Copy</Button>
        <Button type="button" variant="outline" onClick={() => { setFinal(''); setInterim(''); }} disabled={!shown}>Clear</Button>
      </div>
      {listening && <p role="status" className="text-sm text-muted-foreground">Listening...</p>}
      <Field label="Transcript" htmlFor="stt-out">
        <Textarea id="stt-out" rows={8} value={shown} onChange={(e) => { setFinal(e.target.value); setInterim(''); }} />
      </Field>
      <p className="text-sm text-muted-foreground">{countWords(shown)} words</p>
      {error && <Notice kind="error">{error}</Notice>}
    </div>
  );
}
