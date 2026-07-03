import { NextRequest, NextResponse } from 'next/server'
import { insertOrder, updateOrderStatus, type OrderStatus } from '@/lib/db/orders'

// ── POST /api/orders — create a new purchase order ────────────────────────
export async function POST(req: NextRequest) {
  let body: {
    enquiry_id?:  string
    product:      string
    quantity:     string
    total_value?: string
    notes?:       string
  }

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { enquiry_id, product, quantity, total_value, notes } = body

  if (!product?.trim() || !quantity?.trim()) {
    return NextResponse.json({ error: 'product and quantity are required' }, { status: 400 })
  }

  const { id, error } = await insertOrder({
    enquiry_id,
    product:     product.trim(),
    quantity:    quantity.trim(),
    total_value: total_value?.trim(),
    notes:       notes?.trim(),
  })

  if (error) {
    console.error('[KCI Orders] Insert failed:', error)
    return NextResponse.json({ error }, { status: 500 })
  }

  return NextResponse.json({ success: true, id }, { status: 201 })
}

// ── PATCH /api/orders — update order status ───────────────────────────────
export async function PATCH(req: NextRequest) {
  let body: { id: string; status: OrderStatus }

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { id, status } = body

  const validStatuses: OrderStatus[] = [
    'confirmed', 'processing', 'dispatched', 'invoiced', 'completed', 'cancelled',
  ]

  if (!id?.trim()) {
    return NextResponse.json({ error: 'id is required' }, { status: 400 })
  }
  if (!validStatuses.includes(status)) {
    return NextResponse.json(
      { error: `status must be one of: ${validStatuses.join(', ')}` },
      { status: 400 },
    )
  }

  const { error } = await updateOrderStatus(id, status)

  if (error) {
    console.error('[KCI Orders] Update failed:', error)
    return NextResponse.json({ error }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
