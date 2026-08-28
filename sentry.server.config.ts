/**
 * sentry.server.config.ts — Server-side Sentry initialisation
 *
 * Runs in Node.js (API routes, server components).
 * Catches:
 *  - API route unhandled exceptions
 *  - Supabase write failures (rfq.db_failed)
 *  - Resend delivery failures (rfq.email_failed)
 *  - Environment startup errors
 */
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  ...(process.env.SENTRY_DSN ? { dsn: process.env.SENTRY_DSN } : {}),

  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,

  environment: process.env.NODE_ENV ?? 'development',
  ...(process.env.SENTRY_RELEASE ? { release: process.env.SENTRY_RELEASE } : {}),
  enabled:     !!process.env.SENTRY_DSN,

  // Attach request URL (no query params) to every event automatically
  autoSessionTracking: false, // server-side sessions not meaningful here

  beforeSend(event) {
    // Strip PII from request data (belt-and-suspenders over instrumentation.ts)
    if (event.request?.data && typeof event.request.data === 'object') {
      const data = event.request.data as Record<string, unknown>
      const sensitiveKeys = ['name', 'email', 'message', 'password', 'token', 'key']
      for (const key of sensitiveKeys) {
        if (key in data) data[key] = '[REDACTED]'
      }
    }
    return event
  },
})
