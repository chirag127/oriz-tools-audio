import { Button } from './ui';
import { useRef } from 'react';

export function FilePick({ onFile, label = 'Choose audio file' }: { onFile: (f: File) => void; label?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div
      className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-6 text-center"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const f = e.dataTransfer.files?.[0];
        if (f) onFile(f);
      }}
    >
      <p className="text-sm text-muted-foreground">Drop an audio file here, or pick one.</p>
      <input
        ref={ref}
        type="file"
        accept="audio/*,video/mp4,.m4a,.flac,.ogg,.opus,.aac"
        className="sr-only"
        aria-label={label}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = '';
        }}
      />
      <Button type="button" onClick={() => ref.current?.click()}>
        {label}
      </Button>
    </div>
  );
}
