import { createSupabaseServerClient } from '@/lib/supabase-server'

export type OrderStatus =
  | 'confirmed'
  | 'processing'
  | 'dispatched'
  | 'invoiced'
  | 'completed'
  | 'cancelled'

export interface OrderInsert {
  enquiry_id?:  string
  product:      string
  quantity:     string
  total_value?: string
  notes?:       string
}

export interface OrderResult {
  id?:    string
  error?: string
}

export async function insertOrder(data: OrderInsert): Promise<OrderResult> {
  const supabase = createSupabaseServerClient()
  if (!supabase) return { error: 'Supabase not configured' }

  const row = {
    enquiry_id:  data.enquiry_id ?? null,
    product:     data.product.slice(0, 200),
    quantity:    data.quantity.slice(0, 120),
    total_value: data.total_value?.slice(0, 100) ?? null,
    notes:       data.notes?.slice(0, 2000)       ?? null,
    status:      'confirmed' as OrderStatus,
  }

  const { data: result, error } = await supabase
    .from('purchase_orders')
    .insert(row)
    .select('id')
    .single()

  if (error) {
    console.error('[KCI DB] insertOrder() failed:', error.message, error.code)
    return { error: error.message }
  }

  return { id: result.id }
}

export async function updateOrderStatus(
  id:     string,
  status: OrderStatus,
): Promise<{ error?: string }> {
  const supabase = createSupabaseServerClient()
  if (!supabase) return { error: 'Supabase not configured' }

  const { error } = await supabase
    .from('purchase_orders')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) {
    console.error('[KCI DB] updateOrderStatus() failed:', error.message)
    return { error: error.message }
  }

  return {}
}
