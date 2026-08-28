import { NextRequest, NextResponse } from 'next/server'
import { insertOrder, updateOrderStatus, type OrderStatus } from '@/lib/db/orders'
import { logger } from '@/lib/logger'

function isAuthorized(req: NextRequest): boolean {
  const apiKey = process.env.ORDERS_API_KEY
  if (!apiKey) return false
  const authHeader = req.headers.get('Authorization')
  if (!authHeader?.startsWith('Bearer ')) return false
  const provided = authHeader.slice(7)
  if (provided.length !== apiKey.length) return false
  let mismatch = 0
  for (let i = 0; i < apiKey.length; i++) {
    mismatch |= provided.charCodeAt(i) ^ apiKey.charCodeAt(i)
  }
  return mismatch === 0
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    logger.warn({ event: 'order.auth_failed', method: 'POST' })
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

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
    ...(enquiry_id ? { enquiry_id } : {}),
    product:     product.trim(),
    quantity:    quantity.trim(),
    ...(total_value?.trim() ? { total_value: total_value.trim() } : {}),
    ...(notes?.trim()       ? { notes: notes.trim() }             : {}),
  })

  if (error) {
    logger.error({ event: 'order.create_failed', product: product.trim(), error: new Error(String(error)) })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }

  logger.info({ event: 'order.created', id, product: product.trim(), quantity: quantity.trim() })
  return NextResponse.json({ success: true, id }, { status: 201 })
}

export async function PATCH(req: NextRequest) {
  if (!isAuthorized(req)) {
    logger.warn({ event: 'order.auth_failed', method: 'PATCH' })
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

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
    logger.error({ event: 'order.update_failed', id, status, error: new Error(String(error)) })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }

  logger.info({ event: 'order.updated', id, status })
  return NextResponse.json({ success: true })
}
