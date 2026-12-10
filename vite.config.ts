/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Relative Pfade, damit der Build auch in der Spielesammlung unter games/periodensystem/ läuft
  base: './',
  plugins: [react(), tailwindcss()],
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
