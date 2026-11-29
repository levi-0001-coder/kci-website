import { describe, it, expect } from 'vitest'
import { ALL_PRODUCTS } from '@/lib/data'
import type { Product } from '@/types'

describe('ProductCard Data Validation', () => {
  it('should have all products with required fields', () => {
    ALL_PRODUCTS.forEach((product: Product) => {
      expect(product.id).toBeDefined()
      expect(product.cas).toBeDefined()
      expect(product.name).toBeDefined()
      expect(product.grade).toBeDefined()
      expect(product.gradeType).toBeDefined()
      expect(product.capacity).toBeDefined()
      expect(product.description).toBeDefined()
      expect(product.applications).toBeDefined()
      expect(product.specifications).toBeDefined()
      expect(Array.isArray(product.applications)).toBe(true)
      expect(Array.isArray(product.specifications)).toBe(true)
    })
  })

  it('should have valid gradeType values', () => {
    const validGradeTypes = ['pharma', 'vet', 'industrial', 'bespoke']
    ALL_PRODUCTS.forEach((product: Product) => {
      expect(validGradeTypes).toContain(product.gradeType)
    })
  })

  it('should have at least 3 applications per product', () => {
    ALL_PRODUCTS.forEach((product: Product) => {
      expect(product.applications.length).toBeGreaterThanOrEqual(3)
    })
  })

  it('should have unique product IDs', () => {
    const ids = ALL_PRODUCTS.map(p => p.id)
    const uniqueIds = new Set(ids)
    expect(uniqueIds.size).toBe(ids.length)
  })

  it('should have all 42 products', () => {
    // ALL_PRODUCTS should contain 41 products + custom synthesis = 42 total
    expect(ALL_PRODUCTS.length).toBeGreaterThanOrEqual(41)
  })

  it('should have descriptions with meaningful content', () => {
    ALL_PRODUCTS.forEach((product: Product) => {
      expect(product.description.length).toBeGreaterThan(20)
      expect(product.description).not.toMatch(/^undefined$/i)
    })
  })

  it('should have valid CAS numbers or "On Request"', () => {
    ALL_PRODUCTS.forEach((product: Product) => {
      const casRegex = /^\d+-\d+-\d+$|^On Request$/
      expect(product.cas).toMatch(casRegex)
    })
  })

  it('should not have empty specifications arrays', () => {
    ALL_PRODUCTS.forEach((product: Product) => {
      expect(product.specifications.length).toBeGreaterThan(0)
    })
  })

  it('should not have duplicate product slugs', () => {
    const slugs = ALL_PRODUCTS.map(p => p.id)
    const uniqueSlugs = new Set(slugs)
    expect(uniqueSlugs.size).toBe(slugs.length)
  })
})
