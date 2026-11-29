import ScrollReveal                     from '@/components/gsap/ScrollReveal'
import Marquee                          from '@/components/gsap/Marquee'
import ProductCard                      from '@/components/ui/ProductCard'
import Link                             from 'next/link'
import { ALL_PRODUCTS }                 from '@/lib/data'
import type { Product }                 from '@/types'

interface Props {
  /** Products fetched server-side from Supabase (or static fallback). */
  products: Product[]
}

export default function ProductsSection({ products }: Props) {
  return (
    <section id="products" className="bg-cream py-16 sm:py-20 lg:py-24">
      <div className="px-5 sm:px-8 lg:px-16">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 sm:gap-6 mb-4 sm:mb-5">
          <div>
            <p className="section-tag mb-3 sm:mb-4">GPCB Licensed Portfolio</p>
            <h2 className="font-display text-[2rem] sm:text-[2.4rem] lg:text-[2.8rem] font-light leading-[1.1] text-dark">
              Core Products
            </h2>
          </div>
          <a href="#contact" className="btn-ghost shrink-0 text-[0.68rem] sm:text-[0.72rem]">
            Request Specifications
          </a>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <div className="bg-dark text-cream px-4 sm:px-6 py-4 flex flex-col sm:flex-row
                          sm:items-center sm:justify-between gap-3 mb-6 sm:mb-8">
            <p className="text-[0.82rem] sm:text-[0.88rem] font-calibri text-silver-dark">
              <span className="text-dark font-medium">{ALL_PRODUCTS.length - 1} products</span> licensed
              under GPCB CCA No. AWH-146728 — capacity 1,330.1 MT/Month
            </p>
            <a href="#contact"
               className="text-[0.65rem] sm:text-[0.68rem] tracking-[0.14em] uppercase text-dark
                          border border-gold/40 px-4 py-2 hover:bg-gold/10 transition-colors shrink-0 self-start sm:self-auto">
              Enquire
            </a>
          </div>
        </ScrollReveal>
      </div>

      {/* Marquee — pause on hover */}
      <div className="border-y border-beige-mid bg-beige py-2.5 sm:py-3 mb-8 sm:mb-10 overflow-hidden">
        <Marquee items={ALL_PRODUCTS.slice(0, 20).map(p => p.name)} speed={35} />
      </div>

      <div className="px-5 sm:px-8 lg:px-16">
        {/* Products grid — driven by Supabase (or static fallback) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[1.5px]
                        bg-beige-mid border border-beige-mid mb-8 sm:mb-10">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>

        {/* All Products accordion — linked to individual product pages */}
        <ScrollReveal>
          <details className="border border-beige-mid bg-warm-white">
            <summary className="flex items-center justify-between px-4 sm:px-6 py-4 cursor-pointer
                                text-[0.72rem] sm:text-[0.75rem] tracking-[0.14em] uppercase
                                text-charcoal font-medium hover:text-dark transition-colors list-none">
              <span>All 41 GPCB Licensed Products</span>
              <span className="text-silver-dark">↓</span>
            </summary>
            <div className="px-4 sm:px-6 pb-6 pt-2">
              <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-2">
                {ALL_PRODUCTS.filter(p => p.gradeType !== 'bespoke').map((product, i) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.id}`}
                    className="group flex items-start gap-1.5 py-1 border-b border-beige hover:border-gold/40 transition-colors"
                  >
                    <span className="text-[0.62rem] sm:text-[0.65rem] text-silver-dark shrink-0 mt-[1px]">
                      {String(i + 1).padStart(2, '0')}.
                    </span>
                    <span className="text-[0.68rem] sm:text-[0.72rem] text-text-muted group-hover:text-charcoal transition-colors leading-snug">
                      {product.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </details>
        </ScrollReveal>
      </div>
    </section>
  )
}
