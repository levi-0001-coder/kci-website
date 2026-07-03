import Link from 'next/link'
import { COMPANY } from '@/lib/data'

const FOOTER_LINKS = {
  Products: [
    { label: 'Fenbendazole',          href: '/products/fenbendazole' },
    { label: 'Meta Chloro Aniline',   href: '/products/meta-chloro-aniline' },
    { label: 'Ortho Phenoxy Aniline', href: '/products/ortho-phenoxy-aniline' },
    { label: 'Para Cumidine',         href: '/products/para-cumidine' },
    { label: 'Para Chloro Aniline',   href: '/products/para-chloro-aniline' },
    { label: 'Custom Synthesis',      href: '/products/custom-synthesis' },
  ],
  Company: [
    { label: 'About KCI',          href: '/#about' },
    { label: 'Capabilities',       href: '/#capabilities' },
    { label: 'Certifications',     href: '/#capabilities' },
    { label: 'Privacy Policy',     href: '/privacy' },
    { label: 'Terms & Conditions', href: '/terms' },
  ],
  Contact: [
    { label: 'Request a Quote', href: '/#contact' },
    { label: 'WhatsApp Us',     href: `https://wa.me/${COMPANY.whatsapp}` },
    { label: 'Email Us',        href: `mailto:${COMPANY.email}` },
  ],
}

export default function Footer() {
  return (
    <footer className="bg-dark">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr] gap-10 lg:gap-12
                      px-5 sm:px-8 lg:px-16 py-12 sm:py-16
                      border-b border-white/[0.06]">

        {/* Brand */}
        <div className="sm:col-span-2 lg:col-span-1">
          <p className="font-display text-[1rem] sm:text-[1.1rem] font-medium tracking-[0.1em]
                         uppercase text-cream mb-3">
            King <span className="text-gold">Chemical</span> Industries
          </p>
          <p className="text-[0.76rem] sm:text-[0.78rem] leading-[1.85] text-silver-dark max-w-xs mb-5 sm:mb-6">
            GPCB-certified manufacturer specialised in Hydrogenation and Distillation.
            Fine chemicals, pharmaceutical intermediates, and aromatic amines.
            Jhagadia GIDC, Bharuch, Gujarat.
          </p>

          {/* Legal IDs */}
          <div className="flex flex-col gap-1.5 mb-5">
            {[
              { label: 'GST',      value: COMPANY.gst },
              { label: 'IEC',      value: COMPANY.iec },
              { label: 'UDYAM',    value: COMPANY.udyam },
              { label: 'GPCB CCA', value: `${COMPANY.gpcbCca} (till ${COMPANY.gpcbValidity})` },
            ].map(({ label, value }) => (
              <span key={label} className="text-[0.62rem] sm:text-[0.65rem] text-silver-dark tracking-wide">
                {label}: <span className="text-silver">{value}</span>
              </span>
            ))}
          </div>

          {/* Contact */}
          <div className="flex flex-col gap-2">
            <a href={`tel:${COMPANY.phone}`}
               className="text-[0.72rem] sm:text-[0.75rem] text-silver-dark hover:text-gold transition-colors">
              📞 {COMPANY.phone}
            </a>
            <a href={`mailto:${COMPANY.email}`}
               className="text-[0.72rem] sm:text-[0.75rem] text-silver-dark hover:text-gold transition-colors">
              ✉️ {COMPANY.email}
            </a>
            <a href={`https://wa.me/${COMPANY.whatsapp}`} target="_blank" rel="noopener noreferrer"
               className="text-[0.72rem] sm:text-[0.75rem] text-silver-dark hover:text-gold transition-colors">
              💬 WhatsApp: {COMPANY.phone}
            </a>
          </div>
        </div>

        {/* Link Columns */}
        {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
          <div key={heading}>
            <h5 className="text-[0.6rem] sm:text-[0.62rem] tracking-[0.22em] uppercase
                            text-silver-dark font-medium mb-4">
              {heading}
            </h5>
            <ul className="flex flex-col gap-2 sm:gap-2.5">
              {links.map(({ label, href }) => (
                <li key={label}>
                  <Link href={href}
                        className="text-[0.76rem] sm:text-[0.8rem] text-silver hover:text-gold transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between
                      px-5 sm:px-8 lg:px-16 py-4 sm:py-5 gap-2 sm:gap-3">
        <p className="text-[0.65rem] sm:text-[0.68rem] text-silver-dark tracking-wide text-center sm:text-left">
          © {new Date().getFullYear()} King Chemical Industries. All rights reserved.
        </p>
        <p className="text-[0.65rem] sm:text-[0.68rem] text-silver-dark tracking-wide text-center sm:text-right">
          Plot No. 827/3, GIDC Estate, Jhagadia, Dist. Bharuch, Gujarat 393110
        </p>
      </div>
    </footer>
  )
}
