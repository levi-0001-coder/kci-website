'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export default function PageTransition() {
  const curtainRef = useRef<HTMLDivElement>(null)
  const logoRef    = useRef<HTMLDivElement>(null)
  const reduced    = useReducedMotion()

  useEffect(() => {
    if (reduced) {
      if (curtainRef.current) curtainRef.current.style.display = 'none'
      return
    }

    const curtain = curtainRef.current
    const logo    = logoRef.current
    if (!curtain || !logo) return

    // Fail-safe: this curtain sits at z-[9999] over the entire viewport.
    // If gsap fails or is slow to load, never let it block the site
    // indefinitely — force it away after a bounded wait.
    const failsafe = window.setTimeout(() => {
      curtain.style.display = 'none'
    }, 3500)

    import('gsap')
      .then(({ gsap }) => {
        const tl = gsap.timeline({
          onComplete: () => window.clearTimeout(failsafe),
        })

        // Logo fades in
        tl.fromTo(logo,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }
        )
        // Hold
        .to(logo, { opacity: 0, y: -12, duration: 0.4, ease: 'power3.in' }, '+=0.5')
        // Curtain wipes up
        .to(curtain, {
          yPercent: -100,
          duration: 0.8,
          ease: 'power4.inOut',
        }, '-=0.1')
        // Remove from DOM after animation
        .call(() => { curtain.style.display = 'none' })
      })
      .catch(() => {
        // gsap failed to load — don't leave the whole site hidden.
        window.clearTimeout(failsafe)
        curtain.style.display = 'none'
      })

    return () => window.clearTimeout(failsafe)
  }, [reduced])

  if (reduced) return null

  return (
    <div
      ref={curtainRef}
      className="fixed inset-0 z-[9999] bg-[#0A0A0A] flex items-center justify-center px-6"
      style={{
        willChange: 'transform',
        // Use dynamic viewport height — fills correctly on mobile even with browser chrome
        height: '100dvh',
        // Respect notch/home indicator
        paddingTop:    'env(safe-area-inset-top, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        paddingLeft:   'max(1.5rem, env(safe-area-inset-left, 0px))',
        paddingRight:  'max(1.5rem, env(safe-area-inset-right, 0px))',
      }}
    >
      <div ref={logoRef} style={{ opacity: 0 }} className="text-center w-full">
        <p className="font-display text-[1.1rem] xs:text-[1.25rem] sm:text-[1.4rem]
                       font-light tracking-[0.14em] sm:tracking-[0.18em] uppercase text-cream
                       leading-snug">
          King <span className="text-gold-light italic">Chemical</span> Industries
        </p>
        <p className="text-[0.55rem] sm:text-[0.6rem] tracking-[0.22em] sm:tracking-[0.28em]
                       uppercase text-silver-dark text-center mt-2 sm:mt-3">
          Jhagadia GIDC · Bharuch · Gujarat
        </p>
        {/* Loading bar */}
        <div className="mt-6 sm:mt-8 mx-auto w-16 sm:w-20 h-px bg-white/10 overflow-hidden">
          <div className="h-full bg-gold animate-[loadbar_1.4s_ease-in-out_forwards]" />
        </div>
      </div>
    </div>
  )
}
