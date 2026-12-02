import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (!normalized.includes('/node_modules/')) return undefined;
          if (
            /\/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(
              normalized
            )
          ) {
            return 'react-vendor';
          }
          if (
            /\/node_modules\/(@reduxjs\/toolkit|react-redux|redux|redux-thunk|immer|reselect)\//.test(
              normalized
            )
          ) {
            return 'redux-vendor';
          }
          if (/\/node_modules\/lucide-react\//.test(normalized)) {
            return 'icons-vendor';
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'node',
    globals: true,
  },
});
