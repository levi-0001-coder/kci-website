'use client'

import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface AnimatedCounterProps {
  value: string        // e.g. "25+", "42", "99%"
  className?: string
  duration?: number
}

export default function AnimatedCounter({ value, className, duration = 1800 }: AnimatedCounterProps) {
  const ref     = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()

  // Parse numeric part + suffix
  const numMatch = value.match(/^(\d+)(.*)$/)
  const target   = numMatch?.[1] ? parseInt(numMatch[1], 10) : 0
  const suffix   = numMatch ? numMatch[2] : value

  useEffect(() => {
    if (reduced || !ref.current || target === 0) return
    const el = ref.current

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()

        import('animejs').then(({ default: anime }) => {
          const obj = { val: 0 }
          anime({
            targets:  obj,
            val:      target,
            duration,
            round:    1,
            easing:   'easeOutExpo',
            update:   () => { el.textContent = `${obj.val}${suffix}` },
          })
        })
      },
      { threshold: 0.5 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [target, suffix, duration, reduced])

  return (
    <span ref={ref} className={className}>
      {reduced ? value : `0${suffix}`}
    </span>
  )
}
