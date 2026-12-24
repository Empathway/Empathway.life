import { defineConfig, devices } from '@playwright/test'

// Both versions must be built first (npm run test:e2e does it).
const publicPort = Number(process.env.PUBLIC_PORT ?? 4310)
const previewPort = Number(process.env.PREVIEW_PORT ?? 4311)

const server = (mode: 'public' | 'preview', port: number) => ({
  command: `npm run start:${mode} -- -p ${port}`,
  url: `http://localhost:${port}/help`,
  reuseExistingServer: false,
  env: { SITE_MODE: mode },
})

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  // The service worker stores pages and fetches them in the background, which the
  // tests of "nothing is stored or requested" would count. Only offline.spec.ts turns it on.
  use: { trace: 'retain-on-failure', serviceWorkers: 'block' },
  webServer: [server('public', publicPort), server('preview', previewPort)],
  projects: [
    {
      name: 'desktop',
      testIgnore: /preview\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${publicPort}` },
    },
    {
      name: 'phone',
      testIgnore: /preview\.spec\.ts/,
      use: { ...devices['Pixel 7'], baseURL: `http://localhost:${publicPort}` },
    },
    {
      name: 'preview',
      testMatch: /preview\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${previewPort}` },
    },
  ],
})
