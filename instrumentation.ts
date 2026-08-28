/**
 * instrumentation.ts — Next.js 14 server startup hook
 *
 * This file runs ONCE when the Next.js server starts, before any request
 * is handled. It is the correct place for:
 *  1. Sentry initialisation (so it catches ALL errors, including startup ones)
 *  2. Environment variable validation (fail fast, don't serve broken config)
 *
 * Next.js docs: https://nextjs.org/docs/app/building-your-application/optimizing/instrumentation
 * Enable with: experimental.instrumentationHook = true in next.config.js
 */

export async function register() {
  // ── Sentry: server-side (Node.js runtime) ──────────────────────────────
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { init, captureException } = await import('@sentry/nextjs')

    init({
      ...(process.env.SENTRY_DSN ? { dsn: process.env.SENTRY_DSN } : {}),

      // Performance: sample 10% of transactions to stay within free tier
      tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,

      // Session replays: disabled (no user data collection without consent)
      replaysSessionSampleRate: 0,
      replaysOnErrorSampleRate:  0,

      // Environment tagging for Sentry project filtering
      environment: process.env.NODE_ENV ?? 'development',

      // Release tracking — set SENTRY_RELEASE in CI/CD to the git SHA
      ...(process.env.SENTRY_RELEASE ? { release: process.env.SENTRY_RELEASE } : {}),

      // Don't send events if DSN not configured (dev/preview without Sentry)
      enabled: !!process.env.SENTRY_DSN,

      // Ignore common noise
      ignoreErrors: [
        // Browser extension errors
        'TypeError: Failed to fetch',
        'NetworkError',
        // Next.js navigation cancellations
        'AbortError',
        'NEXT_REDIRECT',
        'NEXT_NOT_FOUND',
      ],

      beforeSend(event) {
        // Strip any PII that might slip through — belt-and-suspenders
        if (event.request?.data) {
          const data = event.request.data as Record<string, unknown>
          // Remove sensitive fields from request payloads in Sentry
          const sensitiveKeys = ['name', 'email', 'message', 'password', 'token']
          for (const key of sensitiveKeys) {
            if (key in data) data[key] = '[REDACTED]'
          }
        }
        return event
      },
    })

    // Run env validation after Sentry is up so any thrown error is captured
    try {
      const { validateEnv } = await import('@/lib/env')
      validateEnv()
    } catch (err) {
      captureException(err)
      // Re-throw in production — don't serve broken config
      if (process.env.NODE_ENV === 'production') throw err
    }
  }

  // ── Sentry: edge runtime ───────────────────────────────────────────────
  if (process.env.NEXT_RUNTIME === 'edge') {
    const { init } = await import('@sentry/nextjs')
    init({
      ...(process.env.SENTRY_DSN ? { dsn: process.env.SENTRY_DSN } : {}),
      tracesSampleRate: 0.1,
      environment:      process.env.NODE_ENV ?? 'development',
      enabled:          !!process.env.SENTRY_DSN,
    })
  }
}
