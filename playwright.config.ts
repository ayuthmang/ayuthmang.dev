import { defineConfig, devices } from '@playwright/test'

const APP_PORT = 3100
const MOCK_FEED_PORT = 4010
const baseURL = `http://127.0.0.1:${APP_PORT}`
const isCI = Boolean(process.env.CI)

/**
 * End-to-end tests: real pages from a production build, in the browser
 * engines and screen sizes readers use. Unit tests stay in Vitest; these files
 * end in `.e2e.ts` so the two runners never pick up each other's tests.
 */
export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
    { name: 'mobile-safari', use: { ...devices['iPhone 15'] } },
  ],
  // Started in order. The feed has to be up before the build, because the
  // build prerenders every Medium article from it.
  webServer: [
    {
      name: 'mock-feed',
      command: 'node e2e/mock-feed-server.mjs',
      url: `http://127.0.0.1:${MOCK_FEED_PORT}/health`,
      env: { MOCK_FEED_PORT: String(MOCK_FEED_PORT) },
      reuseExistingServer: !isCI,
    },
    {
      name: 'site',
      command: `pnpm build && pnpm start --hostname 127.0.0.1 --port ${APP_PORT}`,
      url: baseURL,
      env: { MEDIUM_FEED_URL: `http://127.0.0.1:${MOCK_FEED_PORT}/feed` },
      reuseExistingServer: !isCI,
      timeout: 5 * 60 * 1000,
    },
  ],
})
