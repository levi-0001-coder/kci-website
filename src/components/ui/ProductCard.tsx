'use client'

import Link from 'next/link'
import { motion, useSpring } from 'framer-motion'
import { useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import type { Product } from '@/types'

interface ProductCardProps {
  product: Product
  index: number
}

const GRADE_LABELS: Record<string, string> = {
  pharma: 'Pharma',
  industrial: 'Industrial',
  vet: 'Veterinary',
  bespoke: 'Bespoke',
}

export default function ProductCard({ product, index }: ProductCardProps) {
  const shellRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const rotateX = useSpring(0, { stiffness: 160, damping: 22, mass: 0.7 })
  const rotateY = useSpring(0, { stiffness: 160, damping: 22, mass: 0.7 })
  const revealDelay = (index % 3) * 0.07

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType === 'touch' || !shellRef.current) return

    const rect = shellRef.current.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    rotateX.set(-y * 8)
    rotateY.set(x * 8)
  }

  const resetTilt = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  const gradeLabel = GRADE_LABELS[product.gradeType] ?? product.gradeType

  return (
    <motion.div
      ref={shellRef}
      className="h-full"
      initial={reduced ? false : { opacity: 0, y: 22 }}
      {...(reduced ? {} : { whileInView: { opacity: 1, y: 0 } })}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        opacity: { duration: 0.55, delay: revealDelay, ease: 'easeOut' },
        y: { duration: 0.65, delay: revealDelay, ease: [0.22, 1, 0.36, 1] },
      }}
    >
      <motion.div
        className="h-full"
        style={{
          rotateX,
          rotateY,
          transformPerspective: 1000,
          transformStyle: 'preserve-3d',
        }}
        {...(reduced ? {} : { whileHover: { y: -5, scale: 1.012, zIndex: 2 } })}
        transition={{ type: 'spring', stiffness: 280, damping: 24, mass: 0.7 }}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
      >
        <Link
          href={`/products/${product.id}`}
          className="group relative flex h-full flex-col
                     bg-warm-white border border-beige-mid
                     p-5 sm:p-6 overflow-hidden
                     hover:border-charcoal hover:shadow-[0_8px_32px_rgba(0,0,0,0.06)]
                     transition-[border-color,box-shadow] duration-300
                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
          aria-label={`${product.name} — ${gradeLabel} grade`}
        >
          <span className="inline-block self-start text-[0.55rem] tracking-[0.18em] uppercase
                           text-dark border border-gold/40 px-2 py-0.5 mb-4 font-medium">
            {gradeLabel}
          </span>

          <p className="text-[0.62rem] font-calibri text-silver-dark tracking-wide mb-2 font-mono">
            CAS {product.cas}
          </p>

          <h3 className="font-display text-[1.05rem] sm:text-[1.15rem] font-light text-dark
                         leading-snug mb-3 min-h-[2.75rem] group-hover:text-charcoal transition-colors">
            {product.name}
          </h3>

          <p className="text-[0.76rem] sm:text-[0.8rem] font-calibri text-text-muted leading-[1.7]
                        line-clamp-2 min-h-[2.75rem] mb-5">
            {product.description}
          </p>

          <div className="flex flex-wrap content-start items-start gap-1.5 min-h-[3.5rem] mb-5"
               aria-label="Applications">
            {product.applications.slice(0, 3).map((app) => (
              <span
                key={app}
                className="text-[0.58rem] tracking-[0.12em] uppercase bg-cream text-silver-dark
                           px-2 py-0.5 border border-beige-mid"
              >
                {app}
              </span>
            ))}
          </div>

          <div className="mt-auto flex items-center justify-between pt-4 border-t border-beige-mid">
            <span className="text-[0.65rem] tracking-[0.12em] uppercase text-charcoal
                             group-hover:text-dark transition-colors font-medium">
              View specifications
            </span>
            <span className="text-dark opacity-0 group-hover:opacity-100 transition-opacity duration-200
                             translate-x-0 group-hover:translate-x-1 transition-transform"
                  aria-hidden="true">
              →
            </span>
          </div>

          <span className="absolute left-0 top-0 bottom-0 w-0.5 bg-gold scale-y-0 origin-bottom
                           group-hover:scale-y-100 transition-transform duration-300"
                aria-hidden="true" />
        </Link>
      </motion.div>
    </motion.div>
  )
}
