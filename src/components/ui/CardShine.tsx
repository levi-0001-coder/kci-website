'use client'

import { useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface CardShineProps {
  children: React.ReactNode
  className?: string
}

export default function CardShine({ children, className }: CardShineProps) {
  const cardRef  = useRef<HTMLDivElement>(null)
  const shineRef = useRef<HTMLDivElement>(null)
  const reduced  = useReducedMotion()

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !cardRef.current || !shineRef.current) return
    const card  = cardRef.current
    const shine = shineRef.current
    const rect  = card.getBoundingClientRect()
    const x     = ((e.clientX - rect.left) / rect.width)  * 100
    const y     = ((e.clientY - rect.top)  / rect.height) * 100
    shine.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(184,168,130,0.12) 0%, transparent 60%)`
    shine.style.opacity    = '1'
  }

  const handleMouseLeave = () => {
    if (!shineRef.current) return
    shineRef.current.style.opacity = '0'
  }

  return (
    <div
      ref={cardRef}
      className={`relative overflow-hidden ${className ?? ''}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Shine overlay */}
      <div
        ref={shineRef}
        className="absolute inset-0 pointer-events-none z-10 transition-opacity duration-300"
        style={{ opacity: 0 }}
      />
      {children}
    </div>
  )
}
