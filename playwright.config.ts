import { defineConfig } from '@playwright/test'

const port = Number(process.env.PLAYWRIGHT_PREVIEW_PORT ?? 4173)
const baseURL = `http://127.0.0.1:${port}`
const devPort = Number(process.env.PLAYWRIGHT_DEV_PORT ?? 5174)
const devURL = `http://127.0.0.1:${devPort}`
const reuseExistingServer = process.env.PLAYWRIGHT_REUSE_SERVER === '1'

export default defineConfig({
  testDir: './tests/e2e',
  outputDir: './test-results/playwright',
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
        'stage-06-production.spec.ts',
        'stage-07-production.spec.ts',
        'stage-08-production.spec.ts',
        'stage-09-production.spec.ts',
        'stage-10-production.spec.ts',
        'stage-11-production.spec.ts',
        'stage-12-production.spec.ts',
        'stage-13-production.spec.ts',
        'stage-13-worker.spec.ts',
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
    {
      name: 'doctors',
      testMatch: 'stage-06-scenarios.spec.ts',
      use: { baseURL: devURL },
    },
    {
      name: 'orders',
      testMatch: 'stage-07-scenarios.spec.ts',
      use: { baseURL: devURL },
    },
    {
      name: 'subscriptions',
      testMatch: 'stage-08-scenarios.spec.ts',
      use: { baseURL: devURL },
    },
    {
      name: 'medical',
      testMatch: 'stage-09-scenarios.spec.ts',
      use: { baseURL: devURL },
    },
    {
      name: 'nutrition',
      testMatch: 'stage-10-scenarios.spec.ts',
      use: { baseURL: devURL },
    },
    {
      name: 'messaging',
      testMatch: 'stage-11-scenarios.spec.ts',
      use: { baseURL: devURL },
    },
    {
      name: 'account-notifications',
      testMatch: 'stage-12-scenarios.spec.ts',
      use: { baseURL: devURL },
    },
    {
      name: 'pwa-scenarios',
      testMatch: 'stage-13-scenarios.spec.ts',
      use: { baseURL: devURL },
    },
    {
      name: 'patient-journey',
      testMatch: 'stage-14-journey.spec.ts',
      use: { baseURL: devURL },
    },
  ],
  webServer: [
    {
      command: `node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port ${port} --strictPort`,
      url: baseURL,
      reuseExistingServer,
    },
    {
      command: `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port ${devPort} --strictPort`,
      url: devURL,
      env: { VITE_HEALFIT_TEST_JOURNEY: '1' },
      reuseExistingServer,
    },
  ],
})
