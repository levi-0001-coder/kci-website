'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
    })

    ;(window as unknown as Record<string, unknown>).__lenis = lenis

    // Try to sync with GSAP ticker, fallback to rAF
    import('gsap').then(({ gsap }) => {
      gsap.ticker.add((time) => lenis.raf(time * 1000))
      gsap.ticker.lagSmoothing(0, 0)
    }).catch(() => {
      function raf(time: number) { lenis.raf(time); requestAnimationFrame(raf) }
      requestAnimationFrame(raf)
    })

    return () => lenis.destroy()
  }, [])

  return <>{children}</>
}
