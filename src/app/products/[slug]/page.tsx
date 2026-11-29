import type { Metadata } from 'next'
import { notFound }      from 'next/navigation'
import Link              from 'next/link'
import { COMPANY }       from '@/lib/data'
import { getAllProducts, getProductBySlug } from '@/lib/db/products'

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://www.kingchemicalindustries.com'

interface Props { params: Promise<{ slug: string }> | { slug: string } }

// ── generateStaticParams ─────────────────────────────────────────────────────
// At build time: fetches from Supabase (falls back to static data if not configured)
export async function generateStaticParams() {
  const products = await getAllProducts()
  return products.map((p) => ({ slug: p.id }))
}

// ── generateMetadata ─────────────────────────────────────────────────────────
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await Promise.resolve(params)
  const product = await getProductBySlug(slug)
  if (!product) return { title: 'Product Not Found' }

  const title       = `${product.name} Manufacturer & Supplier — CAS ${product.cas} | King Chemical Industries`
  const description = `Buy ${product.name} (CAS ${product.cas}) from King Chemical Industries — ${product.grade}. ${product.description} GPCB-licensed manufacturer at Jhagadia GIDC, Bharuch, Gujarat, India. IEC: AAWFK8955A. Capacity: ${product.capacity}.`
  const canonicalUrl = `${BASE_URL}/products/${product.id}`

  return {
    title,
    description,
    keywords: [
      `${product.name} manufacturer India`,
      `${product.name} manufacturer Gujarat`,
      `${product.name} supplier`,
      `${product.name} exporter India`,
      `CAS ${product.cas} manufacturer`,
      `CAS ${product.cas} supplier`,
      `buy ${product.name} India`,
      `${product.name} price India`,
      'King Chemical Industries',
      'GIDC Jhagadia chemical manufacturer',
      ...product.applications.map((a) => `${a} chemicals India`),
    ],
    alternates: {
      canonical: canonicalUrl,
      languages: { 'en-IN': canonicalUrl },
    },
    openGraph: {
      type:        'website',
      url:         canonicalUrl,
      siteName:    'King Chemical Industries',
      title:       `${product.name} (CAS ${product.cas}) — King Chemical Industries`,
      description: `${product.grade} ${product.name} manufactured in India. Capacity: ${product.capacity}. IEC-certified exporter. Request CoA & pricing.`,
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: `${product.name} — King Chemical Industries` }],
    },
    twitter: {
      card:        'summary_large_image',
      title:       `${product.name} Manufacturer — King Chemical Industries`,
      description: `${product.grade}. CAS ${product.cas}. ${product.capacity}. GPCB-licensed, IEC-certified.`,
      images:      ['/og-image.png'],
    },
  }
}

