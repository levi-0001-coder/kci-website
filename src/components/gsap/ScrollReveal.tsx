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

    import('gsap').then(({ gsap }) => {
      import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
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
        setReady(true)
      })
    })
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
