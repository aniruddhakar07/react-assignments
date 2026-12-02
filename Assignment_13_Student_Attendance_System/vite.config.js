import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalizedId = id.replace(/\\/g, '/');
          if (!normalizedId.includes('/node_modules/')) return;
          if (
            normalizedId.includes('/recharts/') ||
            normalizedId.includes('/recharts-scale/') ||
            normalizedId.includes('/react-smooth/') ||
            normalizedId.includes('/d3-') ||
            normalizedId.includes('/lodash/') ||
            normalizedId.includes('/victory-vendor/')
          ) {
            return 'charts-vendor';
          }
          if (
            normalizedId.includes('/@reduxjs/') ||
            normalizedId.includes('/react-redux/') ||
            normalizedId.includes('/redux/') ||
            normalizedId.includes('/redux-thunk/') ||
            normalizedId.includes('/immer/') ||
            normalizedId.includes('/reselect/')
          ) {
            return 'redux-vendor';
          }
          if (normalizedId.includes('/lucide-react/')) {
            return 'icons-vendor';
          }
          if (
            normalizedId.includes('/react/') ||
            normalizedId.includes('/react-dom/') ||
            normalizedId.includes('/scheduler/')
          ) {
            return 'react-vendor';
          }
        },
      },
    },
  },
  test: {
    environment: 'node',
    globals: true,
    include: ['src/__tests__/**/*.test.{js,jsx}'],
  },
});
