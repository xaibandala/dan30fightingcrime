import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        game: fileURLToPath(new URL('./index.html', import.meta.url)),
        enemies: fileURLToPath(new URL('./mutants-preview.html', import.meta.url)),
        justin: fileURLToPath(new URL('./justin-preview.html', import.meta.url)),
        flyingChris: fileURLToPath(new URL('./flying-chris-preview.html', import.meta.url)),
      },
    },
  },
});
