import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    },
    build: {
      // Split the single large bundle into long-term-cacheable vendor chunks
      // so a content change doesn't force the browser to re-download React, etc.
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
            'motion': ['framer-motion'],
            'icons': ['react-icons', 'lucide-react'],
            'sanity': ['@sanity/client', '@sanity/image-url'],
            'gsap': ['gsap'],
          },
        },
      },
    },
});
