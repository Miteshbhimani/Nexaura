import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    allowedHosts: ['resolution-hills-archived-next.trycloudflare.com', '.trycloudflare.com'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  ssr: {
    // Prefer the router's ESM build during prerendering instead of its CJS wrapper.
    noExternal: ['react-router', 'react-router-dom'],
    resolve: {
      conditions: ['import', 'module', 'browser', 'default'],
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'motion-vendor': ['motion'],
          icons: ['lucide-react'],
        },
      },
    },
  },
});
