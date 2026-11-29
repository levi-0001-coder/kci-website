/**
 * E2E tests — RFQ Form
 *
 * Risk: CRITICAL. If the form breaks silently, KCI receives zero enquiries.
 *
 * Scope:
 *  - Full happy-path submission → success state rendered
 *  - Client-side validation: empty submit, invalid email, whitespace-only
 *  - Server-side: form submits to /api/rfq and handles 500 gracefully
 *  - Accessibility: keyboard navigation, focus management on error
 *  - No JS console errors during submission
 *
 * Notes:
 *  - Tests run with RESEND_API_KEY="" (no real emails sent)
 *  - Tests run with SUPABASE env vars empty (static fallback, dev UUID returned)
 *  - All locators use user-visible semantics (roles, labels, text) per SKILL
 */

import { test, expect, Page } from '@playwright/test'

// ── Helpers ────────────────────────────────────────────────────────────────
async function scrollToForm(page: Page) {
  await page.locator('#contact').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400) // let scroll animation settle
}

async function fillValidForm(page: Page) {
  await page.getByLabel('Full Name').fill('Dr. Arjun Mehta')
  await page.getByLabel('Company').fill('Acme Chemicals Pvt Ltd')
  await page.getByLabel('Email').fill('arjun@acme-test.com')
  await page.getByLabel('Country').fill('India')
  await page.getByLabel('Product').selectOption({ index: 1 }) // first real product
  await page.getByLabel('Quantity / Volume').fill('500 kg/month')
  await page.getByLabel('Message').fill('Please share CoA and lead time.')
}

