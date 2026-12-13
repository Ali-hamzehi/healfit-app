import { defineConfig } from '@playwright/test'

const port = 4173
const baseURL = `http://127.0.0.1:${port}`
const devPort = 5174
const devURL = `http://127.0.0.1:${devPort}`

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL,
    browserName: 'chromium',
    channel: process.env.PLAYWRIGHT_CHANNEL,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'production',
      testMatch: [
        'foundation.spec.ts',
        'production-routes.spec.ts',
        'navigation-production.spec.ts',
        'authentication.spec.ts',
        'home-production.spec.ts',
      ],
    },
    {
      name: 'showcase',
      testMatch: 'showcase.spec.ts',
      use: { baseURL: devURL },
    },
    {
      name: 'shell',
      testMatch: 'shell.spec.ts',
      use: { baseURL: devURL },
    },
    {
      name: 'home',
      testMatch: 'home.spec.ts',
      use: { baseURL: devURL },
    },
  ],
  webServer: [
    {
      command: `npm run preview -- --port ${port} --strictPort`,
      url: baseURL,
      reuseExistingServer: false,
    },
    {
      command: `npm run dev -- --port ${devPort} --strictPort`,
      url: devURL,
      reuseExistingServer: false,
    },
  ],
})
