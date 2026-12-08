import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

export default defineConfig({
  testDir: './tests',

  // The staging reset endpoint is global: it restores the seed data for everyone.
  // Running tests in parallel would let one test's reset wipe another test's state,
  // so the suite runs serially. Each test resets the data itself (see cleanState).
  fullyParallel: false,
  workers: 1,

  // No retries: a retry can hide a flaky test. Fix the cause instead.
  retries: 0,
  forbidOnly: !!process.env.CI,

  timeout: 30_000,
  expect: { timeout: 7_000 },

  reporter: [['list'], ['html', { open: 'never' }]],
  globalSetup: './global-setup.ts',

  use: {
    channel: process.env.BROWSER_CHANNEL || undefined,
    baseURL: env.baseUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  projects: [
    { name: 'api', testMatch: /tests\/api\/.*\.spec\.ts/ },
    {
      name: 'ui',
      testMatch: /tests\/ui\/.*\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
