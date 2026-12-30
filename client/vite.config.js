import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { seo } from './seo.js';

export default defineConfig({
  plugins: [react(), tailwindcss(), seo()],
  server: { proxy: { '/api': 'http://localhost:5000' } },
});
