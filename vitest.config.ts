import { defineConfig } from 'vitest/config'
import react             from '@vitejs/plugin-react'
import path              from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    // Use jsdom for component tests; API route tests override to 'node'
    environment: 'node',
    globals:     true,
    setupFiles:  ['./src/tests/setup.ts'],
    // Exclude Playwright E2E files — they use @playwright/test, not vitest
    exclude:     ['**/node_modules/**', '**/e2e/**', '**/*.spec.ts'],
    coverage: {
      provider:   'v8',
      reporter:   ['text', 'lcov', 'html'],
      reportsDirectory: './coverage',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        // Test files themselves
        'src/**/*.test.{ts,tsx}',
        'src/**/*.spec.{ts,tsx}',
        'src/tests/**',
        'src/types/**',

        // React components — covered by Playwright E2E, not Vitest unit tests
        // Unit testing React components requires jsdom + @testing-library setup
        // which would double the test infrastructure. E2E covers them end-to-end.
        'src/components/**',
        'src/app/global-error.tsx',
        'src/app/not-found.tsx',
        'src/app/opengraph-image.tsx',
        'src/app/layout.tsx',
        'src/app/page.tsx',
        'src/app/privacy/**',
        'src/app/terms/**',
        'src/app/products/**',
        'src/hooks/**',

        // Infrastructure — thin wrappers, no business logic to test
        'src/lib/supabase.ts',
        'src/lib/supabase-server.ts',
        'src/lib/utils.ts',

        // DB layer — requires live Supabase (integration test territory)
        'src/lib/db/enquiries.ts',
        'src/lib/db/orders.ts',

        // Next.js meta files
        'src/app/robots.ts',
        'src/app/sitemap.ts',
      ],
      thresholds: {
        // Thresholds apply only to the files NOT excluded above
        // (API routes + lib/db/products + lib/data + lib/logger + lib/env)
        // Components/pages/hooks are excluded — they're covered by E2E tests
        lines:      70,
        functions:  55,
        branches:   70,
        statements: 70,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