// ── Test suite ─────────────────────────────────────────────────────────────
test.describe('RFQ Form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await scrollToForm(page)
  })

  // ── Rendering ─────────────────────────────────────────────────────────────
  test('form is visible and contains all required fields', async ({ page }) => {
    await expect(page.getByLabel('Full Name')).toBeVisible()
    await expect(page.getByLabel('Company')).toBeVisible()
    await expect(page.getByLabel('Email')).toBeVisible()
    await expect(page.getByLabel('Product')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Send Enquiry' })).toBeVisible()
  })

  test('submit button is enabled on page load', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Send Enquiry' })).toBeEnabled()
  })

  // ── Happy path ────────────────────────────────────────────────────────────
  test('successful submission shows confirmation state and hides form', async ({ page }) => {
    // Intercept the API call — return success without hitting real Supabase
    await page.route('/api/rfq', async (route) => {
      await route.fulfill({
        status:      201,
        contentType: 'application/json',
        body:        JSON.stringify({ success: true, id: 'e2e-test-uuid' }),
      })
    })

    await fillValidForm(page)
    await page.getByRole('button', { name: 'Send Enquiry' }).click()

    // Success state should appear
    await expect(page.getByRole('status')).toBeVisible({ timeout: 5000 })
    await expect(page.getByText('Enquiry Received')).toBeVisible()

    // Form fields should no longer be visible (replaced by success card)
    await expect(page.getByLabel('Full Name')).not.toBeVisible()
  })

  test('success state contains a "Submit another enquiry" option', async ({ page }) => {
    await page.route('/api/rfq', (route) =>
      route.fulfill({ status: 201, body: JSON.stringify({ success: true, id: 'uuid' }) }),
    )
    await fillValidForm(page)
    await page.getByRole('button', { name: 'Send Enquiry' }).click()
    await page.getByText('Enquiry Received').waitFor()

    await expect(page.getByRole('button', { name: /another/i })).toBeVisible()
  })

  test('clicking "Submit another enquiry" restores the form', async ({ page }) => {
    await page.route('/api/rfq', (route) =>
      route.fulfill({ status: 201, body: JSON.stringify({ success: true, id: 'uuid' }) }),
    )
    await fillValidForm(page)
    await page.getByRole('button', { name: 'Send Enquiry' }).click()
    await page.getByText('Enquiry Received').waitFor()

    await page.getByRole('button', { name: /another/i }).click()
    await expect(page.getByLabel('Full Name')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Send Enquiry' })).toBeVisible()
  })

  test('button shows loading state while request is in flight', async ({ page }) => {
    // Use a delayed route to observe loading state
    await page.route('/api/rfq', async (route) => {
      await new Promise((r) => setTimeout(r, 800))
      await route.fulfill({ status: 201, body: JSON.stringify({ success: true, id: 'uuid' }) })
    })

    await fillValidForm(page)
    await page.getByRole('button', { name: 'Send Enquiry' }).click()

    // Button should be disabled and show loading text during flight
    const btn = page.getByRole('button', { name: /sending/i })
    await expect(btn).toBeVisible()
    await expect(btn).toBeDisabled()
  })

  test('no console errors during successful submission', async ({ page }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })

    await page.route('/api/rfq', (route) =>
      route.fulfill({ status: 201, body: JSON.stringify({ success: true, id: 'uuid' }) }),
    )
    await fillValidForm(page)
    await page.getByRole('button', { name: 'Send Enquiry' }).click()
    await page.getByText('Enquiry Received').waitFor()

    // Filter out known third-party noise
    const realErrors = consoleErrors.filter(
      (e) => !e.includes('Failed to load resource') && !e.includes('favicon'),
    )
    expect(realErrors).toHaveLength(0)
  })

  // ── Client-side validation ────────────────────────────────────────────────
  test('submitting empty form shows validation errors', async ({ page }) => {
    await page.getByRole('button', { name: 'Send Enquiry' }).click()

    // At least the first required field should show an error
    await expect(page.getByText(/required/i).first()).toBeVisible()
  })

  test('empty submit focuses the first invalid field', async ({ page }) => {
    await page.getByRole('button', { name: 'Send Enquiry' }).click()

    // First required field (Full Name) should receive focus
    const nameInput = page.getByLabel('Full Name')
    await expect(nameInput).toBeFocused()
  })

  test('invalid email shows email-specific error', async ({ page }) => {
    await page.getByLabel('Full Name').fill('Test User')
    await page.getByLabel('Company').fill('Test Co')
    await page.getByLabel('Email').fill('not-an-email')
    await page.getByLabel('Product').selectOption({ index: 1 })

    await page.getByRole('button', { name: 'Send Enquiry' }).click()

    await expect(page.getByText(/valid email/i)).toBeVisible()
  })

  test('whitespace-only name shows required error', async ({ page }) => {
    await page.getByLabel('Full Name').fill('   ')
    await page.getByLabel('Company').fill('Test Co')
    await page.getByLabel('Email').fill('test@test.com')
    await page.getByLabel('Product').selectOption({ index: 1 })

    await page.getByRole('button', { name: 'Send Enquiry' }).click()
    await expect(page.getByText(/required/i).first()).toBeVisible()
  })

  test('error messages have correct aria-invalid on fields', async ({ page }) => {
    await page.getByRole('button', { name: 'Send Enquiry' }).click()

    const nameInput = page.getByLabel('Full Name')
    await expect(nameInput).toHaveAttribute('aria-invalid', 'true')
  })

  // ── Server error handling ─────────────────────────────────────────────────
  test('500 response shows error message without crashing', async ({ page }) => {
    await page.route('/api/rfq', (route) =>
      route.fulfill({
        status:      500,
        contentType: 'application/json',
        body:        JSON.stringify({ error: 'Failed to save enquiry. Please email us directly.' }),
      }),
    )

    await fillValidForm(page)
    await page.getByRole('button', { name: 'Send Enquiry' }).click()

    await expect(page.getByRole('alert')).toBeVisible({ timeout: 5000 })
    // Form should remain visible — user can retry
    await expect(page.getByLabel('Full Name')).toBeVisible()
  })

  test('429 rate-limit response shows an error alert', async ({ page }) => {
    await page.route('/api/rfq', (route) =>
      route.fulfill({
        status:      429,
        contentType: 'application/json',
        body:        JSON.stringify({ error: 'Too many requests. Please try again later.' }),
      }),
    )

    await fillValidForm(page)
    await page.getByRole('button', { name: 'Send Enquiry' }).click()

    await expect(page.getByRole('alert')).toBeVisible({ timeout: 5000 })
  })

  // ── Accessibility ─────────────────────────────────────────────────────────
  test('form is keyboard-navigable in correct tab order', async ({ page }) => {
    // Tab through the form fields in order
    await page.getByLabel('Full Name').focus()
    await page.keyboard.press('Tab')
    await expect(page.getByLabel('Company')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.getByLabel('Email')).toBeFocused()
  })

  test('error messages are associated with their fields via aria-describedby', async ({ page }) => {
    await page.getByRole('button', { name: 'Send Enquiry' }).click()

    const nameInput = page.getByLabel('Full Name')
    const describedBy = await nameInput.getAttribute('aria-describedby')
    expect(describedBy).toBeTruthy()

    // The describedby target should exist and contain error text
    if (describedBy) {
      const errorEl = page.locator(`#${describedBy}`)
      await expect(errorEl).toBeVisible()
      await expect(errorEl).toContainText(/required/i)
    }
  })
})

// ── Mobile viewport tests ─────────────────────────────────────────────────
test.describe('RFQ Form — Mobile (390px)', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('form is visible and usable on mobile', async ({ page }) => {
    await page.goto('/')
    await page.locator('#contact').scrollIntoViewIfNeeded()

    await expect(page.getByLabel('Full Name')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Send Enquiry' })).toBeVisible()

    // Submit button should be at least 44px tall (WCAG 2.5.5)
    const btnBox = await page.getByRole('button', { name: 'Send Enquiry' }).boundingBox()
    expect(btnBox?.height).toBeGreaterThanOrEqual(44)
  })
})
