import { createSupabaseServerClient } from '@/lib/supabase-server'
import { PRODUCTS, ALL_PRODUCTS } from '@/lib/data'
import type { Product } from '@/types'

/**
 * Fetches the featured 6 products for the homepage grid.
 * Falls back to static data if Supabase is not configured or returns an error.
 */
export async function getProducts(): Promise<Product[]> {
  const supabase = createSupabaseServerClient()
  if (!supabase) {
    console.info('[KCI DB] Supabase not configured — using static fallback for getProducts()')
    return PRODUCTS
  }

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .limit(6)

  if (error) {
    console.error('[KCI DB] getProducts() failed:', error.message, error.code)
    return PRODUCTS
  }

  if (!data || data.length === 0) {
    console.warn('[KCI DB] getProducts() returned 0 rows — using static fallback')
    return PRODUCTS
  }

  return data as Product[]
}

/**
 * Fetches all active products.
 * Falls back to static ALL_PRODUCTS if Supabase unavailable.
 */
export async function getAllProducts(): Promise<Product[]> {
  const supabase = createSupabaseServerClient()
  if (!supabase) return ALL_PRODUCTS

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  if (error) {
    console.error('[KCI DB] getAllProducts() failed:', error.message)
    return ALL_PRODUCTS
  }

  return (data ?? []) as Product[]
}

/**
 * Fetches a single product by slug/id for the [slug] product page.
 * Returns null if not found.
 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!slug?.trim()) return null

  const supabase = createSupabaseServerClient()
  if (!supabase) {
    return ALL_PRODUCTS.find((p) => p.id === slug) ?? null
  }

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', slug)
    .eq('is_active', true)
    .maybeSingle()

  if (error) {
    console.error(`[KCI DB] getProductBySlug('${slug}') failed:`, error.message)
    return ALL_PRODUCTS.find((p) => p.id === slug) ?? null
  }

  return (data as Product | null) ?? ALL_PRODUCTS.find((p) => p.id === slug) ?? null
}
