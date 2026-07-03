# King Chemical Industries — Website

Production-grade Next.js 14 website built with real company data.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Resend API key (see below)

# 3. Start dev server
npm run dev
# → http://localhost:3000

# 4. Build for production
npm run build && npm start
```

---

## Environment Setup (Required for RFQ emails)

Edit `.env.local`:

```env
NEXT_PUBLIC_BASE_URL=https://www.kingchemicalindustries.com
RESEND_API_KEY=re_your_key_here
ENQUIRY_TO_EMAIL=info@kingchemicalindustries.com
ENQUIRY_FROM_EMAIL=enquiries@kingchemicalindustries.com
```

### Getting a Resend API Key (Free — 5 mins)
1. Go to [resend.com](https://resend.com) → Sign Up
2. Dashboard → Domains → Add Domain → `kingchemicalindustries.com`
3. Add the 3 DNS records they show you (takes ~10 min to verify)
4. Dashboard → API Keys → Create Key → copy into `.env.local`

**Without this key:** Form submissions still work in dev — they just log to terminal instead of sending email.

---

## Deployment (Vercel — Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard:
# Settings → Environment Variables → add all 4 from .env.example
```

After deploying, submit your URL to Google Search Console for indexing.

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx                   # Root layout — metadata, JSON-LD, fonts
│   ├── page.tsx                     # Home page
│   ├── not-found.tsx                # Custom 404
│   ├── sitemap.ts                   # Auto-generated sitemap.xml
│   ├── robots.ts                    # Auto-generated robots.txt
│   ├── opengraph-image.tsx          # Auto-generated OG image (1200×630)
│   ├── privacy/page.tsx             # Privacy Policy
│   ├── terms/page.tsx               # Terms & Conditions
│   └── api/
│       └── rfq/route.ts             # RFQ form API — Resend email delivery
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx               # Fixed nav, scroll-aware, mobile menu
│   │   ├── Footer.tsx               # Footer with all legal IDs
│   │   └── SmoothScroll.tsx         # Lenis smooth scroll wrapper
│   ├── sections/
│   │   ├── HeroSection.tsx          # Hero with real company data
│   │   ├── AboutSection.tsx         # Vision, mission, features
│   │   ├── ProductsSection.tsx      # Product cards + full GPCB licensed list
│   │   ├── CapabilitiesSection.tsx  # Capabilities + facility equipment grid
│   │   ├── CertificationsSection.tsx# Real certs: GPCB, GST, IEC, MSME
│   │   └── ContactSection.tsx       # Contact details + RFQ form
│   └── ui/
│       ├── FadeUp.tsx               # IntersectionObserver scroll animation
│       ├── ProductCard.tsx          # Product card with specs table
│       ├── RfqForm.tsx              # Validated RFQ form (client component)
│       └── WhatsAppButton.tsx       # Floating WhatsApp CTA
├── lib/
│   ├── data.ts                      # ← ALL content here. Edit this file only.
│   └── utils.ts                     # cn() utility
├── types/index.ts                   # TypeScript interfaces
└── styles/globals.css               # Tailwind + custom CSS properties
```

---

## Updating Content

**All site content lives in `src/lib/data.ts`** — products, certifications, contact info, stats.
You should never need to edit component files for content changes.

---

## Legal & Regulatory Data Used

| Field        | Value                          |
|--------------|-------------------------------|
| GST          | 24AAWFK8955A1ZY               |
| IEC          | AAWFK8955A                    |
| PAN          | AAWFK8955A                    |
| UDYAM        | UDYAM-GJ-06-0014793           |
| GPCB CCA     | AWH-146728 (valid 31/08/2028) |
| Env Clearance| SEIAA/GJ/IND3/458414          |

---

## Colour Palette

| Token           | Hex       | Usage                     |
|-----------------|-----------|---------------------------|
| `cream`         | #FAF8F4   | Section backgrounds       |
| `warm-white`    | #FDFCFA   | Cards / surfaces          |
| `beige`         | #EDE9E0   | Subtle fills              |
| `beige-mid`     | #D9D4C8   | Borders / dividers        |
| `silver`        | #C8C5BE   | Secondary text            |
| `silver-dark`   | #9B9891   | Muted labels / captions   |
| `charcoal`      | #3A3936   | Body text                 |
| `dark`          | #1E1D1B   | Headings / dark sections  |
| `gold`          | #B8A882   | Accent / highlights       |
| `gold-light`    | #D4C89E   | Soft gold fills           |
| `text-muted`    | #7A7872   | Descriptive copy          |

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Framework | Next.js 14 (App Router)             |
| Language  | TypeScript (strict)                 |
| Styling   | Tailwind CSS v3                     |
| Animation | CSS transitions + IntersectionObserver |
| Scroll    | Lenis smooth scroll                 |
| Email     | Resend API                          |
| Fonts     | Cormorant Garamond + Jost (Google)  |
| Hosting   | Vercel (recommended)                |
