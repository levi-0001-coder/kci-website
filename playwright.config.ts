import { defineConfig, devices } from '@playwright/test'

/**
 * KCI Website — Playwright E2E config
 *
 * Runs against a locally started Next.js server.
 * In CI the server is started by the workflow; locally `npm run test:e2e` spins it up.
 */
export default defineConfig({
  testDir:     './src/tests/e2e',
  fullyParallel: true,
  forbidOnly:  !!process.env.CI,
  retries:     process.env.CI ? 2 : 0,
  ...(process.env.CI ? { workers: 1 } : {}),
  reporter:    process.env.CI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'],   ['html', { open: 'on-failure' }]],

  use: {
    baseURL:            'http://localhost:3000',
    trace:              'on-first-retry',
    screenshot:         'only-on-failure',
    video:              'on-first-retry',
    // Consistent viewport for visual assertions
    viewport:           { width: 1440, height: 900 },
    // Don't follow redirects silently — assert them explicitly
    actionTimeout:      10_000,
    navigationTimeout:  30_000,
  },

  projects: [
    {
      name: 'chromium',
      use:  { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile-safari',
      use:  { ...devices['iPhone 14'] },
    },
  ],

  // Start the Next.js dev server before running tests
  webServer: {
    command:            'npm run dev',
    url:                'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout:            60_000,
    stdout:             'ignore',
    stderr:             'pipe',
    env: {
      // Suppress Supabase in E2E — tests static fallback behaviour
      NEXT_PUBLIC_SUPABASE_URL:      '',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: '',
      SUPABASE_SERVICE_ROLE_KEY:     '',
      // Don't send real emails in E2E
      RESEND_API_KEY:                '',
      // Use a test key for orders
      ORDERS_API_KEY:                'e2e-test-key-minimum-length-ok',
    },
  },
})
