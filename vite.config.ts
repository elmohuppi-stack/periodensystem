/// <reference types="vitest/config" />

import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const page = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  // Relative Pfade, damit der Build auch in der Spielesammlung unter games/periodensystem/ läuft
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    // Zwei Seiten: das Periodensystem und die Chemie-Werkbank. Sie teilen Daten und Code,
    // laden aber getrennt.
    rolldownOptions: {
      input: {
        main: page('./index.html'),
        werkbank: page('./werkbank/index.html'),
      },
    },
  },
  // Der Worker der Szene „Bauen“ lädt OpenChemLib als ES-Modul
  worker: { format: 'es' },
  server: {
    host: '0.0.0.0',
    // 3000 nutzt das Sonnensystem; so laufen beide gleichzeitig
    port: 3001,
    strictPort: true,
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
});
