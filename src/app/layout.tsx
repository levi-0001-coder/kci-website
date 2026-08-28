import type { Metadata } from 'next'
// TEMP-STUB-FOR-VERIFICATION
import { SpeedInsights } from '@vercel/speed-insights/next'
import '@/styles/globals.css'
import { COMPANY } from '@/lib/data'

const jost = { variable: '--font-jost', className: '' }
const cormorant = { variable: '--font-cormorant', className: '' }

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://www.kingchemicalindustries.com'

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'King Chemical Industries | Hydrogenation & Distillation Manufacturer — Bharuch, Gujarat',
    template: '%s | King Chemical Industries',
  },
  description:
    'King Chemical Industries — GPCB-certified manufacturer of fine chemicals & pharmaceutical intermediates specialised in Hydrogenation and Distillation. 42 licensed products. Plot No. 827/3, GIDC Jhagadia, Bharuch, Gujarat 393110. IEC: AAWFK8955A. GST: 24AAWFK8955A1ZY.',
  keywords: [
    'fine chemical manufacturer India',
    'pharmaceutical intermediate supplier Gujarat',
    'Meta Chloro Aniline manufacturer',
    'Fenbendazole supplier India',
    'Ortho Phenoxy Aniline manufacturer',
    'hydrogenation plant Bharuch',
    'distillation chemical manufacturer Gujarat',
    'GIDC Jhagadia chemical company',
    'aromatic amine manufacturer India',
    'chemical exporter India IEC AAWFK8955A',
    'King Chemical Industries Bharuch',
    'fine chemicals Bharuch Gujarat',
  ],
  authors:   [{ name: 'King Chemical Industries', url: BASE_URL }],
  creator:   'King Chemical Industries',
  publisher: 'King Chemical Industries',
  robots: {
    index: true, follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  openGraph: {
    type:        'website',
    locale:      'en_IN',
    url:         BASE_URL,
    siteName:    'King Chemical Industries',
    title:       'King Chemical Industries | Hydrogenation & Distillation Specialists — Gujarat, India',
    description: 'GPCB-certified manufacturer of fine chemicals & pharmaceutical intermediates. 42 licensed products. Jhagadia GIDC, Bharuch, Gujarat. IEC: AAWFK8955A.',
    images: [{
      url:    '/og-image.png',
      width:  1200,
      height: 630,
      alt:    'King Chemical Industries — Hydrogenation & Distillation Specialists, Bharuch Gujarat',
    }],
  },
  twitter: {
    card:        'summary_large_image',
    title:       'King Chemical Industries | Chemical Manufacturer — Gujarat, India',
    description: 'GPCB-certified manufacturer specialised in Hydrogenation & Distillation. 42 licensed products. Bharuch, Gujarat.',
    images:      ['/og-image.png'],
  },
  alternates: {
    canonical: BASE_URL,
    languages: { 'en-IN': BASE_URL },
  },
  category: 'Chemical Manufacturing',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // ── 1. Organization schema ──────────────────────────────────────────────
  const organizationSchema = {
    '@context':    'https://schema.org',
    '@type':       'Organization',
    '@id':         `${BASE_URL}/#organization`,
    name:          COMPANY.name,
    url:           COMPANY.website,
    logo:          `${BASE_URL}/favicon.svg`,
    foundingDate:  COMPANY.established,
    description:   'GPCB-certified manufacturer specialised in Hydrogenation and Distillation of fine chemicals, pharmaceutical intermediates, and aromatic amines.',
    address: {
      '@type':           'PostalAddress',
      streetAddress:     'Plot No. 827/3, GIDC Estate, Jhagadia',
      addressLocality:   'Bharuch',
      addressRegion:     'Gujarat',
      postalCode:        '393110',
      addressCountry:    'IN',
    },
    geo: {
      '@type':    'GeoCoordinates',
      latitude:   '21.6194',
      longitude:  '73.0122',
    },
    contactPoint: [
      { '@type': 'ContactPoint', telephone: COMPANY.phone, contactType: 'sales',            availableLanguage: ['English', 'Hindi', 'Gujarati'] },
      { '@type': 'ContactPoint', email:     COMPANY.email, contactType: 'customer support', availableLanguage: ['English', 'Hindi', 'Gujarati'] },
    ],
    identifier: [
      { '@type': 'PropertyValue', name: 'GST',            value: COMPANY.gst },
      { '@type': 'PropertyValue', name: 'IEC',            value: COMPANY.iec },
      { '@type': 'PropertyValue', name: 'PAN',            value: COMPANY.pan },
      { '@type': 'PropertyValue', name: 'UDYAM',          value: COMPANY.udyam },
      { '@type': 'PropertyValue', name: 'GPCB CCA No.',   value: COMPANY.gpcbCca },
    ],
    sameAs: [COMPANY.website],
  }

  // ── 2. LocalBusiness schema (critical for Google Maps / local SEO) ──────
  const localBusinessSchema = {
    '@context':       'https://schema.org',
    '@type':          ['LocalBusiness', 'ChemicalSubstance'],
    '@id':            `${BASE_URL}/#localbusiness`,
    name:             COMPANY.name,
    image:            `${BASE_URL}/og-image.png`,
    url:              COMPANY.website,
    telephone:        COMPANY.phone,
    email:            COMPANY.email,
    priceRange:       '₹₹₹',
    currenciesAccepted: 'INR, USD, EUR',
    paymentAccepted:  'Bank Transfer, LC',
    openingHours:     'Mo-Sa 09:00-18:00',
    address: {
      '@type':         'PostalAddress',
      streetAddress:   'Plot No. 827/3, GIDC Estate, Jhagadia',
      addressLocality: 'Bharuch',
      addressRegion:   'Gujarat',
      postalCode:      '393110',
      addressCountry:  'IN',
    },
    geo: {
      '@type':    'GeoCoordinates',
      latitude:   '21.6194',
      longitude:  '73.0122',
    },
    hasMap:           'https://maps.google.com/?q=GIDC+Jhagadia+Bharuch+Gujarat',
    areaServed:       { '@type': 'Country', name: 'Worldwide' },
    knowsAbout:       ['Hydrogenation', 'Distillation', 'Fine Chemicals', 'Pharmaceutical Intermediates', 'Aromatic Amines'],
  }

  // ── 3. WebSite schema (enables Google Sitelinks search box) ─────────────
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type':    'WebSite',
    '@id':      `${BASE_URL}/#website`,
    url:        BASE_URL,
    name:       COMPANY.name,
    description: 'GPCB-certified manufacturer specialised in Hydrogenation and Distillation.',
    publisher:  { '@id': `${BASE_URL}/#organization` },
    potentialAction: {
      '@type':       'SearchAction',
      target:        { '@type': 'EntryPoint', urlTemplate: `${BASE_URL}/products/{search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
    inLanguage: 'en-IN',
  }

  // ── 4. FAQ schema (boosts SERP visibility with rich result) ─────────────
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type':    'FAQPage',
    mainEntity: [
      {
        '@type':          'Question',
        name:             'What products does King Chemical Industries manufacture?',
        acceptedAnswer:   { '@type': 'Answer', text: 'King Chemical Industries manufactures 42 GPCB-licensed products including Fenbendazole, Meta Chloro Aniline, Ortho Phenoxy Aniline, Para Cumidine, and Para Chloro Aniline. We specialise in Hydrogenation and Distillation processes.' },
      },
      {
        '@type':          'Question',
        name:             'Is King Chemical Industries export certified?',
        acceptedAnswer:   { '@type': 'Answer', text: 'Yes. King Chemical Industries holds an Importer-Exporter Code (IEC: AAWFK8955A) issued by DGFT, Government of India, enabling us to export chemicals worldwide.' },
      },
      {
        '@type':          'Question',
        name:             'Where is King Chemical Industries located?',
        acceptedAnswer:   { '@type': 'Answer', text: 'Our manufacturing facility is at Plot No. 827/3, GIDC Estate, Jhagadia, Dist. Bharuch, Gujarat 393110, India.' },
      },
      {
        '@type':          'Question',
        name:             'What is the GPCB CCA number for King Chemical Industries?',
        acceptedAnswer:   { '@type': 'Answer', text: 'King Chemical Industries holds GPCB Consolidated Consent and Authorization (CCA) No. AWH-146728, valid until 31/08/2028. The facility maintains ZLD conditions and has CEMS installed.' },
      },
      {
        '@type':          'Question',
        name:             'How can I request a quote or sample?',
        acceptedAnswer:   { '@type': 'Answer', text: 'You can submit an enquiry via the contact form on our website, email us at info@kingchemicalindustries.com, or WhatsApp us at +91 90990 56327. Our technical team responds within one business day.' },
      },
    ],
  }

  return (
    <html lang="en" className={`${jost.variable} ${cormorant.variable}`}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
        {/* Viewport & theme */}
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#1a1a18" />
        <meta name="color-scheme" content="light" />

        {/* Icons */}
        <link rel="icon"             href="/favicon.ico" sizes="any" />
        <link rel="icon"             href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest"         href="/site.webmanifest" />

        {/* Resource hints */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />

        {/* NOTE: Add hero-refinery.png to /public/ then uncomment this preload:
        <link rel="preload" as="image" href="/hero-refinery.png" fetchPriority="high" />
        */}

        {/* Google Analytics GA4 */}
        {process.env.NEXT_PUBLIC_GA_ID && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`} />
            <script dangerouslySetInnerHTML={{ __html: `
              window.dataLayer=window.dataLayer||[];
              function gtag(){dataLayer.push(arguments);}
              gtag('js',new Date());
              gtag('config','${process.env.NEXT_PUBLIC_GA_ID}',{page_path:window.location.pathname});
            `}} />
          </>
        )}

        {/* Plausible */}
        {process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN && (
          <script defer data-domain={process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN} src="https://plausible.io/js/script.js" />
        )}
      </head>
      <body>
        {children}
        {/* Vercel Speed Insights — tracks LCP, FID, CLS per route (free tier) */}
        <SpeedInsights />
      </body>
    </html>
  )
}
