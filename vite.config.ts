import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { siteUrl } from './scripts/site-url.mjs';

export default defineConfig(({ mode }) => {
  // Fills %VITE_SITE_URL% in index.html and import.meta.env.VITE_SITE_URL in lib/site.ts.
  process.env.VITE_SITE_URL = siteUrl(mode);
  return {
    server: { port: 3000 },
    plugins: [react()],
  };
});
