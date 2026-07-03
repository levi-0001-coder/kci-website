import { createSupabaseServerClient } from '@/lib/supabase-server'

// ── Types ─────────────────────────────────────────────────────────────────────
export interface OrderInsert {
  enquiry_id?:  string        // FK to enquiries.id — optional
  product:      string
  quantity:     string
  total_value?: string
  notes?:       string
}

export type OrderStatus =
  | 'confirmed'
  | 'processing'
  | 'dispatched'
  | 'invoiced'
  | 'completed'
  | 'cancelled'

export interface OrderResult {
  id?:    string
  error?: string
}

// ── insertOrder ────────────────────────────────────────────────────────────────
/**
 * Creates a new purchase order row in Supabase.
 * Optionally linked to an existing enquiry via `enquiry_id`.
 */
export async function insertOrder(data: OrderInsert): Promise<OrderResult> {
  const supabase = createSupabaseServerClient()
  if (!supabase) return { error: 'Supabase not configured' }

  try {
    const { data: row, error } = await supabase
      .from('purchase_orders')
      .insert({ ...data, status: 'confirmed' as OrderStatus })
      .select('id')
      .single()

    if (error) return { error: error.message }
    return { id: row?.id as string }
  } catch (e) {
    return { error: String(e) }
  }
}

// ── updateOrderStatus ──────────────────────────────────────────────────────────
/**
 * Advances the status of a purchase order through the fulfilment pipeline.
 */
export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<{ error?: string }> {
  const supabase = createSupabaseServerClient()
  if (!supabase) return { error: 'Supabase not configured' }

  try {
    const { error } = await supabase
      .from('purchase_orders')
      .update({ status })
      .eq('id', id)

    if (error) return { error: error.message }
    return {}
  } catch (e) {
    return { error: String(e) }
  }
}
