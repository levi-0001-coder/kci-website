/**
 * sentry.edge.config.ts — Edge runtime Sentry initialisation
 * Covers middleware and any edge-deployed API routes.
 */
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  ...(process.env.SENTRY_DSN ? { dsn: process.env.SENTRY_DSN } : {}),
  tracesSampleRate: 0.1,
  environment:      process.env.NODE_ENV ?? 'development',
  enabled:          !!process.env.SENTRY_DSN,
})
