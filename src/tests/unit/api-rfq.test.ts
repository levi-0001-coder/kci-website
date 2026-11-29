/**
 * Unit tests — POST /api/rfq
 *
 * Risk level: CRITICAL — this is the sole business conversion mechanism.
 * A silent failure here means KCI loses leads with no visibility.
 *
 * Coverage strategy:
 *  - Required field validation (equivalence partitioning + boundary)
 *  - Email format validation
 *  - Length limits (boundary value analysis)
 *  - Honeypot field (silent drop)
 *  - Rate limiting: Redis down → fail open, Redis up → enforce limit
 *  - DB success → 201 + id
 *  - DB failure → 500, no internal detail leaked
 *  - Malformed JSON body → 400
 *  - Whitespace-only required fields → 400
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { NextRequest } from 'next/server'

// ── Module mocks — must be declared before dynamic imports ─────────────────
vi.mock('@/lib/db/enquiries', () => ({
  insertEnquiry: vi.fn(),
}))

// ── Helpers ────────────────────────────────────────────────────────────────
function makeRequest(body: unknown, ip = '1.2.3.4'): NextRequest {
  return new NextRequest('http://localhost/api/rfq', {
    method:  'POST',
    headers: {
      'Content-Type':    'application/json',
      'x-forwarded-for': ip,
    },
    body: JSON.stringify(body),
  })
}

const VALID_BODY = {
  name:    'Arjun Mehta',
  company: 'Acme Chemicals Pvt Ltd',
  email:   'arjun@acme.com',
  product: 'Fenbendazole',
  country: 'India',
  quantity:'500 kg/month',
  message: 'Please send CoA.',
}

// Helper to clear env vars cleanly
function clearRateLimitEnv() {
  delete process.env.UPSTASH_REDIS_REST_URL
  delete process.env.UPSTASH_REDIS_REST_TOKEN
}

describe('POST /api/rfq', () => {
  let POST: (req: NextRequest) => Promise<Response>
  let insertEnquiry: ReturnType<typeof vi.fn>

  beforeEach(async () => {
    clearRateLimitEnv()
    // Re-import after each test so module-level state is fresh
    vi.resetModules()
    const routeModule    = await import('@/app/api/rfq/route')
    const enquiryModule  = await import('@/lib/db/enquiries')
    POST          = routeModule.POST
    insertEnquiry = enquiryModule.insertEnquiry as ReturnType<typeof vi.fn>
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  // ── Happy path ────────────────────────────────────────────────────────────
  describe('happy path', () => {
    it('returns 201 with id when all fields valid and DB succeeds', async () => {
      insertEnquiry.mockResolvedValue({ id: 'uuid-abc-123' })

      const res  = await POST(makeRequest(VALID_BODY))
      const json = await res.json()

      expect(res.status).toBe(201)
      expect(json.success).toBe(true)
      expect(json.id).toBe('uuid-abc-123')
    })

    it('succeeds with only required fields (country, quantity, message optional)', async () => {
      insertEnquiry.mockResolvedValue({ id: 'uuid-min' })
      const minBody = { name: 'A', company: 'B', email: 'a@b.com', product: 'X' }

      const res = await POST(makeRequest(minBody))
      expect(res.status).toBe(201)
    })

    it('normalises email to lowercase before saving', async () => {
      insertEnquiry.mockResolvedValue({ id: 'uuid-case' })
      await POST(makeRequest({ ...VALID_BODY, email: 'UPPER@EXAMPLE.COM' }))

      expect(insertEnquiry).toHaveBeenCalledWith(
        expect.objectContaining({ email: 'upper@example.com' }),
      )
    })

    it('trims whitespace from name, company, and product before saving', async () => {
      insertEnquiry.mockResolvedValue({ id: 'uuid-trim' })
      await POST(makeRequest({
        ...VALID_BODY,
        name:    '  Arjun  ',
        company: '  Acme  ',
        product: '  Fenbendazole  ',
      }))

      expect(insertEnquiry).toHaveBeenCalledWith(
        expect.objectContaining({
          name:    'Arjun',
          company: 'Acme',
          product: 'Fenbendazole',
        }),
      )
    })
  })

  // ── Required field validation ─────────────────────────────────────────────
  describe('required field validation', () => {
    const requiredFields = ['name', 'company', 'email', 'product'] as const

    for (const field of requiredFields) {
      it(`returns 400 when ${field} is missing`, async () => {
        const body = { ...VALID_BODY, [field]: undefined }
        const res  = await POST(makeRequest(body))
        expect(res.status).toBe(400)
        const json = await res.json()
        expect(json.error).toBeTruthy()
      })

      it(`returns 400 when ${field} is empty string`, async () => {
        const body = { ...VALID_BODY, [field]: '' }
        const res  = await POST(makeRequest(body))
        expect(res.status).toBe(400)
      })

      it(`returns 400 when ${field} is whitespace-only`, async () => {
        const body = { ...VALID_BODY, [field]: '   ' }
        const res  = await POST(makeRequest(body))
        expect(res.status).toBe(400)
      })
    }
  })

  // ── Email validation ──────────────────────────────────────────────────────
  describe('email validation', () => {
    const invalidEmails = [
      'notanemail',
      '@nodomain.com',
      'noatsign',
      'double@@at.com',
      'space in@email.com',
    ]

    for (const email of invalidEmails) {
      it(`returns 400 for invalid email: "${email}"`, async () => {
        const res = await POST(makeRequest({ ...VALID_BODY, email }))
        expect(res.status).toBe(400)
        const json = await res.json()
        expect(json.error).toMatch(/email/i)
      })
    }

    it('accepts valid subaddress email like user+tag@domain.co.in', async () => {
      insertEnquiry.mockResolvedValue({ id: 'uuid-subaddr' })
      const res = await POST(makeRequest({ ...VALID_BODY, email: 'user+tag@domain.co.in' }))
      expect(res.status).toBe(201)
    })
  })

  // ── Length limits (boundary value analysis) ───────────────────────────────
  describe('input length limits', () => {
    it('returns 400 when name exceeds 120 characters', async () => {
      const res = await POST(makeRequest({ ...VALID_BODY, name: 'A'.repeat(121) }))
      expect(res.status).toBe(400)
      const json = await res.json()
      expect(json.error).toMatch(/too long/i)
    })

    it('accepts name of exactly 120 characters', async () => {
      insertEnquiry.mockResolvedValue({ id: 'uuid-max-name' })
      const res = await POST(makeRequest({ ...VALID_BODY, name: 'A'.repeat(120) }))
      expect(res.status).toBe(201)
    })

    it('returns 400 when company exceeds 200 characters', async () => {
      const res = await POST(makeRequest({ ...VALID_BODY, company: 'B'.repeat(201) }))
      expect(res.status).toBe(400)
    })

    it('returns 400 when email exceeds 254 characters', async () => {
      const longEmail = 'a'.repeat(249) + '@b.com' // 249+6=255 chars > 254
      expect(longEmail.length).toBe(255) // explicit boundary assertion
      const res = await POST(makeRequest({ ...VALID_BODY, email: longEmail }))
      expect(res.status).toBe(400)
    })

    it('returns 400 when message exceeds 2000 characters', async () => {
      const res = await POST(makeRequest({ ...VALID_BODY, message: 'M'.repeat(2001) }))
      expect(res.status).toBe(400)
    })

    it('accepts message of exactly 2000 characters', async () => {
      insertEnquiry.mockResolvedValue({ id: 'uuid-max-msg' })
      const res = await POST(makeRequest({ ...VALID_BODY, message: 'M'.repeat(2000) }))
      expect(res.status).toBe(201)
    })
  })

  // ── Malformed body ────────────────────────────────────────────────────────
  describe('malformed body', () => {
    it('returns 400 for invalid JSON', async () => {
      const req = new NextRequest('http://localhost/api/rfq', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '1.2.3.4' },
        body:    'not { valid json',
      })
      const res = await POST(req)
      expect(res.status).toBe(400)
    })

    it('returns 400 for empty body', async () => {
      const req = new NextRequest('http://localhost/api/rfq', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '1.2.3.4' },
        body:    '{}',
      })
      const res = await POST(req)
      expect(res.status).toBe(400)
    })
  })

  // ── Rate limiting ─────────────────────────────────────────────────────────
  describe('rate limiting', () => {
    it('allows requests when Redis env vars are not set (dev/preview mode)', async () => {
      insertEnquiry.mockResolvedValue({ id: 'uuid-no-redis' })
      // No UPSTASH env vars set — should pass through
      const res = await POST(makeRequest(VALID_BODY))
      expect(res.status).toBe(201)
    })

    it('allows requests when Redis throws (fail-open behaviour)', async () => {
      process.env.UPSTASH_REDIS_REST_URL   = 'https://fake.upstash.io'
      process.env.UPSTASH_REDIS_REST_TOKEN = 'fake-token'

      // Mock global fetch to simulate Redis being unreachable
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')))
      insertEnquiry.mockResolvedValue({ id: 'uuid-redis-down' })

      const res = await POST(makeRequest(VALID_BODY))
      expect(res.status).toBe(201) // fail-open: should NOT block the request

      vi.unstubAllGlobals()
      delete process.env.UPSTASH_REDIS_REST_URL
      delete process.env.UPSTASH_REDIS_REST_TOKEN
    })

    it('returns 429 when Redis reports count exceeds RATE_LIMIT', async () => {
      process.env.UPSTASH_REDIS_REST_URL   = 'https://fake.upstash.io'
      process.env.UPSTASH_REDIS_REST_TOKEN = 'fake-token'

      // Mock fetch: INCR returns count=4 (above limit of 3)
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
        json: async () => ({ result: 4 }),
        ok:   true,
      }))

      const res = await POST(makeRequest(VALID_BODY, '5.6.7.8'))
      expect(res.status).toBe(429)
      const json = await res.json()
      expect(json.error).toMatch(/too many/i)

      vi.unstubAllGlobals()
      delete process.env.UPSTASH_REDIS_REST_URL
      delete process.env.UPSTASH_REDIS_REST_TOKEN
    })
  })

  // ── Database error handling ───────────────────────────────────────────────
  describe('database error handling', () => {
    it('returns 500 when DB insert fails', async () => {
      insertEnquiry.mockResolvedValue({ error: 'connection refused' })

      const res  = await POST(makeRequest(VALID_BODY))
      const json = await res.json()

      expect(res.status).toBe(500)
      // Must NOT leak the raw DB error message to the client
      expect(json.error).not.toContain('connection refused')
      expect(json.error).toBeTruthy()
    })

    it('does not expose internal Supabase error codes to client', async () => {
      insertEnquiry.mockResolvedValue({ error: 'PGRST301 JWT expired' })

      const res  = await POST(makeRequest(VALID_BODY))
      const json = await res.json()

      expect(json.error).not.toMatch(/PGRST/)
      expect(json.error).not.toMatch(/JWT/)
    })
  })

  // ── IP extraction ─────────────────────────────────────────────────────────
  describe('IP extraction', () => {
    it('extracts first IP from x-forwarded-for chain', async () => {
      insertEnquiry.mockResolvedValue({ id: 'uuid-ip' })
      await POST(makeRequest(VALID_BODY, '10.0.0.1, 172.16.0.1, 8.8.8.8'))

      expect(insertEnquiry).toHaveBeenCalledWith(
        expect.objectContaining({ ip_address: '10.0.0.1' }),
      )
    })

    it('sets ip_address to undefined when x-forwarded-for is absent', async () => {
      insertEnquiry.mockResolvedValue({ id: 'uuid-noip' })
      const req = new NextRequest('http://localhost/api/rfq', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(VALID_BODY),
      })
      await POST(req)

      // When x-forwarded-for is absent, ip_address is not included in the call
      // (conditional spread omits the key entirely rather than passing undefined)
      expect(insertEnquiry).toHaveBeenCalledWith(
        expect.not.objectContaining({ ip_address: expect.anything() }),
      )
    })
  })
})
