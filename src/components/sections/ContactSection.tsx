'use client'

import ScrollReveal from '@/components/gsap/ScrollReveal'
import RfqForm from '@/components/ui/RfqForm'
import { COMPANY } from '@/lib/data'

export default function ContactSection() {
  return (
    <section id="contact" aria-label="Contact and request for quotation"
             className="bg-cream grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-24
                        items-start px-5 sm:px-8 lg:px-16 py-16 sm:py-20 lg:py-24">
      <ScrollReveal>
        <p className="section-tag mb-4 sm:mb-5">Get In Touch</p>
        <h2 className="font-display text-[2rem] sm:text-[2.4rem] lg:text-[2.8rem] font-light
                       leading-[1.1] text-dark mb-4 sm:mb-5">
          Request a Quote<br />or Sample
        </h2>
        <p className="text-[0.9rem] sm:text-[0.98rem] font-calibri leading-[1.85] text-text-muted
                      max-w-full sm:max-w-[480px] mb-8 sm:mb-10">
          Our technical team responds within one business day. We accommodate
          bulk orders, custom grades, trial samples, and R&D quantities for
          qualified buyers worldwide.
        </p>

        {/* Contact Details */}
        <div className="flex flex-col gap-4 sm:gap-5">
          {[
            { icon: 'location', label: 'Address',         value: COMPANY.fullAddress, href: undefined },
            { icon: 'email',    label: 'Email',            value: COMPANY.email,       href: `mailto:${COMPANY.email}` },
            { icon: 'phone',    label: 'Phone / WhatsApp', value: COMPANY.phone,       href: `tel:${COMPANY.phone}` },
          ].map(({ icon, label, value, href }) => (
            <div key={label} className="flex gap-3 sm:gap-4">
              <span className="shrink-0 mt-1 text-gold" aria-hidden="true">
                {icon === 'location' && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>}
                {icon === 'email'    && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>}
                {icon === 'phone'    && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.37 2 2 0 0 1 3.59 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.56a16 16 0 0 0 6.29 6.29l.87-.87a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>}
              </span>
              <div className="min-w-0">
                <p className="text-[0.6rem] sm:text-[0.65rem] font-calibri tracking-[0.16em] uppercase text-silver-dark mb-0.5">
                  {label}
                </p>
                {href
                  ? <a href={href} className="text-[0.85rem] sm:text-[0.9rem] font-calibri text-charcoal
                                               hover:text-dark transition-colors break-all">
                      {value}
                    </a>
                  : <p className="text-[0.85rem] sm:text-[0.9rem] font-calibri text-charcoal leading-relaxed">
                      {value}
                    </p>
                }
              </div>
            </div>
          ))}
        </div>

        {/* Legal IDs */}
        <div className="mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-beige-mid">
          <p className="text-[0.58rem] sm:text-[0.6rem] tracking-[0.18em] uppercase
                         text-silver-dark mb-3 sm:mb-4">
            Legal &amp; Regulatory
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'GST',      value: COMPANY.gst },
              { label: 'IEC',      value: COMPANY.iec },
              { label: 'UDYAM',    value: COMPANY.udyam },
              { label: 'GPCB CCA', value: COMPANY.gpcbCca },
            ].map(({ label, value }) => (
              <div key={label} className="bg-beige px-3 py-2">
                <p className="text-[0.6rem] sm:text-[0.65rem] font-calibri uppercase tracking-wide text-silver-dark">
                  {label}
                </p>
                <p className="text-[0.75rem] sm:text-[0.8rem] font-calibri text-charcoal font-semibold break-all">
                  {value}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Google Maps */}
        <div className="mt-8 sm:mt-10 border border-beige-mid overflow-hidden">
          <p className="text-[0.58rem] sm:text-[0.6rem] tracking-[0.16em] uppercase text-silver-dark
                         px-4 py-2 sm:py-2.5 bg-beige border-b border-beige-mid">
            Factory Location — Jhagadia GIDC, Bharuch
          </p>
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14858.96!2d73.012!3d21.619!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395f8b8eda9ee2b9%3A0xb55f91a3a86dcf9e!2sGIDC+Jhagadia!5e0!3m2!1sen!2sin!4v1"
            width="100%"
            height="200"
            style={{ border: 0, display: 'block' }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="King Chemical Industries — GIDC Estate Jhagadia, Bharuch"
          />
        </div>

        <p className="text-[0.72rem] sm:text-[0.75rem] text-text-muted leading-relaxed mt-6 sm:mt-8">
          All enquiries treated with strict confidentiality. CoA, MSDS, and regulatory
          documentation provided upon request.
        </p>
      </ScrollReveal>

      {/* RFQ Form */}
      <ScrollReveal delay={0.15}>
        <RfqForm />
      </ScrollReveal>
    </section>
  )
}
