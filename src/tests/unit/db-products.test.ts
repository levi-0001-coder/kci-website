/**
 * Unit tests — lib/db/products
 *
 * Risk level: MEDIUM — if getProducts() breaks silently, the homepage
 * shows no products. Static fallback is the safety net being tested here.
 *
 * Coverage strategy:
 *  - createServerClient returns null → static PRODUCTS fallback
 *  - Supabase returns error → static fallback (not throw)
 *  - Supabase returns 0 rows → static fallback
 *  - Supabase returns data → data returned (not fallback)
 *  - getProductBySlug: null slug → null, missing slug → static fallback
 *  - getProductBySlug: Supabase null → finds in ALL_PRODUCTS
 *  - getAllProducts: error → ALL_PRODUCTS fallback
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'

// ── Module mocks ───────────────────────────────────────────────────────────
vi.mock('@/lib/supabase-server', () => ({
  createSupabaseServerClient: vi.fn(),
}))

// ── Supabase query builder factory ────────────────────────────────────────
// Builds a fluent mock that returns the provided result at .limit() or .maybeSingle()
function makeSupabaseMock(result: { data?: unknown; error?: unknown }) {
  // 'order' must return a thenable so getAllProducts() (which has no .limit()) resolves.
  // We make the chain itself a thenable, and also expose .limit()/.single()/.maybeSingle().
  const chain: Record<string, unknown> = {
    select:      () => chain,
    eq:          () => chain,
    order:       () => chain,       // for getAllProducts → resolves as thenable below
    limit:       () => Promise.resolve(result),
    single:      () => Promise.resolve(result),
    maybeSingle: () => Promise.resolve(result),
    insert:      () => chain,
    update:      () => chain,
    // Make chain itself awaitable so  resolves
    then:        (resolve: (v: unknown) => void) => Promise.resolve(result).then(resolve),
  }
  return { from: () => chain }
}

describe('lib/db/products', () => {
  let createServerClient: ReturnType<typeof vi.fn>
  let getProducts:       (...args: unknown[]) => Promise<unknown>
  let getAllProducts:     (...args: unknown[]) => Promise<unknown>
  let getProductBySlug:  (slug: string) => Promise<unknown>
  let PRODUCTS:          unknown[]
  let ALL_PRODUCTS:      unknown[]

  beforeEach(async () => {
    vi.resetModules()
    const serverMod   = await import('@/lib/supabase-server')
    const productsMod = await import('@/lib/db/products')
    const dataMod     = await import('@/lib/data')

    createServerClient = (serverMod as any).createSupabaseServerClient as ReturnType<typeof vi.fn>
    getProducts        = productsMod.getProducts
    getAllProducts      = productsMod.getAllProducts
    getProductBySlug   = productsMod.getProductBySlug
    PRODUCTS           = dataMod.PRODUCTS as unknown[]
    ALL_PRODUCTS       = dataMod.ALL_PRODUCTS as unknown[]
  })

  // ── getProducts ────────────────────────────────────────────────────────────
  describe('getProducts()', () => {
    it('returns static PRODUCTS when Supabase client is null (not configured)', async () => {
      createServerClient.mockReturnValue(null)
      const result = await getProducts()
      expect(result).toEqual(PRODUCTS)
    })

    it('returns static PRODUCTS when Supabase returns an error', async () => {
      createServerClient.mockReturnValue(
        makeSupabaseMock({ data: null, error: { message: 'connection failed', code: '500' } }),
      )
      const result = await getProducts()
      expect(result).toEqual(PRODUCTS)
    })

    it('returns static PRODUCTS when Supabase returns 0 rows', async () => {
      createServerClient.mockReturnValue(
        makeSupabaseMock({ data: [], error: null }),
      )
      const result = await getProducts()
      expect(result).toEqual(PRODUCTS)
    })

    it('returns Supabase data when query succeeds with rows', async () => {
      const mockProducts = [{ id: 'p1', name: 'Test Product', is_active: true }]
      createServerClient.mockReturnValue(
        makeSupabaseMock({ data: mockProducts, error: null }),
      )
      const result = await getProducts()
      expect(result).toEqual(mockProducts)
      // Must NOT return static fallback when DB has data
      expect(result).not.toEqual(PRODUCTS)
    })

    it('never throws — always returns an array', async () => {
      createServerClient.mockReturnValue(
        makeSupabaseMock({ data: null, error: { message: 'fatal error' } }),
      )
      await expect(getProducts()).resolves.toBeInstanceOf(Array)
    })
  })

  // ── getAllProducts ─────────────────────────────────────────────────────────
  describe('getAllProducts()', () => {
    it('returns ALL_PRODUCTS when Supabase client is null', async () => {
      createServerClient.mockReturnValue(null)
      const result = await getAllProducts()
      expect(result).toEqual(ALL_PRODUCTS)
    })

    it('returns ALL_PRODUCTS on DB error', async () => {
      createServerClient.mockReturnValue(
        makeSupabaseMock({ data: null, error: { message: 'timeout' } }),
      )
      const result = await getAllProducts()
      expect(result).toEqual(ALL_PRODUCTS)
    })

    it('returns empty array (not fallback) when DB returns empty array with no error', async () => {
      createServerClient.mockReturnValue(
        makeSupabaseMock({ data: null, error: null }),
      )
      const result = await getAllProducts()
      // data ?? [] → returns []
      expect(result).toEqual([])
    })
  })

  // ── getProductBySlug ───────────────────────────────────────────────────────
  describe('getProductBySlug()', () => {
    it('returns null for empty string slug', async () => {
      const result = await getProductBySlug('')
      expect(result).toBeNull()
    })

    it('returns null for whitespace-only slug', async () => {
      const result = await getProductBySlug('   ')
      expect(result).toBeNull()
    })

    it('returns matching static product when Supabase is null', async () => {
      createServerClient.mockReturnValue(null)
      // Use first product from static data
      const firstProduct = (ALL_PRODUCTS as Array<{ id: string }>)[0]!
      const result = await getProductBySlug(firstProduct.id)
      expect(result).toEqual(firstProduct)
    })

    it('returns null for unknown slug when Supabase is null', async () => {
      createServerClient.mockReturnValue(null)
      const result = await getProductBySlug('does-not-exist-xyz')
      expect(result).toBeNull()
    })

    it('returns Supabase data when query succeeds', async () => {
      const mockProduct = { id: 'fenbendazole', name: 'Fenbendazole', is_active: true }

      // maybeSingle mock — need a custom chain that returns at maybeSingle
      const chain = {
        select:      () => chain,
        eq:          () => chain,
        order:       () => chain,
        limit:       () => Promise.resolve({ data: mockProduct, error: null }),
        single:      () => Promise.resolve({ data: mockProduct, error: null }),
        maybeSingle: () => Promise.resolve({ data: mockProduct, error: null }),
      }
      createServerClient.mockReturnValue({ from: () => chain })

      const result = await getProductBySlug('fenbendazole')
      expect(result).toEqual(mockProduct)
    })

    it('falls back to static data on DB error for known product', async () => {
      const chain = {
        select:      () => chain,
        eq:          () => chain,
        order:       () => chain,
        limit:       () => Promise.resolve({ data: null, error: null }),
        single:      () => Promise.resolve({ data: null, error: null }),
        maybeSingle: () => Promise.resolve({ data: null, error: { message: 'DB error' } }),
      }
      createServerClient.mockReturnValue({ from: () => chain })

      const firstProduct = (ALL_PRODUCTS as Array<{ id: string }>)[0]!
      const result = await getProductBySlug(firstProduct.id)
      expect(result).toEqual(firstProduct)
    })

    it('returns null when DB returns null data and slug not in static data', async () => {
      const chain = {
        select:      () => chain,
        eq:          () => chain,
        order:       () => chain,
        limit:       () => Promise.resolve({ data: null, error: null }),
        single:      () => Promise.resolve({ data: null, error: null }),
        maybeSingle: () => Promise.resolve({ data: null, error: null }),
      }
      createServerClient.mockReturnValue({ from: () => chain })

      const result = await getProductBySlug('non-existent-product')
      expect(result).toBeNull()
    })
  })
})
