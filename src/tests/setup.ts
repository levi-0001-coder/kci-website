import { vi, beforeEach, afterEach } from 'vitest'

// ── Silence console in test output (noisy Next.js internals) ───────────────
// Tests that assert console output can spy on it directly.
beforeEach(() => {
  vi.spyOn(console, 'info').mockImplementation(() => {})
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})
