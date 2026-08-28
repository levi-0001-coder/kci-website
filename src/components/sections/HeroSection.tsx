'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { HERO_STATS, COMPANY, ALL_LICENSED_PRODUCTS } from '@/lib/data'
import AnimatedCounter from '@/components/anime/AnimatedCounter'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const HeroParticles = dynamic(() => import('@/components/three/HeroParticles'), { ssr: false })

export default function HeroSection() {
  const contentRef = useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = useState(false)
  const reduced = useReducedMotion()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (reduced) return

    let cancelled = false
    const heroEl = document.getElementById('hero')
    const revealSelector = '.hero-eyebrow, .hero-word, .hero-body, .hero-cta, .hero-stat'

    // Fail-safe: this whole section is opacity:0 until GSAP runs. If the
    // chunk fails or is slow to load, force everything visible instead of
    // leaving the hero (and effectively the whole above-the-fold page)
    // permanently blank.
    const failsafe = window.setTimeout(() => {
      if (cancelled || !heroEl) return
      heroEl.querySelectorAll<HTMLElement>(revealSelector).forEach((el) => { el.style.opacity = '1' })
    }, 2500)

    import('gsap')
      .then(({ gsap }) =>
        import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
          if (cancelled) return
          gsap.registerPlugin(ScrollTrigger)

          const tl = gsap.timeline({ delay: 0.2 })
          tl.fromTo('.hero-eyebrow', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' })
            .fromTo('.hero-word',    { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.0, ease: 'power3.out', stagger: 0.08 }, '-=0.4')
            .fromTo('.hero-body',    { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }, '-=0.5')
            .fromTo('.hero-cta',     { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', stagger: 0.1 }, '-=0.4')
            .fromTo('.hero-stat',    { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.12 }, '-=0.8')

          // Scroll parallax on content
          ScrollTrigger.create({
            trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1,
            onUpdate: (self) => {
              if (contentRef.current)
                gsap.set(contentRef.current, { y: self.progress * 60, opacity: 1 - self.progress * 0.5 })
            },
          })

          window.clearTimeout(failsafe)
        })
      )
      .catch(() => {
        // gsap (or ScrollTrigger) failed to load — reveal immediately.
        window.clearTimeout(failsafe)
        if (cancelled || !heroEl) return
        heroEl.querySelectorAll<HTMLElement>(revealSelector).forEach((el) => { el.style.opacity = '1' })
      })

    return () => {
      cancelled = true
      window.clearTimeout(failsafe)
    }
  }, [reduced])

  const titleLines: { text: string; italic?: boolean }[] = [
    { text: 'Experts in' },
    { text: 'Hydrogenation', italic: true },
    { text: '& Distillation' },
  ]

  return (
    <section
      id="hero"
      aria-label="King Chemical Industries — Hydrogenation and Distillation specialists"
      className="min-h-[100dvh] grid grid-cols-1 lg:grid-cols-2
                 items-center px-5 sm:px-8 lg:px-16
                 pt-[calc(60px+1.5rem)] sm:pt-[calc(68px+2rem)] lg:pt-[72px]
                 pb-12 sm:pb-16 lg:pb-0 relative overflow-hidden"
      style={{
        // Fallback color shows if /hero-refinery.png is missing (see SETUP.md)
        // so the section still reads as an intentional dark hero, not a broken image.
        backgroundColor: '#0A0A0A',
        backgroundImage: 'url(/hero-refinery.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center right',
        // NOTE: backgroundAttachment:'fixed' disabled — kills GPU compositing
        // on mobile and causes jank/CLS. Parallax is handled via GSAP ScrollTrigger.
      }}
    >
      <HeroParticles />
      <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/75 to-black/60
                      lg:bg-gradient-to-r lg:from-black lg:via-black/80 lg:via-40% lg:to-transparent pointer-events-none" />

      {/* Left — Copy */}
      <div ref={contentRef} className="relative z-10 py-6 lg:py-0 max-w-full lg:max-w-[580px]">
        <p className="hero-eyebrow section-tag mb-4 sm:mb-6 text-[0.62rem] sm:text-[0.68rem] text-cream"
           style={{ opacity: 0 }}>
          Est. {COMPANY.established} · Jhagadia GIDC, Bharuch
        </p>

        {/* Title — each word is a separate span for GSAP to animate */}
        <h1 className="font-display text-[2.4rem] xs:text-[2.7rem] sm:text-[3.2rem]
                       md:text-[3.6rem] lg:text-[3.8rem] xl:text-[4.2rem]
                       font-light leading-[1.18] tracking-[-0.01em] text-cream mb-5 sm:mb-6">
          {titleLines.map((line, li) => (
            <span key={li} className="block pb-[0.08em]">
              {line.text.split(' ').map((word, wi) => (
                <span
                  key={wi}
                  className={`hero-word inline-block mr-[0.22em] ${line.italic ? 'text-gold-light' : ''}`}
                  style={{ opacity: 0 }}
                >
                  {word}
                </span>
              ))}
            </span>
          ))}
        </h1>

        <p className="hero-body text-[0.92rem] sm:text-[0.98rem] font-calibri leading-[1.8] text-warm-white
                      max-w-full sm:max-w-[440px] mb-2 sm:mb-3"
           style={{ opacity: 0 }}>
          King Chemical Industries manufactures fine chemicals, pharmaceutical
          intermediates, and aromatic amines from our GPCB-certified facility
          at Jhagadia GIDC, Gujarat. {ALL_LICENSED_PRODUCTS.length} GPCB licensed products.
        </p>
        <p className="hero-body text-[0.74rem] sm:text-[0.8rem] font-calibri text-beige-mid mb-8 tracking-wide leading-relaxed"
           style={{ opacity: 0 }}>
          GPCB CCA: {COMPANY.gpcbCca} &nbsp;·&nbsp; IEC: {COMPANY.iec} &nbsp;·&nbsp; UDYAM: {COMPANY.udyam}
        </p>

        <div className="flex flex-col xs:flex-row flex-wrap items-start xs:items-center gap-3 sm:gap-5">
          <a href="#products" className="hero-cta btn-primary text-[0.68rem] sm:text-[0.72rem]"
             style={{ opacity: 0 }}>View Products</a>
          <a href="#contact"  className={
            scrolled
              ? 'hero-cta btn-ghost text-[0.68rem] sm:text-[0.72rem] text-charcoal hover:text-dark'
              : 'hero-cta btn-ghost text-[0.68rem] sm:text-[0.72rem] text-cream hover:text-warm-white'
          }
             style={{ opacity: 0 }}>Request a Quote</a>
        </div>

        {/* Mobile stats */}
        <div className="grid grid-cols-3 gap-3 mt-10 lg:hidden">
          {HERO_STATS.map((stat) => (
            <div key={stat.label}
                 className="hero-stat bg-dark/50 backdrop-blur-md border border-gold/30
                            px-3 py-4 text-center"
                 style={{ opacity: 0 }}>
              <p className="font-display text-[1.8rem] sm:text-[2.2rem] font-light text-cream leading-none mb-1">
                <AnimatedCounter value={stat.value} duration={1400} />
              </p>
              <p className="text-[0.55rem] sm:text-[0.6rem] tracking-[0.14em] uppercase
                             text-beige-mid leading-tight">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right — Desktop stats */}
      <div className="hidden lg:flex flex-col items-end gap-6 relative z-10 pl-16">
        {HERO_STATS.map((stat) => (
          <div key={stat.label}
               className="hero-stat bg-dark/40 backdrop-blur-md border border-gold/25
                          px-8 py-6 min-w-[200px] text-right shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
               style={{ opacity: 0 }}>
            <p className="font-display text-[2.8rem] font-light text-cream leading-none mb-1">
              <AnimatedCounter value={stat.value} duration={1600} />
            </p>
            <p className="text-[0.62rem] tracking-[0.18em] uppercase text-beige-mid">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
