import { createSupabaseServerClient } from '@/lib/supabase-server'

export type EnquiryStatus = 'new' | 'contacted' | 'quoted' | 'closed'

export interface EnquiryInsert {
  name:       string
  company:    string
  email:      string
  country?:   string
  product:    string
  quantity?:  string
  message?:   string
  ip_address?: string
}

export interface EnquiryResult {
  id?:    string
  error?: string
}

/**
 * Inserts a new enquiry into Supabase.
 * Inputs are already validated at the API route layer; this function
 * handles the DB write and returns the new row's UUID.
 */
export async function insertEnquiry(data: EnquiryInsert): Promise<EnquiryResult> {
  const supabase = createSupabaseServerClient()

  if (!supabase) {
    console.warn('[KCI DB] insertEnquiry() — Supabase not configured')
    // Return a fake ID so the API can still respond with success in dev/preview
    return { id: `dev-${Date.now()}` }
  }

  // Truncate fields defensively (belt-and-suspenders beyond the API validation)
  const row = {
    name:       data.name.slice(0, 120),
    company:    data.company.slice(0, 200),
    email:      data.email.toLowerCase().slice(0, 254),
    country:    data.country?.slice(0, 100) || null,
    product:    data.product.slice(0, 200),
    quantity:   data.quantity?.slice(0, 120) || null,
    message:    data.message?.slice(0, 2000) || null,
    ip_address: data.ip_address?.slice(0, 45) || null, // IPv6 max 45 chars
    status:     'new' as EnquiryStatus,
  }

  const { data: result, error } = await supabase
    .from('enquiries')
    .insert(row)
    .select('id')
    .single()

  if (error) {
    console.error('[KCI DB] insertEnquiry() failed:', error.message, error.code)
    return { error: error.message }
  }

  return { id: result.id }
}

/**
 * Updates the status of an existing enquiry.
 * Called from admin workflows.
 */
export async function updateEnquiryStatus(
  id:     string,
  status: EnquiryStatus,
): Promise<{ error?: string }> {
  const supabase = createSupabaseServerClient()
  if (!supabase) return { error: 'Supabase not configured' }

  const { error } = await supabase
    .from('enquiries')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) {
    console.error('[KCI DB] updateEnquiryStatus() failed:', error.message)
    return { error: error.message }
  }

  return {}
}
