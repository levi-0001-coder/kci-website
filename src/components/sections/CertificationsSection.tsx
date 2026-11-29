'use client'

import { useEffect, useRef } from 'react'
import { CERTIFICATIONS } from '@/lib/data'
import ScrollReveal from '@/components/gsap/ScrollReveal'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export default function CertificationsSection() {
  const badgesRef = useRef<HTMLDivElement>(null)
  const reduced   = useReducedMotion()

  useEffect(() => {
    if (reduced || !badgesRef.current) return
    const badges = badgesRef.current.querySelectorAll<HTMLElement>('.cert-badge')
    badges.forEach((b) => { b.style.opacity = '0'; b.style.transform = 'scale(0.7) translateY(20px)' })

    import('animejs').then(({ default: anime }) => {
      const observer = new IntersectionObserver((entries) => {
        const entry = entries[0]
        if (!entry?.isIntersecting) return
        observer.disconnect()
        anime({
          targets: badges, opacity: 1, scale: 1, translateY: 0,
          duration: 700, delay: anime.stagger(80), easing: 'easeOutElastic(1, 0.6)',
        })
        const circles = badgesRef.current!.querySelectorAll<SVGCircleElement>('.cert-ring')
        anime({
          targets: circles, strokeDashoffset: [anime.setDashoffset, 0],
          duration: 1200, delay: anime.stagger(100, { start: 200 }), easing: 'easeInOutSine',
        })
      }, { threshold: 0.25 })
      observer.observe(badgesRef.current!)
    })
  }, [reduced])

  return (
    <section id="certifications" aria-label="Certifications and regulatory compliance" className="bg-warm-white px-5 sm:px-8 lg:px-16 py-16 sm:py-20 lg:py-24">
      <ScrollReveal className="text-center mb-10 sm:mb-14">
        <p className="section-tag justify-center mb-4 sm:mb-5">Regulatory Compliance</p>
        <h2 className="font-display text-[2rem] sm:text-[2.4rem] lg:text-[2.8rem] font-light
                       text-dark text-center mb-3">
          Certified &amp; Compliant
        </h2>
        <p className="text-[0.88rem] sm:text-[0.92rem] font-calibri text-text-muted max-w-md mx-auto">
          Every certificate is active and independently verifiable.
        </p>
      </ScrollReveal>

      <div ref={badgesRef}
           className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-10 sm:mb-14">
        {CERTIFICATIONS.map((cert) => (
          <div key={cert.id}
               className="cert-badge border border-beige-mid bg-cream p-4 sm:p-5 flex flex-col
                          items-center text-center hover:border-gold transition-colors group">
            <div className="relative w-12 h-12 sm:w-16 sm:h-16 mb-2 sm:mb-3">
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 64 64">
                <circle className="cert-ring" cx="32" cy="32" r="28" fill="none"
                  stroke="#629BB5" strokeWidth="1" strokeDasharray="175.93"
                  strokeDashoffset="175.93" strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center
                              font-display text-[0.72rem] sm:text-[0.82rem] font-medium
                              text-charcoal group-hover:text-dark transition-colors">
                {cert.code}
              </div>
            </div>
            <span className="text-[0.65rem] sm:text-[0.72rem] font-calibri tracking-[0.1em] uppercase
                             text-charcoal font-semibold mb-1">
              {cert.label}
            </span>
            <span className="text-[0.58rem] sm:text-[0.65rem] font-calibri text-silver-dark break-all">
              {cert.detail}
            </span>
          </div>
        ))}
      </div>

      {/* Compliance Banner */}
      <ScrollReveal delay={0.2}>
        <div className="border border-beige-mid bg-cream px-5 sm:px-8 py-5 sm:py-6
                        flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-5">
          <div>
            <p className="text-[0.78rem] sm:text-[0.8rem] font-medium text-dark mb-1">
              GPCB Consolidated Consent &amp; Authorization
            </p>
            <p className="text-[0.74rem] sm:text-[0.78rem] text-text-muted leading-relaxed max-w-lg">
              CCA No. AWH-146728 — valid till 31/08/2028. ZLD compliant. CEMS linked to GPCB
              server. Environment Clearance: SEIAA/GJ/IND3/458414.
            </p>
          </div>
          <a href="#contact" className="btn-outline shrink-0 text-[0.68rem] sm:text-[0.72rem]">
            Request Compliance Docs
          </a>
        </div>
      </ScrollReveal>
    </section>
  )
}
