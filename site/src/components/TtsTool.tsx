import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  clampPitch, clampRate, clampVolume, DEFAULT_SETTINGS, estimateSeconds, loadSettings, saveSettings,
  segmentText, wordCount, type TtsSettings,
} from '~/lib/tts';
import { formatTime } from '~/lib/audio';
import { Button, Field, NativeSelect, NativeSelectOption, Notice, Textarea } from './ui';

type Status = 'idle' | 'speaking' | 'paused';

export default function TtsTool() {
  const [supported, setSupported] = useState(true);
  const [text, setText] = useState('');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [settings, setSettings] = useState<TtsSettings>(DEFAULT_SETTINGS);
  const [status, setStatus] = useState<Status>('idle');
  const [active, setActive] = useState(-1);
  const [error, setError] = useState('');
  const idx = useRef(0);
  const segs = useMemo(() => segmentText(text), [text]);

  useEffect(() => {
    if (!('speechSynthesis' in window)) {
      setSupported(false);
      return;
    }
    setSettings(loadSettings());
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', load);
      window.speechSynthesis.cancel();
    };
  }, []);

  const update = (patch: Partial<TtsSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSettings(next);
  };

  const speak = useCallback(() => {
    if (status === 'paused') {
      window.speechSynthesis.resume();
      setStatus('speaking');
      return;
    }
    setError('');
    window.speechSynthesis.cancel();
    idx.current = 0;
    const voice = voices.find((v) => v.voiceURI === settings.voiceURI) ?? null;
    const next = () => {
      const i = idx.current;
      if (i >= segs.length) {
        setStatus('idle');
        setActive(-1);
        return;
      }
      const u = new SpeechSynthesisUtterance(segs[i].text);
      if (voice) u.voice = voice;
      u.rate = clampRate(settings.rate);
      u.pitch = clampPitch(settings.pitch);
      u.volume = clampVolume(settings.volume);
      u.onstart = () => setActive(i);
      u.onend = () => {
        idx.current += 1;
        next();
      };
      u.onerror = (e) => {
        if (e.error === 'interrupted' || e.error === 'canceled') return;
        setError(`Speech error: ${e.error}`);
        setStatus('idle');
        setActive(-1);
      };
      window.speechSynthesis.speak(u);
    };
    setStatus('speaking');
    next();
  }, [status, voices, settings, segs]);

  const stop = () => {
    window.speechSynthesis.cancel();
    setStatus('idle');
    setActive(-1);
  };

  if (!supported) return <Notice kind="error">This browser has no speech synthesis. Try Chrome, Edge or Safari.</Notice>;

  return (
    <div className="space-y-4">
      <Field label="Text to read" htmlFor="tts-text">
        <Textarea id="tts-text" rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type or paste text here." />
      </Field>
      <p className="text-sm text-muted-foreground">
        {wordCount(text)} words, about {formatTime(estimateSeconds(text, settings.rate))} at this speed.
        {active >= 0 && segs[active] ? ` Now reading: "${segs[active].text.slice(0, 60)}"` : ''}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Voice" htmlFor="tts-voice">
          <NativeSelect id="tts-voice" value={settings.voiceURI ?? ''} onChange={(e) => update({ voiceURI: e.target.value || null })}>
            <NativeSelectOption value="">Default voice</NativeSelectOption>
            {voices.map((v) => (
              <NativeSelectOption key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        {([['rate', 'Speed', 0.5, 2, 0.1], ['pitch', 'Pitch', 0, 2, 0.1], ['volume', 'Volume', 0, 1, 0.05]] as const).map(([k, label, min, max, step]) => (
          <Field key={k} label={`${label} (${settings[k].toFixed(2)})`} htmlFor={`tts-${k}`}>
            <input id={`tts-${k}`} type="range" min={min} max={max} step={step} value={settings[k]} className="w-full" onChange={(e) => update({ [k]: Number(e.target.value) } as Partial<TtsSettings>)} />
          </Field>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="button" onClick={speak} disabled={status === 'speaking' || segs.length === 0}>{status === 'paused' ? 'Resume' : 'Speak'}</Button>
        <Button type="button" variant="outline" onClick={() => { window.speechSynthesis.pause(); setStatus('paused'); }} disabled={status !== 'speaking'}>Pause</Button>
        <Button type="button" variant="outline" onClick={stop} disabled={status === 'idle'}>Stop</Button>
      </div>
      {error && <Notice kind="error">{error}</Notice>}
    </div>
  );
}
