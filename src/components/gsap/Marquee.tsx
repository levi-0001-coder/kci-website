'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface MarqueeProps {
  items:     string[]
  speed?:    number
  direction?: 'left' | 'right'
  className?: string
}

export default function Marquee({ items, speed = 40, direction = 'left', className }: MarqueeProps) {
  const trackRef  = useRef<HTMLDivElement>(null)
  const tweenRef  = useRef<{ pause: () => void; resume: () => void } | null>(null)
  const reduced   = useReducedMotion()

  useEffect(() => {
    if (reduced || !trackRef.current) return
    const track = trackRef.current

    import('gsap').then(({ gsap }) => {
      const totalWidth = track.scrollWidth / 2
      const dur        = totalWidth / speed

      const tween = gsap.to(track, {
        x:        direction === 'left' ? -totalWidth : totalWidth,
        duration: dur,
        ease:     'none',
        repeat:   -1,
        modifiers: {
          x: gsap.utils.unitize((x: number) => {
            const mod = Math.abs(totalWidth)
            return direction === 'left'
              ? ((parseFloat(x.toString()) % -mod) - mod) % -mod
              : ((parseFloat(x.toString()) % mod) + mod) % mod
          }),
        },
      })

      tweenRef.current = tween
    })
  }, [direction, items, reduced, speed])

  const doubled = [...items, ...items]

  return (
    <div
      className={`overflow-hidden ${className ?? ''}`}
      onMouseEnter={() => tweenRef.current?.pause()}
      onMouseLeave={() => tweenRef.current?.resume()}
    >
      <div ref={trackRef} className="flex whitespace-nowrap will-change-transform">
        {doubled.map((item, i) => (
          <span key={i} className="inline-flex items-center gap-3 sm:gap-4 px-4 sm:px-6
                                    text-[0.6rem] sm:text-[0.65rem] tracking-[0.18em] sm:tracking-[0.2em]
                                    uppercase text-silver-dark shrink-0 cursor-default
                                    hover:text-dark transition-colors">
            <span className="text-gold text-[0.5rem]" aria-hidden="true">◆</span>
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}
