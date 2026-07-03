'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface StaggerRevealProps {
  children: React.ReactNode
  className?: string
  childSelector?: string
  delay?: number
  stagger?: number
  y?: number
  duration?: number
}

export default function StaggerReveal({
  children,
  className,
  childSelector = '*',
  delay = 0,
  stagger = 80,
  y = 28,
  duration = 700,
}: StaggerRevealProps) {
  const ref     = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced || !ref.current) return
    const container = ref.current
    const targets = container.querySelectorAll<HTMLElement>(childSelector)

    // Set initial state
    targets.forEach((el) => {
      el.style.opacity   = '0'
      el.style.transform = `translateY(${y}px)`
    })

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()

        import('animejs').then(({ default: anime }) => {
          anime({
            targets,
            opacity:          1,
            translateY:       0,
            duration,
            delay:            anime.stagger(stagger, { start: delay }),
            easing:           'easeOutExpo',
          })
        })
      },
      { threshold: 0.1 }
    )

    observer.observe(container)
    return () => observer.disconnect()
  }, [childSelector, delay, duration, reduced, stagger, y])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
