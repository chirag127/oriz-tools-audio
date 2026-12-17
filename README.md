# oriz-tools-audio

Audio tools for ORIZ. Every tool runs in your browser. Your audio never leaves your device.

Tools, at `/tools/audio/<tool>/`:

- text-to-speech
- convert (MP3 and WAV)
- trim
- voice-recorder
- speech-to-text

Stack: Astro (static), React islands, Tailwind v4, shadcn/ui from the oriz-kit shell.

```
cd site
pnpm install
pnpm test
pnpm build
```

Licensed under AGPL-3.0-or-later.
