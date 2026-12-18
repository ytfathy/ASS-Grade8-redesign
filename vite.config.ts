import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, Plugin} from 'vite';

// Lets dist/index.html open straight from disk (file://): browsers block module/crossorigin
// scripts on file://, so the bundle is emitted as one classic deferred script instead.
const openFromDisk: Plugin = {
  name: 'open-from-disk',
  enforce: 'post',
  apply: 'build',
  transformIndexHtml: html =>
    html.replace(/ type="module"/g, ' defer').replace(/ crossorigin/g, '').replace(/<link rel="modulepreload"[^>]*>\n?/g, ''),
};

export default defineConfig(() => {
  return {
    base: './',
    plugins: [react(), tailwindcss(), openFromDisk],
    build: {
      modulePreload: false,
      rolldownOptions: { output: { format: 'iife' as const, codeSplitting: false } },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
