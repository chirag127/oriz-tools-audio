# oriz-tools-audio

Audio tools for ORIZ. Every tool runs in your browser. Conversion, trimming and recording stay on your device. Speech features may use the browser vendor's speech service; review your browser's privacy settings before using them.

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

Licensed under MIT.
