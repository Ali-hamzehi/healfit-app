import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    // Warm the same local viewer and worker used by the Home regression.
    warmup: {
      clientFiles: [
        './src/features/nutrition/PdfReader.tsx',
        './node_modules/pdfjs-dist/build/pdf.worker.min.mjs',
      ],
    },
  },
  optimizeDeps: { include: ['pdfjs-dist'] },
  test: {
    include: ['tests/unit/**/*.test.{ts,tsx}'],
  },
})
