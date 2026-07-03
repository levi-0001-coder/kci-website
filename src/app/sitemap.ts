import type { MetadataRoute } from 'next'
import { PRODUCTS } from '@/lib/data'

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://www.kingchemicalindustries.com'

export default function sitemap(): MetadataRoute.Sitemap {
  const productPages = PRODUCTS.map((p) => ({
    url:              `${BASE_URL}/products/${p.id}`,
    lastModified:     new Date(),
    changeFrequency:  'monthly' as const,
    priority:         0.8,
  }))

  return [
    {
      url:             BASE_URL,
      lastModified:    new Date(),
      changeFrequency: 'monthly',
      priority:        1,
    },
    ...productPages,
    {
      url:             `${BASE_URL}/privacy`,
      lastModified:    new Date(),
      changeFrequency: 'yearly',
      priority:        0.3,
    },
    {
      url:             `${BASE_URL}/terms`,
      lastModified:    new Date(),
      changeFrequency: 'yearly',
      priority:        0.3,
    },
  ]
}
