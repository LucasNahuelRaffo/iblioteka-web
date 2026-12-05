import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' → el build funciona en cualquier subcarpeta (GitHub Pages, Netlify, Vercel).
export default defineConfig({
  base: './',
  plugins: [react()],
});
