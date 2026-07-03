import { cn } from '@/lib/utils'
import type { Product } from '@/types'

const GRADE_STYLES: Record<Product['gradeType'], string> = {
  pharma:     'text-gold border-gold-light',
  vet:        'text-silver-dark border-beige-mid',
  industrial: 'text-charcoal border-beige-mid',
  bespoke:    'text-gold border-gold-light',
}

export default function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group bg-warm-white px-5 sm:px-7 py-6 sm:py-8 relative overflow-hidden
                        transition-colors duration-200 hover:bg-cream cursor-pointer flex flex-col
                        h-full">
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gold
                      scale-x-0 origin-left transition-transform duration-300
                      group-hover:scale-x-100" />

      <p className="text-[0.58rem] sm:text-[0.6rem] tracking-[0.14em] uppercase text-silver-dark mb-2">
        CAS {product.cas}
      </p>

      <h3 className="font-display text-[1.1rem] sm:text-[1.25rem] font-medium text-dark
                     leading-snug mb-2.5">
        {product.name}
      </h3>

      <div className="flex flex-wrap items-center gap-2 mb-3 sm:mb-4">
        <span className={cn(
          'inline-block text-[0.55rem] sm:text-[0.58rem] tracking-[0.12em] uppercase border px-2 py-1',
          GRADE_STYLES[product.gradeType]
        )}>
          {product.grade}
        </span>
        <span className="text-[0.55rem] sm:text-[0.58rem] tracking-[0.1em] uppercase
                         text-silver-dark border border-beige px-2 py-1 truncate max-w-[130px]">
          {product.capacity}
        </span>
      </div>

      <p className="text-[0.82rem] sm:text-[0.86rem] font-calibri leading-[1.75] text-text-muted mb-3 sm:mb-4 flex-1">
        {product.description}
      </p>

      {/* Specs */}
      <div className="border-t border-beige pt-3 sm:pt-4 mb-3 sm:mb-5">
        {product.specifications.slice(0, 3).map((spec) => (
          <div key={spec.label} className="flex justify-between items-center py-[3px]">
            <span className="text-[0.6rem] sm:text-[0.65rem] uppercase tracking-wide text-silver-dark">{spec.label}</span>
            <span className="text-[0.68rem] sm:text-[0.72rem] text-charcoal font-medium">{spec.value}</span>
          </div>
        ))}
      </div>

      {/* Applications */}
      <div className="flex flex-wrap gap-1.5 mb-4 sm:mb-5">
        {product.applications.map((tag) => (
          <span key={tag} className="text-[0.55rem] sm:text-[0.58rem] tracking-[0.1em] uppercase
                                      bg-beige text-text-muted px-2 py-1">
            {tag}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-4 sm:gap-5">
        <a href={`/products/${product.id}`}
           className="inline-flex items-center gap-1.5 text-[0.62rem] sm:text-[0.65rem]
                      tracking-[0.14em] uppercase font-medium text-charcoal
                      transition-colors duration-200 after:content-['→'] group-hover:text-gold">
          View Details
        </a>
        <a href="#contact"
           className="text-[0.62rem] sm:text-[0.65rem] tracking-[0.14em] uppercase
                      text-silver-dark hover:text-gold transition-colors">
          Enquire
        </a>
      </div>
    </article>
  )
}
