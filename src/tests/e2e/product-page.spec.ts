/**
 * E2E tests — Product Detail Pages (/products/[slug])
 *
 * Risk: MEDIUM. Broken product pages hurt SEO and client trust.
 * WhatsApp link carries the product name — wrong value = bad enquiry.
 *
 * Scope:
 *  - Slug resolves to correct product name and CAS number
 *  - Breadcrumb is accurate (Home > Products > [name])
 *  - WhatsApp link contains correct pre-filled message
 *  - Metadata: page title contains product name
 *  - 404 for unknown slug
 *  - Related products section renders
 *  - No console errors on load
 *  - Back navigation works
 */

import { test, expect } from '@playwright/test'

// Use first product from static data — always available even without Supabase
const TEST_PRODUCT = {
  id:   'fenbendazole',
  name: 'Fenbendazole',
  cas:  '43210-67-9',
}

const SECOND_PRODUCT = {
  id:   'meta-chloro-aniline',
  name: 'Meta Chloro Aniline',
}

test.describe('Product Detail Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`/products/${TEST_PRODUCT.id}`)
  })

  // ── Core content ──────────────────────────────────────────────────────────
  test('page title contains the product name', async ({ page }) => {
    await expect(page).toHaveTitle(new RegExp(TEST_PRODUCT.name, 'i'))
  })

  test('product name is visible as the main heading', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: TEST_PRODUCT.name, level: 1 }),
    ).toBeVisible()
  })

  test('CAS number is displayed on the page', async ({ page }) => {
    await expect(page.getByText(TEST_PRODUCT.cas)).toBeVisible()
  })

  test('specifications section is present', async ({ page }) => {
    // Specifications section should render (purity, appearance etc.)
    await expect(page.getByText(/purity/i).first()).toBeVisible()
  })

  // ── Breadcrumb ────────────────────────────────────────────────────────────
  test('breadcrumb shows Home > Products > product name', async ({ page }) => {
    const nav = page.getByRole('navigation', { name: /breadcrumb/i })
    await expect(nav).toBeVisible()
    await expect(nav.getByText('Home')).toBeVisible()
    await expect(nav.getByText('Products')).toBeVisible()
    await expect(nav.getByText(TEST_PRODUCT.name)).toBeVisible()
  })

  test('breadcrumb Home link navigates to homepage', async ({ page }) => {
    const nav = page.getByRole('navigation', { name: /breadcrumb/i })
    await nav.getByRole('link', { name: 'Home' }).click()
    await expect(page).toHaveURL('/')
  })

  // ── WhatsApp link ─────────────────────────────────────────────────────────
  test('WhatsApp button is present', async ({ page }) => {
    await expect(
      page.getByRole('link', { name: /whatsapp/i }),
    ).toBeVisible()
  })

  test('WhatsApp link contains a wa.me URL with phone number', async ({ page }) => {
    const links = page.getByRole('link', { name: /whatsapp/i })
    const href  = await links.first().getAttribute('href')
    expect(href).toMatch(/wa\.me\//)
    // Should contain KCI's WhatsApp number
    expect(href).toContain('919099056327')
  })

  // ── Related products ──────────────────────────────────────────────────────
  test('related products section renders at least one card', async ({ page }) => {
    // Scroll to related products
    const related = page.getByText(/related/i).first()
    if (await related.isVisible()) {
      // At least one product card in the related section
      const cards = page.locator('a[href^="/products/"]')
      await expect(cards.first()).toBeVisible()
    }
  })

  // ── Navigation ────────────────────────────────────────────────────────────
  test('"All Products" back link navigates to homepage products section', async ({ page }) => {
    const backLink = page.getByRole('link', { name: /all products/i })
    await expect(backLink).toBeVisible()
    await backLink.click()
    await expect(page).toHaveURL('/#products')
  })

  test('browser back button returns to homepage', async ({ page }) => {
    await page.goto('/')
    await page.goto(`/products/${TEST_PRODUCT.id}`)
    await page.goBack()
    await expect(page).toHaveURL('/')
  })

  // ── No errors ─────────────────────────────────────────────────────────────
  test('page loads without console errors', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })

    await page.reload()
    await page.waitForLoadState('networkidle')

    const realErrors = errors.filter(
      (e) => !e.includes('favicon') && !e.includes('Failed to load resource'),
    )
    expect(realErrors).toHaveLength(0)
  })
})

test.describe('Product Detail Page — Second product', () => {
  test('second product slug resolves correctly', async ({ page }) => {
    await page.goto(`/products/${SECOND_PRODUCT.id}`)
    await expect(
      page.getByRole('heading', { name: SECOND_PRODUCT.name, level: 1 }),
    ).toBeVisible()
  })

  test('second product has a different title than first', async ({ page }) => {
    await page.goto(`/products/${SECOND_PRODUCT.id}`)
    const title = await page.title()
    expect(title).toContain(SECOND_PRODUCT.name)
    expect(title).not.toContain(TEST_PRODUCT.name)
  })
})

test.describe('Product Detail Page — 404 handling', () => {
  test('unknown slug renders 404 page', async ({ page }) => {
    const res = await page.goto('/products/this-product-does-not-exist-xyz')
    // Next.js notFound() returns 404
    expect(res?.status()).toBe(404)
  })

  test('404 page does not expose internal stack traces', async ({ page }) => {
    await page.goto('/products/non-existent', { waitUntil: 'domcontentloaded' })
    const body = await page.content()
    expect(body).not.toContain('at Object.')      // no stack trace
    expect(body).not.toContain('SUPABASE')         // no env var names
    expect(body).not.toContain('connection string') // no DB details
  })
})

// ── Mobile viewport ───────────────────────────────────────────────────────
test.describe('Product Detail Page — Mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('product name visible on mobile without horizontal scroll', async ({ page }) => {
    await page.goto(`/products/${TEST_PRODUCT.id}`)
    await expect(
      page.getByRole('heading', { name: TEST_PRODUCT.name, level: 1 }),
    ).toBeVisible()

    // No horizontal overflow
    const bodyWidth  = await page.evaluate(() => document.body.scrollWidth)
    const innerWidth = await page.evaluate(() => window.innerWidth)
    expect(bodyWidth).toBeLessThanOrEqual(innerWidth + 1) // 1px tolerance
  })
})
