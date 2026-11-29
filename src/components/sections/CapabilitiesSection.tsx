'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef } from 'react'
import { CAPABILITIES, FACILITY_SECTIONS } from '@/lib/data'
import AnimatedCounter from '@/components/anime/AnimatedCounter'
import ScrollReveal from '@/components/gsap/ScrollReveal'
import StaggerReveal from '@/components/anime/StaggerReveal'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const CapabilitiesWebGL = dynamic(() => import('@/components/three/CapabilitiesWebGL'), { ssr: false })

export default function CapabilitiesSection() {
  const listRef = useRef<HTMLUListElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced || !listRef.current) return
    import('gsap').then(({ gsap }) => {
      import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
        gsap.registerPlugin(ScrollTrigger)
        const items = listRef.current!.querySelectorAll('li')
        gsap.fromTo(items,
          { x: 30, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.09,
            scrollTrigger: { trigger: listRef.current, start: 'top 82%', once: true } }
        )
        const lines = listRef.current!.querySelectorAll<HTMLElement>('.cap-line')
        gsap.fromTo(lines,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.8, ease: 'power2.out', stagger: 0.09,
            scrollTrigger: { trigger: listRef.current, start: 'top 78%', once: true } }
        )
      })
    })
  }, [reduced])

  return (
    <section id="capabilities"
             className="bg-dark px-5 sm:px-8 lg:px-16 py-16 sm:py-20 lg:py-24
                        relative overflow-hidden min-h-[400px]">
      {/* WebGL — full section background, works on all devices via ResizeObserver */}
      <CapabilitiesWebGL />

      <div className="relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-start mb-16 sm:mb-20">

          {/* Left */}
          <ScrollReveal>
            <p className="section-tag mb-4 sm:mb-5" style={{ color: '#629BB5' }}>Manufacturing</p>
            <h2 className="font-display text-[2rem] sm:text-[2.4rem] lg:text-[2.8rem] font-light
                           leading-[1.1] text-cream mb-4 sm:mb-5">
              End-to-End Chemical<br />Manufacturing
            </h2>
            <p className="text-[0.9rem] sm:text-[0.96rem] font-calibri leading-[1.85] text-silver-dark max-w-[420px]">
              Our Jhagadia GIDC facility combines modern hydrogenation and distillation
              engineering with rigorous quality systems — delivering consistent,
              scalable supply globally.
            </p>

            <div className="mt-10 sm:mt-12 pt-6 sm:pt-8 border-t border-white/[0.08]
                            grid grid-cols-3 gap-4 sm:gap-6">
              {[
                { value: '25+', label: 'Years Expertise' },
                { value: '42',  label: 'Licensed Products' },
                { value: '3',   label: 'Hydrogenators' },
              ].map(({ value, label }) => (
                <div key={label}>
                  <p className="font-display text-[1.8rem] sm:text-[2.2rem] font-light
                                text-gold-light leading-none mb-1">
                    <AnimatedCounter value={value} duration={1400} />
                  </p>
                  <p className="text-[0.55rem] sm:text-[0.6rem] tracking-[0.16em] uppercase
                                text-silver-dark leading-tight">{label}</p>
                </div>
              ))}
            </div>
          </ScrollReveal>

          {/* Right — Capability List */}
          <ul ref={listRef} className="mt-2">
            {CAPABILITIES.map((cap) => (
              <li key={cap.id} className="flex gap-4 sm:gap-6 py-5 sm:py-6
                                          border-b border-white/[0.07] last:border-b-0">
                <span className="font-display text-[0.95rem] sm:text-[1.05rem] text-cream
                                  min-w-[28px] sm:min-w-[32px] mt-0.5">
                  {cap.number}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 sm:gap-3 mb-1.5">
                    <p className="text-[0.88rem] sm:text-[0.92rem] font-calibri font-semibold text-cream tracking-wide shrink-0">
                      {cap.title}
                    </p>
                    <div className="cap-line flex-1 h-px bg-gold/20 origin-left hidden sm:block"
                         style={{ transform: 'scaleX(0)' }} />
                  </div>
                  <p className="text-[0.8rem] sm:text-[0.85rem] font-calibri text-silver-dark leading-[1.75]">
                    {cap.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Facility Equipment */}
        <div className="border-t border-white/[0.06] pt-10 sm:pt-14">
          <ScrollReveal>
            <p className="text-[0.62rem] sm:text-[0.65rem] tracking-[0.22em] uppercase text-silver-dark mb-6 sm:mb-8">
              Facility Equipment
            </p>
          </ScrollReveal>
          <StaggerReveal
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
            childSelector=".facility-card"
            stagger={80}
            y={24}
          >
            {FACILITY_SECTIONS.map((section) => (
              <div key={section.title}
                   className="facility-card border border-white/[0.08] p-4 sm:p-5
                               hover:border-gold/30 transition-colors duration-300">
                <h4 className="text-[0.68rem] sm:text-[0.72rem] tracking-[0.14em] uppercase
                               text-silver mb-3 sm:mb-4 font-medium">
                  {section.title}
                </h4>
                <ul className="flex flex-col gap-1.5 sm:gap-2">
                  {section.items.map((item) => (
                    <li key={item} className="text-[0.72rem] sm:text-[0.75rem] text-silver-dark
                                              leading-relaxed flex gap-2">
                      <span className="text-gold mt-0.5 shrink-0" aria-hidden="true">—</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </StaggerReveal>
        </div>
      </div>
    </section>
  )
}
