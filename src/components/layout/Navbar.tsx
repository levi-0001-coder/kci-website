'use client'

import Link  from 'next/link'
import { useState, useEffect, useCallback, useRef } from 'react'
import { COMPANY } from '@/lib/data'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const NAV_LINKS = [
  { href: '#about',          label: 'About'          },
  { href: '#capabilities',   label: 'Capabilities'   },
  { href: '#products',       label: 'Products'       },
  { href: '#certifications', label: 'Certifications' },
  { href: '#contact',        label: 'Contact'        },
] as const

export default function Navbar() {
  const [scrolled,      setScrolled]      = useState(false)
  const [menuOpen,      setMenuOpen]      = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const menuPanelRef = useRef<HTMLDivElement>(null)
  const reduced      = useReducedMotion()

  // ── Scroll: header bg + active section ───────────────────────────────────
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40)
      const sections = NAV_LINKS.map(l => l.href.slice(1))
      let current = ''
      for (const id of sections) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= 120) current = id
      }
      setActiveSection(current)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // ── GSAP mobile menu animation ────────────────────────────────────────────
  useEffect(() => {
    const panel = menuPanelRef.current
    if (!panel || reduced) return

    if (menuOpen) {
      // Make visible first so GSAP can animate it
      panel.style.visibility = 'visible'
      panel.style.pointerEvents = 'auto'

      import('gsap').then(({ gsap }) => {
        // Curtain slide-down from behind the header
        gsap.fromTo(
          panel,
          { yPercent: -6, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.38, ease: 'power3.out' },
        )
        // Stagger each nav item in
        gsap.fromTo(
          panel.querySelectorAll('.menu-item'),
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.28, ease: 'power2.out', stagger: 0.045, delay: 0.08 },
        )
      })
    } else {
      import('gsap').then(({ gsap }) => {
        gsap.to(panel, {
          opacity:   0,
          yPercent: -4,
          duration:  0.22,
          ease:     'power2.in',
          onComplete() {
            panel.style.visibility   = 'hidden'
            panel.style.pointerEvents = 'none'
            // Reset item transforms for next open
            gsap.set(panel.querySelectorAll('.menu-item'), { clearProps: 'all' })
          },
        })
      })
    }
  }, [menuOpen, reduced])

  // ── Escape key closes menu ────────────────────────────────────────────────
  useEffect(() => {
    if (!menuOpen) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [menuOpen])

  // ── Body scroll lock ──────────────────────────────────────────────────────
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  // ── Lenis-aware section scroll ────────────────────────────────────────────
  const handleNavClick = useCallback((href: string) => {
    setMenuOpen(false)
    const lenis = (window as unknown as Record<string, unknown>).__lenis as {
      scrollTo?: (target: string, opts?: object) => void
    } | undefined
    if (lenis?.scrollTo) {
      lenis.scrollTo(href, { offset: -80, duration: 1.2 })
    }
  }, [])

  return (
    <>
      {/* Skip to content — screen reader / keyboard */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999]
                   focus:bg-dark focus:text-warm-white focus:px-4 focus:py-2 focus:text-sm
                   focus:font-medium focus:tracking-wide"
      >
        Skip to content
      </a>

      <header
        role="banner"
        className={`fixed top-0 left-0 right-0 z-[999] transition-all duration-300
                    ${scrolled
                      ? 'bg-warm-white/95 backdrop-blur-md border-b border-beige-mid shadow-[0_1px_12px_rgba(0,0,0,0.04)]'
                      : 'bg-transparent'}`}
      >
        <nav
          aria-label="Main navigation"
          className="max-w-[1440px] mx-auto flex items-center justify-between
                     px-5 sm:px-8 lg:px-16 h-16 sm:h-18"
        >
          {/* Logo */}
          <Link
            href="/"
            aria-label={`${COMPANY.name} — home`}
            className="flex items-center gap-3 group"
          >
            <span className="font-display text-[1.1rem] sm:text-[1.2rem] font-light tracking-[0.06em]
                             text-dark group-hover:text-charcoal transition-colors">
              KCI
            </span>
            <span className="hidden xs:block w-px h-5 bg-beige-mid" aria-hidden="true" />
            <span className="hidden xs:block text-[0.55rem] tracking-[0.2em] uppercase text-silver-dark
                             font-medium leading-tight max-w-[120px]">
              King Chemical<br/>Industries
            </span>
          </Link>

          {/* Desktop nav */}
          <ul className="hidden lg:flex items-center gap-8 xl:gap-10" role="list">
            {NAV_LINKS.map(({ href, label }) => {
              const id       = href.slice(1)
              const isActive = activeSection === id
              return (
                <li key={href}>
                  <a
                    href={href}
                    onClick={(e) => { e.preventDefault(); handleNavClick(href) }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`text-[0.65rem] tracking-[0.18em] uppercase transition-colors duration-200
                                relative pb-0.5 font-medium
                                ${isActive
                                  ? 'text-dark after:absolute after:bottom-0 after:left-0 after:right-0 after:h-px after:bg-gold'
                                  : 'text-charcoal hover:text-dark'}`}
                  >
                    {label}
                  </a>
                </li>
              )
            })}
          </ul>

          {/* CTA + Mobile toggle */}
          <div className="flex items-center gap-4">
            <a
              href="#contact"
              onClick={(e) => { e.preventDefault(); handleNavClick('#contact') }}
              className="hidden sm:inline-flex btn-outline text-[0.62rem] py-2 px-4 sm:px-5"
              aria-label="Request a quote"
            >
              Get Quote
            </a>

            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(o => !o)}
              className="lg:hidden flex flex-col gap-1.5 p-2 -mr-2 min-w-[44px] min-h-[44px]
                         items-center justify-center"
            >
              <span className={`block w-5 h-px bg-dark transition-all duration-200
                                ${menuOpen ? 'translate-y-[5px] rotate-45' : ''}`} />
              <span className={`block w-5 h-px bg-dark transition-all duration-200
                                ${menuOpen ? 'opacity-0' : ''}`} />
              <span className={`block w-5 h-px bg-dark transition-all duration-200
                                ${menuOpen ? '-translate-y-[5px] -rotate-45' : ''}`} />
            </button>
          </div>
        </nav>

        {/* Mobile menu panel */}
        <div
          ref={menuPanelRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          // Initial state: hidden. GSAP takes over after first toggle.
          // reduced-motion fallback: CSS opacity transition only.
          style={{ visibility: 'hidden', opacity: 0, pointerEvents: 'none' }}
          className={`lg:hidden fixed inset-0 top-16 bg-warm-white z-[998] overflow-y-auto
                      ${reduced ? 'transition-opacity duration-200' : ''}`}
        >
          <nav aria-label="Mobile navigation" className="px-6 pt-8 pb-20 flex flex-col">
            {NAV_LINKS.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                onClick={(e) => { e.preventDefault(); handleNavClick(href) }}
                tabIndex={menuOpen ? 0 : -1}
                className="menu-item text-[0.9rem] font-medium tracking-[0.1em] uppercase
                           text-dark py-5 border-b border-beige-mid hover:text-charcoal
                           transition-colors flex items-center justify-between group"
              >
                {label}
                <span className="text-gold text-[0.7rem] opacity-0 group-hover:opacity-100
                                 group-hover:translate-x-1 transition-all duration-150"
                      aria-hidden="true">
                  →
                </span>
              </a>
            ))}

            <a
              href="#contact"
              onClick={(e) => { e.preventDefault(); handleNavClick('#contact') }}
              tabIndex={menuOpen ? 0 : -1}
              className="menu-item btn-primary mt-8 text-center"
            >
              Request a Quote
            </a>

            {/* Address block — gives the menu depth and context */}
            <div className="menu-item mt-10 pt-8 border-t border-beige-mid">
              <p className="text-[0.6rem] tracking-[0.18em] uppercase text-dark font-medium mb-2">
                Manufacturing Plant
              </p>
              <address className="not-italic text-[0.78rem] font-calibri text-text-muted leading-relaxed">
                Plot No. 827/3, GIDC Estate<br/>
                Jhagadia, Bharuch, Gujarat 393110
              </address>
              <a
                href={`tel:${COMPANY.phone}`}
                tabIndex={menuOpen ? 0 : -1}
                className="inline-block mt-3 text-[0.78rem] font-calibri text-charcoal
                           hover:text-dark transition-colors"
              >
                {COMPANY.phone}
              </a>
            </div>
          </nav>
        </div>
      </header>
    </>
  )
}
