'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion }  from '@/hooks/useReducedMotion'

export default function ScrollProgressBar() {
  const barRef  = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced || !barRef.current) return
    const bar = barRef.current
    let ticking = false

    const update = () => {
      const scrolled  = window.scrollY
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      const pct       = maxScroll > 0 ? Math.min((scrolled / maxScroll) * 100, 100) : 0
      // Use transform instead of width — avoids layout reflow
      bar.style.transform = `scaleX(${pct / 100})`
      ticking = false
    }

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(update)
        ticking = true
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    update() // initialise on mount
    return () => window.removeEventListener('scroll', onScroll)
  }, [reduced])

  if (reduced) return null

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[9997] h-[2px] pointer-events-none"
      aria-hidden="true"
    >
      <div
        ref={barRef}
        className="h-full w-full bg-gold origin-left"
        style={{ transform: 'scaleX(0)', willChange: 'transform' }}
      />
    </div>
  )
}
