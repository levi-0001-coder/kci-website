/**
 * Unit tests — POST /api/orders + PATCH /api/orders
 *
 * Risk level: HIGH — financial records. A missing auth check exposes
 * order creation and status manipulation to anyone on the internet.
 *
 * Coverage strategy:
 *  - Auth: no key → 401, wrong key → 401, correct key → pass
 *  - Timing-safe comparison: different-length keys must also 401
 *  - POST: missing fields → 400, DB error → 500, success → 201
 *  - PATCH: missing id → 400, invalid status → 400 with list, DB error → 500, success → 200
 *  - All valid status transitions
 *  - Body parse failure → 400
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

vi.mock('@/lib/db/orders', () => ({
  insertOrder:       vi.fn(),
  updateOrderStatus: vi.fn(),
}))

const VALID_API_KEY = 'super-secret-test-key-32chars!!'

function makeRequest(
  method: 'POST' | 'PATCH',
  body: unknown,
  apiKey?: string,
): NextRequest {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (apiKey !== undefined) {
    headers['Authorization'] = `Bearer ${apiKey}`
  }
  return new NextRequest('http://localhost/api/orders', {
    method,
    headers,
    body: JSON.stringify(body),
  })
}

describe('POST /api/orders', () => {
  let POST: (req: NextRequest) => Promise<Response>
  let insertOrder: ReturnType<typeof vi.fn>

  beforeEach(async () => {
    process.env.ORDERS_API_KEY = VALID_API_KEY
    vi.resetModules()
    const route = await import('@/app/api/orders/route')
    const db    = await import('@/lib/db/orders')
    POST        = route.POST
    insertOrder = db.insertOrder as ReturnType<typeof vi.fn>
  })

  // ── Auth ──────────────────────────────────────────────────────────────────
  describe('authentication', () => {
    it('returns 401 when Authorization header is absent', async () => {
      const req = new NextRequest('http://localhost/api/orders', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ product: 'X', quantity: '1' }),
      })
      const res = await POST(req)
      expect(res.status).toBe(401)
    })

    it('returns 401 when api key is wrong', async () => {
      const res = await POST(makeRequest('POST', { product: 'X', quantity: '1' }, 'wrong-key'))
      expect(res.status).toBe(401)
    })

    it('returns 401 when header uses wrong scheme (Basic instead of Bearer)', async () => {
      const req = new NextRequest('http://localhost/api/orders', {
        method:  'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization:  `Basic ${VALID_API_KEY}`,
        },
        body: JSON.stringify({ product: 'X', quantity: '1' }),
      })
      const res = await POST(req)
      expect(res.status).toBe(401)
    })

    it('returns 401 when ORDERS_API_KEY env var is not set', async () => {
      delete process.env.ORDERS_API_KEY
      vi.resetModules()
      const route = await import('@/app/api/orders/route')
      const res   = await route.POST(
        makeRequest('POST', { product: 'X', quantity: '1' }, VALID_API_KEY),
      )
      expect(res.status).toBe(401)
      process.env.ORDERS_API_KEY = VALID_API_KEY
    })

    it('returns 401 for key with correct content but different length (timing-safe)', async () => {
      // A key that's a prefix of the real key — would pass naive comparison
      const shortKey = VALID_API_KEY.slice(0, -1)
      const res = await POST(makeRequest('POST', { product: 'X', quantity: '1' }, shortKey))
      expect(res.status).toBe(401)
    })

    it('passes with correct api key', async () => {
      insertOrder.mockResolvedValue({ id: 'uuid-order-1' })
      const res = await POST(makeRequest('POST', { product: 'Chemical A', quantity: '100 kg' }, VALID_API_KEY))
      expect(res.status).toBe(201)
    })
  })

  // ── Validation ────────────────────────────────────────────────────────────
  describe('field validation', () => {
    it('returns 400 when product is missing', async () => {
      const res  = await POST(makeRequest('POST', { quantity: '100 kg' }, VALID_API_KEY))
      const json = await res.json()
      expect(res.status).toBe(400)
      expect(json.error).toMatch(/product.*quantity/i)
    })

    it('returns 400 when quantity is missing', async () => {
      const res = await POST(makeRequest('POST', { product: 'Chemical A' }, VALID_API_KEY))
      expect(res.status).toBe(400)
    })

    it('returns 400 when product is whitespace-only', async () => {
      const res = await POST(makeRequest('POST', { product: '   ', quantity: '100 kg' }, VALID_API_KEY))
      expect(res.status).toBe(400)
    })

    it('returns 400 for invalid JSON body', async () => {
      const req = new NextRequest('http://localhost/api/orders', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${VALID_API_KEY}` },
        body:    'not-json',
      })
      const res = await POST(req)
      expect(res.status).toBe(400)
    })

    it('accepts optional fields: enquiry_id, total_value, notes', async () => {
      insertOrder.mockResolvedValue({ id: 'uuid-full' })
      const res = await POST(makeRequest('POST', {
        product:     'Fenbendazole',
        quantity:    '500 kg',
        enquiry_id:  'enq-uuid-123',
        total_value: '₹ 2,50,000',
        notes:       'urgent delivery required',
      }, VALID_API_KEY))
      expect(res.status).toBe(201)
    })
  })

  // ── DB error handling ─────────────────────────────────────────────────────
  describe('database errors', () => {
    it('returns 500 when DB insert fails', async () => {
      insertOrder.mockResolvedValue({ error: 'db error' })
      const res = await POST(makeRequest('POST', { product: 'X', quantity: '1 kg' }, VALID_API_KEY))
      expect(res.status).toBe(500)
      const json = await res.json()
      expect(json.error).not.toContain('db error') // no internal detail leaked
    })
  })

  // ── Success shape ─────────────────────────────────────────────────────────
  describe('success response', () => {
    it('returns { success: true, id } on create', async () => {
      insertOrder.mockResolvedValue({ id: 'new-order-uuid' })
      const res  = await POST(makeRequest('POST', { product: 'MCA', quantity: '200 kg' }, VALID_API_KEY))
      const json = await res.json()
      expect(json.success).toBe(true)
      expect(json.id).toBe('new-order-uuid')
    })
  })
})

describe('PATCH /api/orders', () => {
  let PATCH: (req: NextRequest) => Promise<Response>
  let updateOrderStatus: ReturnType<typeof vi.fn>

  beforeEach(async () => {
    process.env.ORDERS_API_KEY = VALID_API_KEY
    vi.resetModules()
    const route = await import('@/app/api/orders/route')
    const db    = await import('@/lib/db/orders')
    PATCH            = route.PATCH
    updateOrderStatus = db.updateOrderStatus as ReturnType<typeof vi.fn>
  })

  // ── Auth ──────────────────────────────────────────────────────────────────
  it('returns 401 without auth', async () => {
    const req = new NextRequest('http://localhost/api/orders', {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ id: 'uuid', status: 'completed' }),
    })
    const res = await PATCH(req)
    expect(res.status).toBe(401)
  })

  // ── Validation ────────────────────────────────────────────────────────────
  describe('field validation', () => {
    it('returns 400 when id is missing', async () => {
      const res  = await PATCH(makeRequest('PATCH', { status: 'completed' }, VALID_API_KEY))
      const json = await res.json()
      expect(res.status).toBe(400)
      expect(json.error).toMatch(/id/i)
    })

    it('returns 400 when id is empty string', async () => {
      const res = await PATCH(makeRequest('PATCH', { id: '', status: 'completed' }, VALID_API_KEY))
      expect(res.status).toBe(400)
    })

    it('returns 400 for invalid status value', async () => {
      const res  = await PATCH(makeRequest('PATCH', { id: 'uuid', status: 'shipped' }, VALID_API_KEY))
      const json = await res.json()
      expect(res.status).toBe(400)
      expect(json.error).toMatch(/status must be one of/i)
    })

    it('error message for invalid status lists all valid values', async () => {
      const res  = await PATCH(makeRequest('PATCH', { id: 'uuid', status: 'invalid' }, VALID_API_KEY))
      const json = await res.json()
      const validStatuses = ['confirmed', 'processing', 'dispatched', 'invoiced', 'completed', 'cancelled']
      for (const s of validStatuses) {
        expect(json.error).toContain(s)
      }
    })
  })

  // ── All valid status transitions ──────────────────────────────────────────
  describe('valid status transitions', () => {
    const validStatuses = ['confirmed', 'processing', 'dispatched', 'invoiced', 'completed', 'cancelled'] as const

    for (const status of validStatuses) {
      it(`accepts status: "${status}"`, async () => {
        updateOrderStatus.mockResolvedValue({})
        const res = await PATCH(makeRequest('PATCH', { id: 'some-uuid', status }, VALID_API_KEY))
        expect(res.status).toBe(200)
        expect(updateOrderStatus).toHaveBeenCalledWith('some-uuid', status)
      })
    }
  })

  // ── DB error handling ─────────────────────────────────────────────────────
  it('returns 500 when DB update fails', async () => {
    updateOrderStatus.mockResolvedValue({ error: 'row not found' })
    const res = await PATCH(makeRequest('PATCH', { id: 'uuid', status: 'completed' }, VALID_API_KEY))
    expect(res.status).toBe(500)
    const json = await res.json()
    expect(json.error).not.toContain('row not found')
  })

  // ── Success shape ─────────────────────────────────────────────────────────
  it('returns { success: true } on successful update', async () => {
    updateOrderStatus.mockResolvedValue({})
    const res  = await PATCH(makeRequest('PATCH', { id: 'uuid', status: 'dispatched' }, VALID_API_KEY))
    const json = await res.json()
    expect(json.success).toBe(true)
  })
})
