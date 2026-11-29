'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef } from 'react'
import { COMPANY } from '@/lib/data'
import ScrollReveal from '@/components/gsap/ScrollReveal'
import StaggerReveal from '@/components/anime/StaggerReveal'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const AboutShader = dynamic(() => import('@/components/three/AboutShader'), { ssr: false })

const FEATURES = [
  { title: 'Hydrogenation',   body: 'Nitro-to-Amino, Ring Hydrogenation, Condensation' },
  { title: 'Distillation',    body: '3 columns, high-purity separation' },
  { title: 'PLC Automation',  body: 'Automated process control & monitoring' },
  { title: 'R&D Capability',  body: '2L autoclave, pilot scale development' },
  { title: 'IEC Certified',   body: 'Export code AAWFK8955A — global shipping' },
  { title: 'GPCB Compliant',  body: 'CCA AWH-146728, ZLD, CEMS installed' },
]

export default function AboutSection() {
  const blockRef = useRef<HTMLDivElement>(null)
  const reduced  = useReducedMotion()

  useEffect(() => {
    if (reduced || !blockRef.current) return
    const el = blockRef.current
    import('gsap').then(({ gsap }) => {
      import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
        gsap.registerPlugin(ScrollTrigger)
        gsap.fromTo(el,
          { clipPath: 'inset(100% 0 0 0)' },
          { clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'power4.out',
            scrollTrigger: { trigger: el, start: 'top 82%', once: true } }
        )
        gsap.to(el, { y: -10, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.5 })
      })
    })
  }, [reduced])

  return (
    <section
      id="about"
      className="bg-warm-white grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-24
                 items-center px-5 sm:px-8 lg:px-16 py-16 sm:py-20 lg:py-24
                 relative overflow-hidden"
    >
      <AboutShader />

      {/* Visual Block — simplified on mobile */}
      <div
        ref={blockRef}
        className="relative h-[280px] sm:h-[360px] lg:h-[440px] order-2 lg:order-1 z-10 mx-2 sm:mx-0"
      >
        <div className="absolute inset-0 right-8 sm:right-12 bottom-8 sm:bottom-12
                        bg-cream/80 backdrop-blur-sm border border-silver/20" />
        {/* ISO badge */}
        <div className="absolute bottom-0 right-0 w-[150px] sm:w-[190px] h-[110px] sm:h-[140px]
                        bg-dark flex flex-col justify-center px-4 sm:px-6">
          <p className="font-display text-[1.5rem] sm:text-[1.9rem] font-light text-cream leading-none">GPCB</p>
          <span className="text-[0.55rem] sm:text-[0.6rem] tracking-[0.16em] uppercase text-silver mt-1 block">CCA Certified</span>
          <span className="text-[0.52rem] sm:text-[0.55rem] text-silver-dark mt-0.5">Valid till 31/08/2028</span>
        </div>
        {/* Location tag */}
        <div className="absolute top-5 sm:top-8 left-5 sm:left-8 border border-beige-mid
                        bg-cream/90 backdrop-blur-sm px-3 py-2">
          <span className="text-[0.58rem] sm:text-[0.62rem] tracking-[0.14em] uppercase text-silver-dark">
            Jhagadia GIDC, Bharuch
          </span>
        </div>
        {/* Vision card — hidden on very small screens */}
        <div className="hidden sm:block absolute top-[4.5rem] left-5 sm:left-8 right-16 sm:right-20
                        bg-warm-white/90 backdrop-blur-sm border border-beige-mid px-3 sm:px-4 py-2 sm:py-3">
          <p className="text-[0.6rem] sm:text-[0.65rem] tracking-[0.1em] uppercase text-silver-dark font-medium mb-1">Vision</p>
          <p className="text-[0.72rem] sm:text-[0.8rem] font-calibri text-charcoal leading-relaxed line-clamp-2">{COMPANY.vision}</p>
        </div>
      </div>

      {/* Content */}
      <div className="order-1 lg:order-2 relative z-10">
        <ScrollReveal>
          <p className="section-tag mb-4 sm:mb-5">About KCI</p>
          <h2 className="font-display text-[2rem] sm:text-[2.4rem] lg:text-[2.8rem] font-light
                         leading-[1.1] text-dark mb-4 sm:mb-5">
            Specialised in<br />Hydrogenation &<br />Distillation
          </h2>
          <p className="text-[0.88rem] sm:text-[0.95rem] font-calibri leading-[1.8] text-text-muted mb-3">
            GPCB-certified manufacturer of fine chemicals and pharmaceutical intermediates,
            operating from Plot No. 827/3, GIDC Estate, Jhagadia, Dist. Bharuch, Gujarat.
          </p>
          <p className="text-[0.85rem] sm:text-[0.92rem] font-calibri leading-[1.8] text-text-muted mb-8 sm:mb-10">
            25+ years of team expertise in Hydrogenation and Distillation — producing
            chemicals for pharma, agrochemicals, polymers, surfactants, pigments and dyes.
          </p>
        </ScrollReveal>

        <StaggerReveal
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          childSelector=".feature-item"
          stagger={70}
          y={20}
        >
          {FEATURES.map((f) => (
            <div key={f.title} className="feature-item pl-4 border-l-2 border-beige-mid">
              <strong className="block text-[0.82rem] sm:text-[0.88rem] font-calibri font-semibold tracking-wide text-dark mb-1">
                {f.title}
              </strong>
              <span className="text-[0.76rem] sm:text-[0.82rem] font-calibri text-text-muted">{f.body}</span>
            </div>
          ))}
        </StaggerReveal>
      </div>
    </section>
  )
}
