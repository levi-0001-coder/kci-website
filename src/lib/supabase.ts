import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''

/**
 * Browser-side Supabase client.
 * Will be `null` if credentials are not configured — safe to import anywhere.
 */
export const supabase: SupabaseClient | null =
  url && key ? createClient(url, key) : null
