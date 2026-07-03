import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Server-side Supabase client (API routes + Server Components).
 * Uses SERVICE_ROLE_KEY when available (bypasses RLS for trusted server ops),
 * falls back to ANON_KEY, and returns null when no credentials are set.
 */
export function createSupabaseServerClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    ''

  if (!url || !key) return null

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
