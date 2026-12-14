import { useEffect, useRef } from 'react';
import { peaks } from '~/lib/audio';

interface Props {
  samples: Float32Array | null;
  start?: number;
  end?: number;
  height?: number;
}

/** Draws a waveform. start and end are fractions (0..1) of the shaded selection. */
export function Waveform({ samples, start = 0, end = 1, height = 96 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const w = c.width;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, w, height);
    const style = getComputedStyle(c);
    const color = style.color;
    if (samples) {
      ctx.fillStyle = 'rgba(128,128,128,0.18)';
      ctx.fillRect(start * w, 0, Math.max(1, (end - start) * w), height);
      ctx.fillStyle = color;
      peaks(samples, w).forEach((p, x) => {
        const y1 = ((1 - p.max) / 2) * height;
        const y2 = ((1 - p.min) / 2) * height;
        ctx.fillRect(x, y1, 1, Math.max(1, y2 - y1));
      });
    } else {
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.3;
      ctx.fillRect(0, height / 2, w, 1);
      ctx.globalAlpha = 1;
    }
  }, [samples, start, end, height]);
  return (
    <canvas
      ref={ref}
      width={800}
      height={height}
      role="img"
      aria-label={samples ? 'Audio waveform' : 'No audio loaded'}
      className="w-full rounded-md border bg-background text-primary"
      style={{ height }}
    />
  );
}
