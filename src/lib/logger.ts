/**
 * lib/logger.ts — Structured logging for KCI API routes
 *
 * Design decisions:
 *  - All output is JSON so Vercel Log Drain / Datadog / CloudWatch can parse it
 *  - No PII ever enters logs: name, email, and message are never logged
 *  - Sentry is captured for errors; logs are for audit trail + ops visibility
 *  - In development, pretty-prints to console for readability
 *
 * Log levels: info (normal ops), warn (degraded but handled), error (something broke)
 *
 * Standard event names (keep consistent for alerting rules):
 *  rfq.received        — enquiry POSTed, before DB write
 *  rfq.saved           — enquiry written to Supabase successfully
 *  rfq.db_failed       — Supabase write failed (CRITICAL — lead lost)
 *  rfq.email_skipped   — Resend not configured (expected in dev)
 *  rfq.email_sent      — admin notification sent
 *  rfq.email_failed    — Resend call failed (non-blocking)
 *  rfq.rate_limited    — request rejected by rate limiter
 *  rfq.validation_fail — request rejected at field validation
 *  order.created       — new purchase order written
 *  order.updated       — order status changed
 *  order.auth_failed   — /api/orders called without valid key
 */

import * as Sentry from '@sentry/nextjs'

export type LogLevel = 'info' | 'warn' | 'error'

interface LogPayload {
  event:       string
  [key: string]: unknown
}

function log(level: LogLevel, payload: LogPayload): void {
  const entry = {
    level,
    timestamp: new Date().toISOString(),
    service:   'kci-website',
    env:       process.env.NODE_ENV ?? 'unknown',
    ...payload,
  }

  const line = JSON.stringify(entry)

  if (process.env.NODE_ENV === 'development') {
    // Coloured output for local dev
    const colours: Record<LogLevel, string> = {
      info:  '\x1b[36m',   // cyan
      warn:  '\x1b[33m',   // yellow
      error: '\x1b[31m',   // red
    }
    const reset = '\x1b[0m'
    console[level](`${colours[level]}[KCI ${level.toUpperCase()}]${reset}`, line)
  } else {
    console[level](line)
  }
}

export const logger = {
  info(payload: LogPayload): void {
    log('info', payload)
  },

  warn(payload: LogPayload): void {
    log('warn', payload)
  },

  /**
   * Logs an error AND sends it to Sentry.
   * Pass `error` as the raw Error/exception object when available.
   */
  error(payload: LogPayload & { error?: unknown }): void {
    const { error, ...rest } = payload
    log('error', rest)

    // Capture in Sentry with full context
    if (error) {
      Sentry.withScope((scope) => {
        // Attach structured log payload as Sentry context (no PII)
        scope.setContext('log_context', rest)
        scope.setTag('event', rest.event)
        if (typeof rest.status_code === 'number') {
          scope.setTag('status_code', String(rest.status_code))
        }
        if (error instanceof Error) {
          Sentry.captureException(error)
        } else {
          Sentry.captureMessage(String(error), 'error')
        }
      })
    }
  },
}
