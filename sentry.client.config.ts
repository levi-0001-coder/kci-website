/**
 * sentry.client.config.ts — Client-side Sentry initialisation
 *
 * Runs in the browser. Catches:
 *  - Unhandled JS exceptions (including Three.js/GSAP errors)
 *  - React render errors (via error boundaries)
 *  - Failed fetch calls (when explicitly captured)
 *  - Web Vitals (if tracing enabled)
 */
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  ...(process.env.NEXT_PUBLIC_SENTRY_DSN ? { dsn: process.env.NEXT_PUBLIC_SENTRY_DSN } : {}),

  // Sample 10% of pageloads for performance traces (free tier safe)
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.05 : 1.0,

  // Session replays disabled — no user data collection without explicit consent
  replaysSessionSampleRate: 0,
  replaysOnErrorSampleRate:  0,

  environment: process.env.NODE_ENV ?? 'development',
  ...(process.env.NEXT_PUBLIC_SENTRY_RELEASE ? { release: process.env.NEXT_PUBLIC_SENTRY_RELEASE } : {}),
  enabled:     !!process.env.NEXT_PUBLIC_SENTRY_DSN,

  ignoreErrors: [
    // Browser extension noise
    'ResizeObserver loop limit exceeded',
    'ResizeObserver loop completed with undelivered notifications',
    // Navigation cancellations
    'AbortError',
    'The user aborted a request',
    // Chrome internal
    'Non-Error promise rejection captured',
    // NEXT.js internal navigation
    'NEXT_REDIRECT',
    'NEXT_NOT_FOUND',
  ],

  beforeSend(event) {
    // Don't send events in development unless testing Sentry
    if (process.env.NODE_ENV === 'development' && !process.env.NEXT_PUBLIC_SENTRY_DSN) {
      return null
    }
    // Strip any accidental PII from request URLs (query params)
    if (event.request?.url) {
      try {
        const url = new URL(event.request.url)
        // Remove query params that might contain sensitive data
        url.search = ''
        event.request.url = url.toString()
      } catch {
        // URL parse failed — leave as-is
      }
    }
    return event
  },
})
