import Link from 'next/link'
import { COMPANY, PRODUCTS } from '@/lib/data'

const PRODUCT_LINKS = PRODUCTS.slice(0, 8)

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer
      className="bg-dark text-silver-dark"
      role="contentinfo"
      aria-label="Site footer"
    >
      {/* Top section */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-16
                      pt-14 sm:pt-16 lg:pt-20 pb-10 sm:pb-12
                      grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">

        {/* Brand column */}
        <div className="sm:col-span-2 lg:col-span-1">
          <p className="font-display text-[1.6rem] font-light text-cream tracking-[0.04em] mb-2">
            KCI
          </p>
          <p className="text-[0.62rem] tracking-[0.18em] uppercase text-silver-dark mb-5">
            King Chemical Industries
          </p>
          <p className="text-[0.8rem] font-calibri leading-[1.75] text-silver-dark max-w-xs">
            GPCB-certified manufacturer of fine chemicals &amp; pharmaceutical intermediates.
            Jhagadia GIDC, Bharuch, Gujarat since 1998.
          </p>
          {/* Social / contact quick links */}
          <div className="mt-6 flex gap-4">
            <a
              href={`https://wa.me/${COMPANY.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="w-9 h-9 border border-white/10 flex items-center justify-center
                         hover:border-cream hover:text-cream transition-colors text-silver-dark"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.465 3.488"/>
              </svg>
            </a>
            <a
              href={`mailto:${COMPANY.email}`}
              aria-label={`Email ${COMPANY.email}`}
              className="w-9 h-9 border border-white/10 flex items-center justify-center
                         hover:border-cream hover:text-cream transition-colors text-silver-dark"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2"/>
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
              </svg>
            </a>
          </div>
        </div>

        {/* Products column */}
        <div>
          <h3 className="text-[0.6rem] tracking-[0.2em] uppercase text-silver mb-5 font-medium">
            Products
          </h3>
          <ul className="flex flex-col gap-2.5" role="list">
            {PRODUCT_LINKS.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/products/${p.id}`}
                  className="text-[0.78rem] font-calibri text-silver-dark hover:text-cream
                             transition-colors leading-snug"
                >
                  {p.name}
                </Link>
              </li>
            ))}
            <li>
              <a
                href="#products"
                className="text-[0.72rem] font-calibri text-cream/80 hover:text-cream
                           transition-colors tracking-wide"
              >
                View all 42 products →
              </a>
            </li>
          </ul>
        </div>

        {/* Company column */}
        <div>
          <h3 className="text-[0.6rem] tracking-[0.2em] uppercase text-silver mb-5 font-medium">
            Company
          </h3>
          <ul className="flex flex-col gap-2.5" role="list">
            {[
              { label: 'About KCI',        href: '#about'          },
              { label: 'Capabilities',     href: '#capabilities'   },
              { label: 'Certifications',   href: '#certifications' },
              { label: 'Contact / RFQ',    href: '#contact'        },
              { label: 'Privacy Policy',   href: '/privacy'        },
              { label: 'Terms of Use',     href: '/terms'          },
            ].map(({ label, href }) => (
              <li key={label}>
                <Link
                  href={href}
                  className="text-[0.78rem] font-calibri text-silver-dark hover:text-cream
                             transition-colors"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact column */}
        <div>
          <h3 className="text-[0.6rem] tracking-[0.2em] uppercase text-silver mb-5 font-medium">
            Contact
          </h3>
          <address className="not-italic flex flex-col gap-3">
            <p className="text-[0.78rem] font-calibri text-silver-dark leading-relaxed">
              {COMPANY.fullAddress}
            </p>
            <a
              href={`mailto:${COMPANY.email}`}
              className="text-[0.78rem] font-calibri text-silver-dark hover:text-cream transition-colors"
            >
              {COMPANY.email}
            </a>
            <a
              href={`tel:${COMPANY.phone}`}
              className="text-[0.78rem] font-calibri text-silver-dark hover:text-cream transition-colors"
            >
              {COMPANY.phone}
            </a>
          </address>

          {/* Legal IDs */}
          <div className="mt-6 pt-5 border-t border-white/[0.06]">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {[
                { dt: 'GST',      dd: COMPANY.gst },
                { dt: 'IEC',      dd: COMPANY.iec },
              ].map(({ dt, dd }) => (
                <div key={dt}>
                  <dt className="text-[0.55rem] tracking-[0.15em] uppercase text-silver/60 mb-0.5">{dt}</dt>
                  <dd className="text-[0.7rem] font-calibri text-silver-dark">{dd}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-16 py-5
                        flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[0.68rem] font-calibri text-silver/50 text-center sm:text-left">
            © {year} {COMPANY.name}. All rights reserved.
          </p>
          <p className="text-[0.65rem] font-calibri text-silver/40">
            GPCB CCA AWH-146728 · UDYAM-GJ-06-0014793
          </p>
        </div>
      </div>
    </footer>
  )
}
