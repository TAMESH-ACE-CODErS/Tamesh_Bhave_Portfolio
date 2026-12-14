import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/',
  plugins: [react()],
  server: {
    watch: {
      // Cloud-synced / editor-locked source files can crash the Windows file
      // watcher with EBUSY (the resume JPEG did). It is not imported by the
      // app, so the watcher does not need to hold a handle on it.
      ignored: ['**/Tamesh resume.jpeg'],
    },
  },
  build: {
    outDir: 'dist',
    // three.js is intentionally isolated in its own vendor chunk (~1 MB);
    // the app shell stays small, so the default 500 kB warning is just noise.
    chunkSizeWarningLimit: 1100,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei'],
          react: ['react', 'react-dom'],
          motion: ['framer-motion'],
        },
      },
    },
  },
});
