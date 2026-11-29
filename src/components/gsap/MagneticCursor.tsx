'use client'

import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export default function MagneticCursor() {
  const dotRef  = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    // Only enable on non-touch, non-mobile devices
    const isTouch = window.matchMedia('(hover: none)').matches
    const isMobile = window.innerWidth < 1024
    if (isTouch || isMobile || reduced) return
    setEnabled(true)
  }, [reduced])

  useEffect(() => {
    if (!enabled) return
    const dot  = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return

    let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0, animId: number

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX; mouseY = e.clientY
      dot.style.transform = `translate(${mouseX - 4}px, ${mouseY - 4}px)`
    }

    const onEnter = (e: MouseEvent) => {
      const target = e.currentTarget as HTMLElement
      ring.style.width = ring.style.height = '52px'
      ring.style.borderColor = 'rgba(184,168,130,0.8)'
      ring.style.backgroundColor = 'rgba(184,168,130,0.06)'
      import('gsap').then(({ gsap }) => {
        const rect = target.getBoundingClientRect()
        gsap.to(target, {
          x: (mouseX - (rect.left + rect.width / 2)) * 0.25,
          y: (mouseY - (rect.top  + rect.height / 2)) * 0.25,
          duration: 0.3, ease: 'power2.out',
        })
      })
    }

    const onLeave = (e: MouseEvent) => {
      const target = e.currentTarget as HTMLElement
      ring.style.width = ring.style.height = '32px'
      ring.style.borderColor = 'rgba(184,168,130,0.4)'
      ring.style.backgroundColor = 'transparent'
      import('gsap').then(({ gsap }) => {
        gsap.to(target, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' })
      })
    }

    const targets = document.querySelectorAll<HTMLElement>('a, button')
    targets.forEach((el) => {
      el.addEventListener('mouseenter', onEnter)
      el.addEventListener('mouseleave', onLeave)
    })
    window.addEventListener('mousemove', onMouseMove)

    function lerp() {
      animId = requestAnimationFrame(lerp)
      ringX += (mouseX - ringX) * 0.12
      ringY += (mouseY - ringY) * 0.12
      if (ring) ring.style.transform = `translate(${ringX - 16}px, ${ringY - 16}px)`
    }
    lerp()
    document.body.style.cursor = 'none'

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('mousemove', onMouseMove)
      targets.forEach((el) => {
        el.removeEventListener('mouseenter', onEnter)
        el.removeEventListener('mouseleave', onLeave)
      })
      document.body.style.cursor = ''
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <>
      <div ref={dotRef} className="fixed top-0 left-0 z-[9999] pointer-events-none mix-blend-difference"
           style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#629BB5', willChange: 'transform' }} />
      <div ref={ringRef} className="fixed top-0 left-0 z-[9998] pointer-events-none"
           style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid rgba(184,168,130,0.4)',
                    willChange: 'transform', transition: 'width .2s,height .2s,border-color .2s,background-color .2s' }} />
    </>
  )
}
