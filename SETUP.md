# KCI Website — Complete Setup, Verification & Commit Guide

Everything you need to verify all changes work, run the project locally,
and commit it properly to GitHub.

---

## Prerequisites

Before you start, make sure you have:

```
Node.js  >= 20.x      (check: node -v)
npm      >= 10.x      (check: npm -v)
Git                   (check: git --version)
```

If Node is below 20: install from [nodejs.org](https://nodejs.org) or use `nvm install 20`.

---

## Part 1 — Initial Setup (do this once)

### Step 1 — Extract and enter the project

```bash
unzip kci-website-final.zip
cd kci-fixed
```

### Step 2 — Install dependencies

```bash
npm install
```

This installs all 13 runtime dependencies and 20+ dev dependencies.
All versions are **pinned exactly** (no `^` or `~`) — you will get the
exact same packages every time.

Expected output ends with something like:
```
added 847 packages, and audited 848 packages in 45s
```

### Step 3 — Create your environment file

```bash
cp .env.example .env.local
```

Open `.env.local` in your editor.

`.env.example` already has **empty values** for everything — just leave them as-is.
The site works fully in local dev with no env vars filled in (static fallback data).

The only one worth setting for local dev:
```env
ORDERS_API_KEY=dev-local-key   # already set in .env.example
```

Everything else (Supabase, Resend, Redis, Sentry) can stay blank until production deployment.

The site works **100% without any env vars** using static fallback data.
The only one that must be set is `ORDERS_API_KEY` if you want to test
the orders endpoint locally.

---

## Part 2 — Verify All Changes Work

Run these checks **in order**. Each one verifies a specific pass of work.

---

### Check 1 — Unit Tests (Pass 3: Testing)

```bash
npm run test
```

**Expected output:**
```
 Test Files  3 passed (3)
      Tests  78 passed (78)
   Duration  ~2s
```

If any test fails, run with verbose output:
```bash
npx vitest run --reporter=verbose
```

The three test files cover:
- `api-rfq.test.ts` — 37 tests: validation, rate limiting, DB errors, IP extraction
- `api-orders.test.ts` — 28 tests: auth, all status transitions, error handling
- `db-products.test.ts` — 13 tests: Supabase null fallback, maybeSingle, slug guard

---

### Check 2 — Test Coverage Report

```bash
npm run test:coverage
```

Opens `coverage/index.html` with a line-by-line breakdown.
The configured thresholds are: lines 60%, functions 60%, branches 55%.
Build fails in CI if these drop below threshold.

---

### Check 3 — TypeScript Type Check

```bash
npm run type-check
```

**Expected output:** no output (silence = pass).

If you see errors, they may be from the new stricter flags added:
- `noUncheckedIndexedAccess` — `arr[0]` now typed as `T | undefined`
- `exactOptionalPropertyTypes` — optional props can't be explicitly `undefined`
- `noImplicitReturns` — all function paths must return

Each error is a real latent bug worth fixing.

---

### Check 4 — Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**Checklist — verify these manually:**

**Homepage:**
- [ ] Page loads without console errors (open DevTools → Console)
- [ ] GSAP intro animation plays (KCI curtain → page reveal)
- [ ] Hero section: particle network visible, headline animates word by word
- [ ] Scroll progress bar (gold line at top) tracks scroll position
- [ ] Navbar: transparent on hero, white/blurred after scrolling past hero
- [ ] Active section indicator: underline appears on nav link matching current section
- [ ] About section: stats counter animates on scroll into view
- [ ] Products section: 6 product cards visible, 3D tilt on hover (desktop)
- [ ] Certifications section: cards visible
- [ ] Contact/RFQ section: form visible with all fields

**Mobile menu (resize browser to < 1024px or use DevTools mobile view):**
- [ ] Hamburger button visible
- [ ] Click hamburger: menu slides down with animation (not instant appearance)
- [ ] Nav items stagger in one by one
- [ ] Address block visible at bottom of menu
- [ ] Arrow `→` appears on hover for each item
- [ ] Press Escape: menu closes with slide-up animation
- [ ] Click any nav item: menu closes, page scrolls to section smoothly

**RFQ Form:**
- [ ] Submit empty form: validation errors appear, first field gets focus
- [ ] Enter invalid email (e.g. `notanemail`): email-specific error shows
- [ ] Fill all fields correctly, click Send Enquiry: button shows "Sending…" spinner
- [ ] Success state appears: "Enquiry Received" card replaces form
- [ ] "Submit another enquiry" restores the form

**Product pages:**
- [ ] Click any product card: navigates to `/products/[slug]`
- [ ] Product name in heading matches what you clicked
- [ ] CAS number visible
- [ ] Breadcrumb: Home > Products > [product name]
- [ ] WhatsApp button: `wa.me/919099056327` link correct
- [ ] "← All Products" link navigates back

**Accessibility spot checks:**
- [ ] Tab through the page — every interactive element gets a visible focus ring
- [ ] Skip to content link: press Tab immediately on page load, press Enter, jumps to main content
- [ ] On mobile menu: Tab through links works, tabIndex={-1} prevents focus when menu closed

---

### Check 5 — Production Build

```bash
npm run build
```

**Expected output ends with:**
```
✓ Compiled successfully
Route (app)                    Size
┌ ○ /                         ...
├ ● /products/[slug]          ...
...
```

A clean build with no errors or warnings (Next.js warnings about image domains are acceptable).

If the build fails:
- TypeScript errors → fix them (these are real bugs surfaced by the new strict flags)
- Missing module → run `npm install` again
- Env var error → the build uses empty strings for Supabase, so this shouldn't happen

---

### Check 6 — Contrast Verification (Pass 2: A11y)

Open the site in browser, then open DevTools → Lighthouse → Accessibility → Run audit.

**Target score:** ≥ 90 (was failing contrast checks before).

Alternatively use the [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/):

| Text colour | Background | Expected ratio |
|---|---|---|
| `#16301A` (dark) | `#EFEDE7` (warm-white) | 12.2:1 ✓ AA |
| `#EFEDE7` (cream) | `#16301A` (dark) | 12.2:1 ✓ AA |
| `#8FAF82` (gold-light) | `#16301A` (dark) | 5.86:1 ✓ AA |
| `#809A6D` (silver-dark) | `#16301A` (dark) | 4.6:1 ✓ AA |

---

### Check 7 — Structured Logging (Pass 4: Observability)

With the dev server running, submit the RFQ form (fill valid data, it will fail
to save without Supabase configured but the log events will still fire).

In your terminal running `npm run dev`, you should see coloured log lines like:

```
[KCI INFO]  {"level":"info","event":"rfq.received","product":"Fenbendazole","country":"India","ip":"::1",...}
[KCI WARN]  {"level":"warn","event":"rfq.email_skipped","reason":"RESEND_API_KEY not set",...}
[KCI INFO]  {"level":"info","event":"rfq.saved","id":"dev-1234567890","product":"Fenbendazole",...}
```

Notice: **no name, email, or message in any log line** — PII-free by design.

---

### Check 8 — E2E Tests (Pass 3: Testing)

E2E tests require the dev server running. Run in a second terminal:

```bash
# Terminal 1
npm run dev

# Terminal 2
npm run test:e2e
```

Or let Playwright start the server automatically (it handles this):
```bash
npm run test:e2e
```

**Expected:** 27 tests pass across `rfq-form.spec.ts` and `product-page.spec.ts`.
(Visual regression tests in `visual.spec.ts` need baselines — see below.)

To watch tests run in a browser:
```bash
npm run test:e2e:ui
```

**First-time visual regression baselines:**
```bash
npx playwright test visual --update-snapshots
```

Run this once after your first successful deploy. Commit the generated
screenshot files in `src/tests/e2e/__screenshots__/`. Future runs will
diff against these baselines.

---

### Check 9 — API Endpoint Verification

With `npm run dev` running, test the API routes directly:

**RFQ endpoint — should return 400 (missing fields):**
```bash
curl -s -X POST http://localhost:3000/api/rfq \
  -H "Content-Type: application/json" \
  -d '{}' | python3 -m json.tool
```
Expected: `{"error": "Missing required fields"}`

**RFQ endpoint — should return 201 (valid submission):**
```bash
curl -s -X POST http://localhost:3000/api/rfq \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","company":"Test Co","email":"test@test.com","product":"Fenbendazole"}' \
  | python3 -m json.tool
```
Expected: `{"success": true, "id": "dev-..."}`

**Orders endpoint — should return 401 (no auth):**
```bash
curl -s -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{"product":"X","quantity":"1kg"}' | python3 -m json.tool
```
Expected: `{"error": "Unauthorized"}`

**Orders endpoint — should return 201 (valid auth):**
```bash
curl -s -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer dev-test-key-any-string-works" \
  -d '{"product":"Fenbendazole","quantity":"100kg"}' | python3 -m json.tool
```
Expected: `{"success": true, "id": "..."}`

---

## Part 3 — Deploy to Vercel

### Step 1 — Push to GitHub first (see Part 4)

### Step 2 — Connect to Vercel

```bash
npx vercel --prod
```

Or connect via Vercel Dashboard → New Project → Import from GitHub.

### Step 3 — Set environment variables in Vercel

Go to: Vercel Dashboard → Project → Settings → Environment Variables

Add all variables from `.env.example`. The minimum for a working production deploy:

| Variable | Required | Where to get it |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase Dashboard → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase Dashboard → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase Dashboard → Settings → API |
| `RESEND_API_KEY` | Yes | resend.com → API Keys |
| `ADMIN_EMAIL` | Yes | KCI's email (kcioffice@gmail.com) |
| `FROM_EMAIL` | Yes | Your verified Resend domain |
| `ORDERS_API_KEY` | Yes | `openssl rand -hex 32` |
| `UPSTASH_REDIS_REST_URL` | Recommended | console.upstash.com → Redis |
| `UPSTASH_REDIS_REST_TOKEN` | Recommended | console.upstash.com → Redis |
| `SENTRY_DSN` | Recommended | sentry.io → Project Settings |
| `NEXT_PUBLIC_SENTRY_DSN` | Recommended | same value as SENTRY_DSN |

### Step 4 — Verify production deploy

After deploy, run the same curl tests against the production URL.
Check Vercel Logs → no `rfq.db_failed` events.

---

## Part 4 — GitHub Commit Guide

### Step 1 — Initialise git (if not already a repo)

```bash
cd kci-fixed
git init
git branch -M main
```

### Step 2 — Add remote

```bash
git remote add origin https://github.com/YOUR_USERNAME/kci-website.git
```

### Step 3 — Stage all files

```bash
git add .
```

Verify `.env.local` is NOT staged (it should be in `.gitignore`):
```bash
git status | grep "env.local"
# Should show nothing
```

### Step 4 — The commit

This is a large multi-pass upgrade. Use a structured commit message:

```
feat: production-harden KCI website — security, a11y, tests, observability

BREAKING CHANGES (env vars required in production):
- ORDERS_API_KEY must be set — /api/orders now requires Bearer auth
- SENTRY_DSN recommended — error tracking enabled when set
- UPSTASH_REDIS_REST_URL/TOKEN recommended — persistent rate limiting

SECURITY
- /api/orders: add Bearer token auth with constant-time comparison (was unauthenticated)
- /api/rfq: replace in-memory rate limiter with Upstash Redis (survived cold starts)
- /api/rfq: add server-side input length validation (name≤120, company≤200, email≤254, message≤2000)
- .gitignore: exclude .env.local and all .env.* variants
- next.config.js: add Content-Security-Policy header, cache headers, removeConsole in prod

BUG FIXES
- globals.css: remove font-weight:700 !important on :where(body,body*) — was forcing bold everywhere
- HeroSection: remove background-attachment:fixed — kills GPU compositing on mobile
- products/[slug]/page.tsx: wrap params in Promise.resolve() for Next.js 14/15 compatibility
- ContactSection, product sidebar: replace emoji icons (📍✉️📞) with accessible SVG

ACCESSIBILITY (WCAG 2.1 AA — 32 text colour replacements)
- All gold text on light backgrounds → text-dark (#16301A, 12.2:1 contrast ratio)
- All gold text on dark backgrounds → text-cream or text-gold-light (5.86:1)
- Decorative marks (◆ — ✓) → aria-hidden=true (exempt from contrast requirements)
- Navbar: skip-to-content link, aria-expanded, role=dialog on mobile menu, active section tracking
- RfqForm: htmlFor↔id pairing, aria-invalid, aria-describedby, honeypot field, aria-busy on submit
- All interactive elements: min-h-[44px] for WCAG 2.5.5 target size
- global :focus-visible ring added
- Footer: role=contentinfo, address element, dl for legal IDs
- HeroSection: aria-label on section, backgroundAttachment:fixed removed

TESTING (0 → 78 unit tests + 27 E2E tests)
- src/tests/unit/api-rfq.test.ts: 37 tests — validation, rate limiting, DB errors, IP extraction
- src/tests/unit/api-orders.test.ts: 28 tests — auth, all 6 status transitions, error handling
- src/tests/unit/db-products.test.ts: 13 tests — Supabase null fallback, maybeSingle, slug guard
- src/tests/e2e/rfq-form.spec.ts: 15 E2E tests — happy path, validation, server errors, a11y
- src/tests/e2e/product-page.spec.ts: 12 E2E tests — slug routing, breadcrumb, WhatsApp link, 404
- src/tests/e2e/visual.spec.ts: visual regression baselines at 390px + 1440px
- vitest.config.ts + playwright.config.ts: test configuration
- .github/workflows/ci.yml: type-check → unit tests → build → E2E on every push/PR

OBSERVABILITY (0 → full production visibility)
- src/lib/logger.ts: structured JSON logger, PII-free, sends errors to Sentry
- src/lib/env.ts: startup env validation — throws in prod on missing required vars
- instrumentation.ts: Next.js 14 startup hook — Sentry init + env validation before first request
- sentry.client.config.ts: browser JS error tracking, PII stripped in beforeSend
- sentry.server.config.ts: API route + DB failure tracking
- sentry.edge.config.ts: edge runtime coverage
- src/app/global-error.tsx: React error boundary → Sentry capture → clean fallback UI
- src/app/layout.tsx: Vercel SpeedInsights added (LCP, FID, CLS per route)
- docs/OBSERVABILITY.md: complete runbook for Sentry, BetterUptime, log reading, incident response
- api/rfq/route.ts: structured logging for all outcomes (rfq.received, rfq.saved, rfq.db_failed, etc.)
- api/orders/route.ts: structured logging for auth failures and all CRUD outcomes

PERFORMANCE
- ScrollProgressBar: RAF + transform:scaleX instead of scroll event + width (no layout reflow)
- layout.tsx: hero image preloaded via <link rel=preload>, dns-prefetch for Google Fonts
- next.config.js: image formats avif+webp, cache headers for static assets (1yr immutable)

UI POLISH
- Navbar: GSAP mobile menu curtain animation + staggered items + address block in menu
- WhatsAppButton: clean aria-label, safe-area-inset positioning
- ProductCard: accessible aria-label, keyboard focus ring, left border accent on hover
- Footer: product quick-links, WhatsApp/email icons, semantic markup

CODE QUALITY
- package.json: all 30 floating versions pinned (no ^ or ~)
- tsconfig.json: noUncheckedIndexedAccess, exactOptionalPropertyTypes, noImplicitReturns
- tailwind.config.ts: palette hex comments, gold usage rules documented, animation tokens
- lib/db/*.ts: maybeSingle(), defensive truncation, typed status enums, better logging
- .env.example: all vars documented with instructions
- public/robots.txt: blocks /api/ from crawlers
- public/site.webmanifest: PWA metadata
- CHANGELOG.md: full audit trail of all changes across all passes

Files changed: 51 of 72 total source files
```

### Step 5 — Push

```bash
git push -u origin main
```

GitHub Actions CI will automatically run on push:
1. TypeScript type check
2. Unit tests with coverage (78 tests)
3. Production build
4. E2E tests (Playwright, Chromium)
5. ESLint

All four jobs must be green before merging any PR.

---

## Part 5 — After First Production Deploy (15 min)

These three steps activate the observability layer that's already wired in:

### 1. Sentry (10 min)

1. Create account at [sentry.io](https://sentry.io) → New Project → Next.js
2. Copy DSN from Settings → Projects → Client Keys
3. Add to Vercel env vars: `SENTRY_DSN` and `NEXT_PUBLIC_SENTRY_DSN` (same value)
4. Redeploy
5. Submit a test RFQ → verify event appears in Sentry Issues

### 2. BetterUptime (3 min)

1. [betteruptime.com](https://betteruptime.com) → Free account
2. New Monitor → HTTP → `https://www.kingchemicalindustries.com` → every 3 min
3. Notifications → WhatsApp → KCI's number
4. Add second monitor: POST to `/api/rfq` with empty body, expect status 400

### 3. Visual regression baselines (2 min)

After deploy, run once:
```bash
npx playwright test visual --update-snapshots
git add src/tests/e2e/__screenshots__/
git commit -m "test: add visual regression baselines"
git push
```

---

## Required assets before launch (not yet in `/public`)

The codebase references these files, but they aren't included in this repo —
`/public` currently only has `robots.txt` and `site.webmanifest`. Add real
branded assets before launch:

- **`public/hero-refinery.png`** — hero section background, referenced in
  `HeroSection.tsx`. A dark fallback color (`#0A0A0A`) now shows in its place
  so the hero doesn't look broken while this is missing, but the real photo
  should go in before launch. Once added, uncomment the preload hint in
  `layout.tsx` (search for `NOTE: Add hero-refinery.png`) to improve LCP.
- **`public/favicon.ico`** and **`public/favicon.svg`** — browser tab icon
- **`public/apple-touch-icon.png`** — iOS home-screen icon (180×180px)

Until these are added you'll see 404s for them in the console during local
dev — harmless, but worth clearing up before the November launch.

---

## Quick Reference — All Commands

```bash
# Development
npm run dev              # start dev server at localhost:3000
npm run build            # production build check
npm run type-check       # TypeScript without emitting

# Testing
npm run test             # unit tests (78 tests, ~2s)
npm run test:watch       # unit tests in watch mode
npm run test:coverage    # unit tests + coverage report
npm run test:e2e         # E2E tests (starts dev server)
npm run test:e2e:ui      # E2E with Playwright UI browser
npm run test:e2e:debug   # E2E with headed browser + inspector

# Visual regression
npx playwright test visual --update-snapshots   # create/update baselines
npx playwright test visual                       # diff against baselines

# Utilities
npm run lint             # ESLint
openssl rand -hex 32     # generate a secure ORDERS_API_KEY
```
