import { createSupabaseServerClient } from '@/lib/supabase-server'

// ── Types ─────────────────────────────────────────────────────────────────────
export interface EnquiryInsert {
  name:        string
  company:     string
  email:       string
  country?:    string
  product:     string
  quantity?:   string
  message?:    string
  ip_address?: string
}

export type EnquiryStatus = 'new' | 'contacted' | 'quoted' | 'closed'

export interface EnquiryResult {
  id?:    string
  error?: string
}

// ── insertEnquiry ──────────────────────────────────────────────────────────────
/**
 * Saves a new enquiry to Supabase.
 * Returns `{ id }` on success, `{ error }` on failure.
 * Returns `{}` (empty) if Supabase is not configured — email-only mode.
 */
export async function insertEnquiry(data: EnquiryInsert): Promise<EnquiryResult> {
  const supabase = createSupabaseServerClient()
  if (!supabase) return {}       // Supabase not configured — email-only mode, that's fine

  try {
    const { data: row, error } = await supabase
      .from('enquiries')
      .insert({ ...data, status: 'new' as EnquiryStatus })
      .select('id')
      .single()

    if (error) return { error: error.message }
    return { id: row?.id as string }
  } catch (e) {
    return { error: String(e) }
  }
}

// ── updateEnquiryStatus ────────────────────────────────────────────────────────
/**
 * Updates the status of an existing enquiry.
 * Called from admin workflows.
 */
export async function updateEnquiryStatus(
  id: string,
  status: EnquiryStatus,
): Promise<{ error?: string }> {
  const supabase = createSupabaseServerClient()
  if (!supabase) return { error: 'Supabase not configured' }

  try {
    const { error } = await supabase
      .from('enquiries')
      .update({ status })
      .eq('id', id)

    if (error) return { error: error.message }
    return {}
  } catch (e) {
    return { error: String(e) }
  }
}
