import { createSupabaseServerClient }       from '@/lib/supabase-server'
import { PRODUCTS, ALL_PRODUCTS }           from '@/lib/data'
import type { Product, ProductSpec }        from '@/types'

// ── Row → domain type ────────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToProduct(row: any): Product {
  return {
    id:             row.id            as string,
    cas:            row.cas           as string,
    name:           row.name          as string,
    grade:          row.grade         as string,
    gradeType:      row.grade_type    as Product['gradeType'],
    capacity:       row.capacity      as string,
    description:    row.description   as string,
    applications:   (row.applications   ?? []) as string[],
    specifications: (row.specifications ?? []) as ProductSpec[],
  }
}

// ── getProducts — homepage featured grid (6 products) ───────────────────────
export async function getProducts(): Promise<Product[]> {
  const supabase = createSupabaseServerClient()
  if (!supabase) return PRODUCTS          // static fallback: original 6

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .lte('sort_order', 6)              // featured = first 6 by sort_order
      .order('sort_order', { ascending: true })

    if (error || !data?.length) return PRODUCTS
    return data.map(rowToProduct)
  } catch {
    return PRODUCTS
  }
}

// ── getAllProducts — all 42 (page generation + accordion) ────────────────────
export async function getAllProducts(): Promise<Product[]> {
  const supabase = createSupabaseServerClient()
  if (!supabase) return ALL_PRODUCTS     // static fallback: all 42

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })

    if (error || !data?.length) return ALL_PRODUCTS
    return data.map(rowToProduct)
  } catch {
    return ALL_PRODUCTS
  }
}

// ── getProductBySlug — single product page ────────────────────────────────────
export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const supabase = createSupabaseServerClient()
  if (!supabase) return ALL_PRODUCTS.find((p) => p.id === slug)

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', slug)
      .eq('is_active', true)
      .maybeSingle()

    if (error || !data) return ALL_PRODUCTS.find((p) => p.id === slug)
    return rowToProduct(data)
  } catch {
    return ALL_PRODUCTS.find((p) => p.id === slug)
  }
}
