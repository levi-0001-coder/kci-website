'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface ScrollRevealProps {
  children: React.ReactNode
  className?: string
  delay?: number
  y?: number
  duration?: number
  once?: boolean
}

// Fail-safe: if the animation library fails or is slow to load (network
// hiccup, blocked script, chunk-load error), force this element visible
// rather than leaving content permanently hidden behind opacity: 0.
const REVEAL_FAILSAFE_MS = 2500

export default function ScrollReveal({
  children,
  className,
  delay = 0,
  y = 32,
  duration = 0.85,
  once = true,
}: ScrollRevealProps) {
  const ref     = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (reduced) { setReady(true); return }
    const el = ref.current
    if (!el) return

    let cancelled = false
    const failsafe = window.setTimeout(() => {
      if (!cancelled) el.style.opacity = '1'
    }, REVEAL_FAILSAFE_MS)

    import('gsap')
      .then(({ gsap }) =>
        import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
          if (cancelled) return
          gsap.registerPlugin(ScrollTrigger)

          gsap.fromTo(
            el,
            { y, opacity: 0 },
            {
              y:       0,
              opacity: 1,
              duration,
              delay,
              ease:    'power3.out',
              scrollTrigger: {
                trigger: el,
                start:   'top 88%',
                once,
              },
            }
          )
          window.clearTimeout(failsafe)
          setReady(true)
        })
      )
      .catch(() => {
        // gsap (or ScrollTrigger) failed to load — reveal immediately
        // instead of leaving this section permanently invisible.
        window.clearTimeout(failsafe)
        if (!cancelled) el.style.opacity = '1'
        setReady(true)
      })

    return () => {
      cancelled = true
      window.clearTimeout(failsafe)
    }
  }, [delay, duration, once, reduced, y])

  return (
    <div
      ref={ref}
      className={cn(className)}
      style={reduced ? {} : { opacity: 0 }}
    >
      {children}
    </div>
  )
}
