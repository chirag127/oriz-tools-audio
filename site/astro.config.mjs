// @ts-check
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

const srcDir = new URL('./src', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

export default defineConfig({
  site: 'https://oriz.in',
  srcDir: './src',
  outDir: './out',
  output: 'static',
  integrations: [react()],
  trailingSlash: 'always',
  build: { format: 'directory', assets: 'tools/audio/_astro' },
  vite: { plugins: [tailwindcss()], resolve: { alias: { '~': srcDir } } },
});