// ── ProductPage ──────────────────────────────────────────────────────────────
export default async function ProductPage({ params }: Props) {
  const { slug } = await Promise.resolve(params)
  const [product, allProducts] = await Promise.all([
    getProductBySlug(slug),
    getAllProducts(),
  ])

  if (!product) notFound()

  const relatedProducts = allProducts.filter((p) => p.id !== product.id).slice(0, 3)
  const canonicalUrl    = `${BASE_URL}/products/${product.id}`

  // ── Product schema ──────────────────────────────────────────────────────
  const productSchema = {
    '@context': 'https://schema.org',
    '@type':    'Product',
    '@id':      `${canonicalUrl}/#product`,
    name:       product.name,
    description: product.description,
    sku:        product.cas,
    gtin:       product.cas,
    category:   product.gradeType === 'vet' ? 'Veterinary Chemical' : 'Fine Chemical',
    manufacturer: {
      '@type': 'Organization',
      '@id':   `${BASE_URL}/#organization`,
      name:    COMPANY.name,
    },
    brand: { '@type': 'Brand', name: COMPANY.name },
    identifier: [
      { '@type': 'PropertyValue', name: 'CAS Number',       value: product.cas },
      { '@type': 'PropertyValue', name: 'Grade',            value: product.grade },
      { '@type': 'PropertyValue', name: 'Monthly Capacity', value: product.capacity },
    ],
    additionalProperty: product.specifications.map((spec) => ({
      '@type': 'PropertyValue', name: spec.label, value: spec.value,
    })),
    offers: {
      '@type':        'Offer',
      '@id':          `${canonicalUrl}/#offer`,
      url:            canonicalUrl,
      availability:   'https://schema.org/InStock',
      areaServed:     { '@type': 'Place', name: 'Worldwide' },
      seller:         { '@type': 'Organization', '@id': `${BASE_URL}/#organization` },
      priceSpecification: {
        '@type':       'PriceSpecification',
        priceCurrency: 'INR',
        description:   'Price on request — contact for bulk pricing',
      },
    },
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type':    'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',     item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'Products', item: `${BASE_URL}/#products` },
      { '@type': 'ListItem', position: 3, name: product.name, item: canonicalUrl },
    ],
  }

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type':    'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `What is the CAS number for ${product.name}?`,
        acceptedAnswer: { '@type': 'Answer', text: `The CAS number for ${product.name} is ${product.cas}.` },
      },
      {
        '@type': 'Question',
        name: `What is the manufacturing capacity for ${product.name}?`,
        acceptedAnswer: { '@type': 'Answer', text: `King Chemical Industries has an approved GPCB-licensed capacity of ${product.capacity} for ${product.name}.` },
      },
      {
        '@type': 'Question',
        name: `How can I buy ${product.name} from King Chemical Industries?`,
        acceptedAnswer: { '@type': 'Answer', text: `You can request a quote for ${product.name} by filling the enquiry form on this page, emailing ${COMPANY.email}, or WhatsApp at ${COMPANY.phone}. We supply bulk, trial, and custom grade orders.` },
      },
    ],
  }

  return (
    <div className="min-h-screen bg-warm-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      {/* ── Top Bar ── */}
      <div className="bg-dark border-b border-white/[0.06]">
        <div className="px-5 sm:px-8 lg:px-16 h-[60px] sm:h-[68px] lg:h-[72px] flex items-center justify-between">
          <Link href="/" className="font-display text-[0.95rem] sm:text-[1.05rem] font-medium tracking-[0.1em] uppercase text-cream">
            King <span className="text-gold-light">Chemical</span> Industries
          </Link>
          <Link href="/#products" className="text-[0.68rem] sm:text-[0.7rem] tracking-[0.14em] uppercase text-silver-dark hover:text-cream transition-colors">
            ← All Products
          </Link>
        </div>
      </div>

      {/* ── Breadcrumb ── */}
      <div className="bg-dark border-b border-white/[0.04] px-5 sm:px-8 lg:px-16 py-2">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[0.6rem] tracking-[0.12em] uppercase text-silver-dark">
          <Link href="/" className="hover:text-cream transition-colors">Home</Link>
          <span>/</span>
          <Link href="/#products" className="hover:text-cream transition-colors">Products</Link>
          <span>/</span>
          <span className="text-silver">{product.name}</span>
        </nav>
      </div>

      {/* ── Hero ── */}
      <div className="bg-dark px-5 sm:px-8 lg:px-16 py-12 sm:py-16 lg:py-20">
        <div className="max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-5 sm:mb-6">
            <span className="text-[0.58rem] sm:text-[0.62rem] tracking-[0.16em] uppercase text-silver-dark border border-white/10 px-3 py-1">
              CAS {product.cas}
            </span>
            <span className="text-[0.58rem] sm:text-[0.62rem] tracking-[0.16em] uppercase text-cream/80 border border-cream/20 px-3 py-1">
              {product.grade}
            </span>
            <span className="text-[0.58rem] sm:text-[0.62rem] tracking-[0.16em] uppercase text-silver-dark border border-white/10 px-3 py-1">
              {product.capacity}
            </span>
          </div>

          <h1 className="font-display text-[2.2rem] sm:text-[2.8rem] lg:text-[3.5rem] xl:text-[3.8rem]
                         font-light text-cream leading-[1.08] mb-5 sm:mb-6">
            {product.name}
          </h1>

          <p className="text-[0.88rem] sm:text-[0.95rem] leading-[1.85] text-silver max-w-2xl mb-8 sm:mb-10">
            {product.description}
          </p>

          <div className="flex flex-wrap gap-3 sm:gap-4">
            <a href="/#contact" className="btn-primary text-[0.68rem] sm:text-[0.72rem]">Request Quote</a>
            <a
              href={`https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(`Hello, I would like to enquire about ${product.name} (CAS ${product.cas}).`)}`}
              target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[0.68rem] sm:text-[0.72rem] tracking-[0.12em]
                         uppercase font-medium text-[#25D366] border border-[#25D366]/40
                         px-5 sm:px-6 py-3 hover:bg-[#25D366]/10 transition-colors min-h-[44px]"
            >
              WhatsApp Enquiry
            </a>
          </div>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="px-5 sm:px-8 lg:px-16 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-12">

        {/* Left — Specs */}
        <div className="lg:col-span-2 space-y-10">

          {/* Specifications */}
          <div>
            <p className="section-tag mb-5">Specifications</p>
            <div className="border border-beige-mid">
              {[
                ...product.specifications,
                { label: 'Manufacturing Capacity', value: product.capacity },
                { label: 'Documentation',          value: 'CoA, MSDS on request' },
                { label: 'Lead Time',              value: '7–14 working days (standard)' },
              ].map((spec, i, arr) => (
                <div key={spec.label}
                     className={`flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4
                                 ${i < arr.length - 1 ? 'border-b border-beige-mid' : ''}
                                 ${i % 2 === 0 ? 'bg-cream' : 'bg-warm-white'}`}>
                  <span className="text-[0.68rem] sm:text-[0.72rem] tracking-[0.12em] uppercase text-silver-dark font-medium">
                    {spec.label}
                  </span>
                  <span className="text-[0.8rem] sm:text-[0.85rem] text-charcoal font-medium text-right ml-4">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Applications */}
          <div>
            <p className="section-tag mb-5">Applications</p>
            <div className="flex flex-wrap gap-2">
              {product.applications.map((app) => (
                <span key={app} className="text-[0.68rem] sm:text-[0.72rem] tracking-[0.1em] uppercase
                                           bg-beige text-charcoal px-4 py-2 border border-beige-mid">
                  {app}
                </span>
              ))}
            </div>
          </div>

          {/* Manufacturing */}
          <div>
            <p className="section-tag mb-5">Manufacturing Process</p>
            <div className="border border-beige-mid bg-cream px-5 sm:px-6 py-5 sm:py-6">
              <p className="text-[0.82rem] sm:text-[0.85rem] leading-[1.85] text-text-muted">
                Manufactured at our GPCB-certified facility (CCA No. {COMPANY.gpcbCca}) at{' '}
                {COMPANY.fullAddress} using our specialised{' '}
                <strong className="text-charcoal">Hydrogenation and Distillation</strong> processes.
                Our team carries 25+ years of expertise ensuring consistent batch quality.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {['Hydrogenation', 'Distillation', 'PLC Controlled', 'In-House QC', 'ZLD Compliant'].map((tag) => (
                  <span key={tag} className="text-[0.6rem] sm:text-[0.62rem] tracking-[0.1em] uppercase
                                              bg-beige-mid text-silver-dark px-3 py-1">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Regulatory */}
          <div>
            <p className="section-tag mb-5">Regulatory &amp; Compliance</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'GPCB CCA',       value: `${COMPANY.gpcbCca} (till ${COMPANY.gpcbValidity})` },
                { label: 'GST',            value: COMPANY.gst },
                { label: 'IEC',            value: COMPANY.iec },
                { label: 'UDYAM',          value: COMPANY.udyam },
                { label: 'Env. Clearance', value: 'SEIAA/GJ/IND3/458414' },
                { label: 'Export',         value: 'IEC certified, worldwide' },
              ].map(({ label, value }) => (
                <div key={label} className="bg-beige px-4 py-3 border border-beige-mid">
                  <p className="text-[0.56rem] sm:text-[0.58rem] uppercase tracking-wide text-silver-dark mb-1">{label}</p>
                  <p className="text-[0.72rem] sm:text-[0.75rem] text-charcoal font-medium break-all">{value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* FAQ */}
          <div>
            <p className="section-tag mb-5">Frequently Asked Questions</p>
            <div className="space-y-3">
              {[
                { q: `What is the CAS number for ${product.name}?`,    a: `The CAS number is ${product.cas}.` },
                { q: `What is the manufacturing capacity?`,             a: `Our GPCB-approved capacity for ${product.name} is ${product.capacity}.` },
                { q: `How do I request a quote or sample?`,             a: `Submit the form at the top of this page, email ${COMPANY.email}, or WhatsApp ${COMPANY.phone}. We respond within one business day.` },
                { q: `What documentation is provided with each order?`, a: `Every order ships with a Certificate of Analysis (CoA), MSDS, and IEC-compliant export documentation.` },
              ].map(({ q, a }) => (
                <details key={q} className="border border-beige-mid bg-cream group">
                  <summary className="flex items-center justify-between px-5 py-4 cursor-pointer
                                      text-[0.78rem] sm:text-[0.82rem] text-dark font-medium
                                      hover:text-dark transition-colors list-none">
                    {q}
                    <span className="text-silver-dark ml-4 shrink-0 group-open:rotate-180 transition-transform">↓</span>
                  </summary>
                  <p className="px-5 pb-4 text-[0.78rem] sm:text-[0.82rem] text-text-muted leading-relaxed">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>

        {/* Right — Sidebar */}
        <div className="space-y-5 sm:space-y-6">
          <div className="bg-dark p-5 sm:p-6">
            <p className="text-[0.6rem] sm:text-[0.62rem] tracking-[0.18em] uppercase text-silver-dark mb-3">
              Request This Product
            </p>
            <p className="text-[0.78rem] sm:text-[0.8rem] text-silver-dark leading-relaxed mb-5">
              Get pricing, availability, and technical documentation within one business day.
            </p>
            <a href="/#contact" className="btn-primary block text-center text-[0.68rem] sm:text-[0.7rem] mb-3">
              Submit Enquiry Form
            </a>
            <a href={`mailto:${COMPANY.email}?subject=Enquiry: ${product.name} (CAS ${product.cas})`}
               className="block text-center text-[0.68rem] sm:text-[0.7rem] tracking-[0.12em] uppercase
                          text-silver border border-white/10 py-3 hover:border-cream hover:text-cream
                          transition-colors min-h-[44px] flex items-center justify-center">
              Email Directly
            </a>
            <div className="mt-4 pt-4 border-t border-white/[0.08]">
              <p className="text-[0.62rem] sm:text-[0.65rem] text-silver-dark">
                <span className="inline-flex items-center gap-2"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.37 2 2 0 0 1 3.59 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.56a16 16 0 0 0 6.29 6.29l.87-.87a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>{COMPANY.phone}</span><br />
                <span className="text-[0.58rem] sm:text-[0.6rem]">Also on WhatsApp</span>
              </p>
            </div>
          </div>

          <div className="border border-beige-mid bg-cream p-5 sm:p-6">
            <p className="text-[0.6rem] sm:text-[0.62rem] tracking-[0.18em] uppercase text-charcoal font-medium mb-4">
              With Every Order
            </p>
            <ul className="space-y-2.5">
              {['Certificate of Analysis (CoA)', 'Material Safety Data Sheet (MSDS)', 'Batch-level purity testing', 'Compliant export documentation', 'IEC-certified shipping'].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[0.73rem] sm:text-[0.75rem] text-text-muted">
                  <span className="text-gold mt-0.5 shrink-0" aria-hidden="true">✓</span>{item}
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-beige-mid p-5 sm:p-6">
            <p className="text-[0.6rem] sm:text-[0.62rem] tracking-[0.18em] uppercase text-charcoal font-medium mb-4">
              Why King Chemical Industries
            </p>
            <ul className="space-y-2.5">
              {['25+ years team expertise', 'GPCB CCA certified facility', 'ZLD & environment compliant', 'PLC-controlled production', 'In-house QC lab (Shimadzu GC)', 'IEC-certified global export'].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[0.73rem] sm:text-[0.75rem] text-text-muted">
                  <span className="text-gold mt-0.5 shrink-0" aria-hidden="true">—</span>{item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* ── Related Products ── */}
      <div className="bg-cream px-5 sm:px-8 lg:px-16 py-12 sm:py-16 border-t border-beige-mid">
        <p className="section-tag mb-6 sm:mb-8">Related Products</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-[1.5px] bg-beige-mid border border-beige-mid">
          {relatedProducts.map((p) => (
            <Link key={p.id} href={`/products/${p.id}`}
                  className="bg-warm-white px-5 sm:px-6 py-6 sm:py-7 group hover:bg-cream transition-colors">
              <p className="text-[0.58rem] sm:text-[0.6rem] tracking-[0.14em] uppercase text-silver-dark mb-2">CAS {p.cas}</p>
              <h3 className="font-display text-[1.1rem] sm:text-[1.2rem] font-medium text-dark mb-2 group-hover:text-dark transition-colors">
                {p.name}
              </h3>
              <p className="text-[0.73rem] sm:text-[0.75rem] text-text-muted line-clamp-2 mb-4">{p.description}</p>
              <span className="text-[0.62rem] sm:text-[0.65rem] tracking-[0.12em] uppercase text-charcoal
                               group-hover:text-dark transition-colors after:content-['_→']">
                View Product
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* ── Footer Strip ── */}
      <div className="bg-dark px-5 sm:px-8 lg:px-16 py-6 sm:py-8 flex flex-col sm:flex-row
                      items-center justify-between gap-3 sm:gap-4">
        <p className="text-[0.65rem] sm:text-[0.7rem] text-silver-dark">
          © {new Date().getFullYear()} King Chemical Industries. GST: {COMPANY.gst}
        </p>
        <div className="flex gap-4 sm:gap-6">
          <Link href="/privacy" className="text-[0.65rem] sm:text-[0.68rem] text-silver-dark hover:text-cream transition-colors">Privacy Policy</Link>
          <Link href="/terms"   className="text-[0.65rem] sm:text-[0.68rem] text-silver-dark hover:text-cream transition-colors">Terms</Link>
          <Link href="/#contact" className="text-[0.65rem] sm:text-[0.68rem] text-silver-dark hover:text-cream transition-colors">Contact</Link>
        </div>
      </div>
    </div>
  )
}
