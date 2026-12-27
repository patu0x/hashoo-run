import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        game: fileURLToPath(new URL('./index.html', import.meta.url)),
        preview: fileURLToPath(new URL('./asset-preview.html', import.meta.url)),
      },
    },
  },
});
