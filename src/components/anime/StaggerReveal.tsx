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
// Fail-safe: if animejs fails or is slow to load, force these elements
 // visible rather than leaving them permanently hidden at opacity: 0.
const REVEAL_FAILSAFE_MS = 2500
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
    let cancelled = false
     let failsafe: number | undefined

     const reveal = () => {
       if (cancelled) return
       targets.forEach((el) => {
         el.style.opacity   = '1'
         el.style.transform = ''
       })
     }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()

      failsafe = window.setTimeout(reveal, REVEAL_FAILSAFE_MS)

         import('animejs')
           .then(({ default: anime }) => {
             if (cancelled) return
             window.clearTimeout(failsafe)
             anime({
               targets, opacity: 1, translateY: 0, duration,
               delay: anime.stagger(stagger, { start: delay }),
               easing: 'easeOutExpo',
             })
           })
           .catch(() => {
             window.clearTimeout(failsafe)
             reveal()
           })  
      },
      { threshold: 0.1 }
    )

    observer.observe(container)
    return () => {
       cancelled = true
       observer.disconnect()
       window.clearTimeout(failsafe)
     }
  }, [childSelector, delay, duration, reduced, stagger, y])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
