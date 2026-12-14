import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { readFileSync } from 'node:fs'
import { publicPwa } from './build/pwa'

const { version } = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf8'),
) as { version: string }
export default defineConfig({
  plugins: [react(), tailwindcss(), publicPwa(version)],
  define: { __HEALFIT_VERSION__: JSON.stringify(version) },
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
