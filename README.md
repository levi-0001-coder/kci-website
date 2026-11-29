# King Chemical Industries — Website
https://kci-website.vercel.app

Production Next.js 14 website for KCI. Built with Three.js, GSAP, Supabase, and Resend.

## Quick Start

```bash
npm install
cp .env.example .env.local   # all values blank by default — site works without them
npm run dev                   # http://localhost:3000
```

The site works **100% without any env vars** using static fallback data.
No Supabase account needed for local development.

## Public Assets Required

The following assets are NOT included in this repository and must be added manually to `/public/`:

| File | Description |
|---|---|
| `hero-refinery.png` | Hero section background (refinery/industrial image) |
| `favicon.ico` | Browser tab icon |
| `favicon.svg` | SVG favicon |
| `apple-touch-icon.png` | iOS home screen icon (180×180px) |

Place these files in the `/public/` directory before deploying.

Without `hero-refinery.png`, the hero section renders with a black background
(the Three.js particle network is still visible — it degrades gracefully).

## Commands

```bash
npm run dev              # development server
npm run build            # production build
npm run type-check       # TypeScript check (0 errors expected)
npm run test             # unit tests (78 tests)
npm run test:coverage    # unit tests + coverage report
npm run test:e2e         # E2E tests (requires dev server)
npm run lint             # ESLint
```

## Environment Variables

See `.env.example` for all variables. Required in production:

- `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` + `SUPABASE_SERVICE_ROLE_KEY`
- `RESEND_API_KEY` + `ADMIN_EMAIL` + `FROM_EMAIL`
- `ORDERS_API_KEY` — generate with `openssl rand -hex 32`

Optional (recommended for production):
- `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` — persistent rate limiting
- `SENTRY_DSN` + `NEXT_PUBLIC_SENTRY_DSN` — error tracking

## Architecture

```
src/
├── app/                    Next.js App Router pages + API routes
│   ├── api/rfq/            POST — RFQ form submission
│   ├── api/orders/         POST/PATCH — order management (auth required)
│   └── products/[slug]/    Static product detail pages
├── components/
│   ├── three/              Three.js WebGL (particles, shaders, geometries)
│   ├── gsap/               GSAP animations (cursor, transitions, scroll)
│   ├── anime/              Anime.js (counters, stagger reveals)
│   ├── sections/           Page sections (Hero, About, Products, etc.)
│   ├── layout/             Navbar, Footer, SmoothScroll
│   └── ui/                 Cards, Forms, Buttons
├── lib/
│   ├── data.ts             Static product + company data (fallback)
│   ├── logger.ts           Structured JSON logger
│   ├── env.ts              Startup environment validation
│   └── db/                 Supabase query functions
└── tests/
    ├── unit/               Vitest unit tests (API routes + DB layer)
    └── e2e/                Playwright E2E tests
```

## Deployment

See `SETUP.md` for the complete deployment guide, including Vercel env vars,
Sentry setup, and BetterUptime monitor configuration.
