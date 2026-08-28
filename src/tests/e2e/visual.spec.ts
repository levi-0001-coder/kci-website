/**
 * Visual regression tests — Playwright screenshots
 *
 * Captures baseline screenshots of the three highest-value sections
 * at mobile (390px) and desktop (1440px).
 *
 * HOW TO USE:
 *  1. First run: `npx playwright test visual --update-snapshots`
 *     This creates the baseline images in src/tests/e2e/__screenshots__/
 *  2. Subsequent runs: `npx playwright test visual`
 *     Diffs against baseline. Fails if visual change detected.
 *  3. After intentional design changes: re-run with --update-snapshots
 *
 * IMPORTANT: Commit the baseline screenshots to git.
 *  They are the source of truth for what the site should look like.
 *
 * WHY THESE SECTIONS:
 *  - Hero: most animation-heavy; background-attachment fix and Three.js changes
 *    could break it silently on different viewport sizes
 *  - Product grid: card layout is CSS Grid — columns could collapse unexpectedly
 *  - Contact: form layout changes (grid → single col on mobile) are risky
 */

import { test, expect } from '@playwright/test'

// Threshold: allow 0.2% pixel difference to tolerate sub-pixel anti-aliasing
const SNAPSHOT_OPTIONS = {
  maxDiffPixelRatio: 0.002,
  animations:        'disabled' as const,
}

// Wait for fonts + layout to stabilise before screenshotting
async function waitForStable(page: import('@playwright/test').Page) {
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(500) // let GSAP intro complete
}

test.describe('Visual regression — Desktop (1440px)', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('hero section matches baseline', async ({ page }) => {
    await page.goto('/')
    await waitForStable(page)

    // Clip to hero section only — avoid full-page scroll position issues
    const hero = page.locator('#hero')
    await hero.scrollIntoViewIfNeeded()

    await expect(hero).toHaveScreenshot('hero-desktop.png', SNAPSHOT_OPTIONS)
  })

  test('product grid matches baseline', async ({ page }) => {
    await page.goto('/')
    await waitForStable(page)

    const products = page.locator('#products')
    await products.scrollIntoViewIfNeeded()
    await page.waitForTimeout(300) // scroll animations settle

    await expect(products).toHaveScreenshot('products-desktop.png', SNAPSHOT_OPTIONS)
  })

  test('contact section matches baseline', async ({ page }) => {
    await page.goto('/')
    await waitForStable(page)

    const contact = page.locator('#contact')
    await contact.scrollIntoViewIfNeeded()
    await page.waitForTimeout(300)

    await expect(contact).toHaveScreenshot('contact-desktop.png', SNAPSHOT_OPTIONS)
  })
})

test.describe('Visual regression — Mobile (390px)', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('hero section matches baseline on mobile', async ({ page }) => {
    await page.goto('/')
    await waitForStable(page)

    const hero = page.locator('#hero')
    await hero.scrollIntoViewIfNeeded()

    await expect(hero).toHaveScreenshot('hero-mobile.png', SNAPSHOT_OPTIONS)
  })

  test('product grid matches baseline on mobile', async ({ page }) => {
    await page.goto('/')
    await waitForStable(page)

    const products = page.locator('#products')
    await products.scrollIntoViewIfNeeded()
    await page.waitForTimeout(300)

    await expect(products).toHaveScreenshot('products-mobile.png', SNAPSHOT_OPTIONS)
  })

  test('contact section matches baseline on mobile', async ({ page }) => {
    await page.goto('/')
    await waitForStable(page)

    const contact = page.locator('#contact')
    await contact.scrollIntoViewIfNeeded()
    await page.waitForTimeout(300)

    await expect(contact).toHaveScreenshot('contact-mobile.png', SNAPSHOT_OPTIONS)
  })
})
