/**
 * lib/env.ts — Runtime environment variable validation
 *
 * Problem: without this, missing env vars cause silent failures in production.
 * Example: if SUPABASE_SERVICE_ROLE_KEY is missing, insertEnquiry() returns
 * { id: 'dev-...' } and the enquiry is silently lost forever.
 *
 * This module:
 *  1. In production, throws hard on startup if any required var is missing
 *  2. In dev, warns (non-blocking) so the dev server still starts
 *  3. Exports typed accessors so the rest of the codebase never uses
 *     process.env directly for critical vars
 *
 * IMPORTANT: import this module in instrumentation.ts so validation runs
 * at server startup, not at first request.
 */

import { logger } from './logger'

// ── Required in production, warned in dev ───────────────────────────────
const REQUIRED_PRODUCTION: ReadonlyArray<string> = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'RESEND_API_KEY',
  'ORDERS_API_KEY',
]

// ── Optional — degrade gracefully if absent ──────────────────────────────
const OPTIONAL: ReadonlyArray<string> = [
  'UPSTASH_REDIS_REST_URL',
  'UPSTASH_REDIS_REST_TOKEN',
  'SENTRY_DSN',
  'ADMIN_EMAIL',
  'FROM_EMAIL',
  'NEXT_PUBLIC_BASE_URL',
]

export function validateEnv(): void {
  const isProd = process.env.NODE_ENV === 'production'

  const missing = REQUIRED_PRODUCTION.filter((key) => !process.env[key]?.trim())

  if (missing.length === 0) return

  const message = `Missing required environment variables: ${missing.join(', ')}`

  if (isProd) {
    // Hard fail — don't serve traffic with a broken configuration
    logger.error({
      event:   'startup.env_missing',
      missing,
      message: 'Server startup aborted — required env vars not set',
    })
    throw new Error(`[KCI] ${message}. Set these in your Vercel project settings.`)
  } else {
    // Soft warn in dev — site still works with static fallbacks
    logger.warn({
      event:   'startup.env_missing',
      missing,
      message: 'Some env vars not set — using static fallbacks (fine for local dev)',
    })
  }
}

// ── Typed accessors — use these instead of process.env directly ──────────

/** Supabase project URL. Required in production. */
export function getSupabaseUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_URL || undefined
}

/** Supabase service role key (server-side only). Required in production. */
export function getSupabaseServiceKey(): string | undefined {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || undefined
}

/** Resend API key. Required in production for email delivery. */
export function getResendApiKey(): string | undefined {
  return process.env.RESEND_API_KEY || undefined
}

/** Orders API key. Required in production to protect /api/orders. */
export function getOrdersApiKey(): string | undefined {
  return process.env.ORDERS_API_KEY || undefined
}

/** Sentry DSN. Optional — observability degrades gracefully without it. */
export function getSentryDsn(): string | undefined {
  return process.env.SENTRY_DSN || undefined
}

/** Admin email for RFQ notifications. Defaults to KCI's email. */
export function getAdminEmail(): string {
  return process.env.ADMIN_EMAIL || 'kcioffice@gmail.com'
}

/** Verified sending domain for Resend. */
export function getFromEmail(): string {
  return process.env.FROM_EMAIL || 'noreply@kingchemicalindustries.com'
}
