'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface SplitTextRevealProps {
  children: string
  as?: keyof Pick<JSX.IntrinsicElements, 'h1'|'h2'|'h3'|'h4'|'h5'|'h6'|'p'|'div'|'span'>
  className?: string
  delay?: number
  stagger?: number
  y?: number
}

export default function SplitTextReveal({
  children,
  as: Tag = 'h1',
  className = '',
  delay = 0,
  stagger = 0.06,
  y = 40,
}: SplitTextRevealProps) {
  const ref     = useRef<HTMLHeadingElement | HTMLParagraphElement | HTMLDivElement | HTMLSpanElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced || !ref.current) return

    const el = ref.current
    const words = children.split(' ')

    // Wrap each word in a span with overflow hidden container
    el.innerHTML = words
      .map(
        (word) =>
          `<span style="display:inline-block;overflow:hidden;vertical-align:bottom;margin-right:0.25em">` +
          `<span class="split-word" style="display:inline-block;transform:translateY(${y}px);opacity:0">${word}</span>` +
          `</span>`
      )
      .join('')

    const wordEls = el.querySelectorAll<HTMLElement>('.split-word')

    import('gsap').then(({ gsap }) => {
      import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
        gsap.registerPlugin(ScrollTrigger)

        gsap.to(wordEls, {
          y:          0,
          opacity:    1,
          duration:   0.9,
          ease:       'power3.out',
          stagger,
          delay,
          scrollTrigger: {
            trigger: el,
            start:   'top 85%',
            once:    true,
          },
        })
      })
    })
  }, [children, delay, stagger, y, reduced])

  if (reduced) {
    return <Tag ref={ref as React.RefObject<HTMLHeadingElement>} className={className}>{children}</Tag>
  }

  // @ts-expect-error dynamic tag
  return <Tag ref={ref} className={className} suppressHydrationWarning />
}
