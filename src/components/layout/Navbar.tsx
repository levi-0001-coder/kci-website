'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { NAV_LINKS } from '@/lib/data'

const SECTIONS = ['hero', 'about', 'products', 'capabilities', 'contact']

export default function Navbar() {
  const [scrolled,      setScrolled]      = useState(false)
  const [menuOpen,      setMenuOpen]      = useState(false)
  const [activeSection, setActiveSection] = useState('hero')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })

    const observers: IntersectionObserver[] = []
    SECTIONS.forEach((id) => {
      const el = document.getElementById(id)
      if (!el) return
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActiveSection(id) },
        { threshold: 0.35 }
      )
      obs.observe(el)
      observers.push(obs)
    })
    return () => {
      window.removeEventListener('scroll', onScroll)
      observers.forEach((o) => o.disconnect())
    }
  }, [])

  useEffect(() => {
    import('gsap').then(({ gsap }) => {
      gsap.fromTo('.navbar-inner',
        { y: -24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: 1.2 }
      )
    })
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  return (
    <header className={cn(
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
      scrolled ? 'bg-warm-white/95 backdrop-blur-md border-b border-silver/20' : 'bg-transparent',
    )}>
      <nav className="navbar-inner flex items-center justify-between
                      px-5 sm:px-8 lg:px-16 h-[60px] sm:h-[68px] lg:h-[72px]"
           style={{ opacity: 0 }}>

        {/* Logo */}
        <Link href="/" className={cn(
          'font-display text-[0.95rem] sm:text-[1.05rem] lg:text-[1.15rem]',
          'font-medium tracking-[0.08em] sm:tracking-[0.1em] uppercase shrink-0 mr-4',
          scrolled ? 'text-dark' : 'text-cream'
        )}>
          King <span className="text-gold">Chemical</span>
          <span className="hidden sm:inline"> Industries</span>
        </Link>

        {/* Desktop Links — with animated underline */}
        <ul className="hidden lg:flex items-center gap-8 xl:gap-10">
          {NAV_LINKS.map((link) => {
            const sectionId = link.href.replace('#', '')
            const isActive  = activeSection === sectionId
            return (
              <li key={link.href} className="relative group">
                <a href={link.href}
                   className={cn(
                     'text-[0.7rem] xl:text-[0.72rem] tracking-[0.16em] uppercase font-normal',
                     'transition-colors duration-200 pb-1',
                     scrolled
                       ? (isActive ? 'text-gold' : 'text-charcoal hover:text-gold')
                       : (isActive ? 'text-gold' : 'text-cream hover:text-gold')
                   )}>
                  {link.label}
                </a>
                {/* Animated underline — draws in on hover, stays gold when active */}
                <span className={cn(
                  'absolute bottom-0 left-0 h-px bg-gold',
                  'transition-all duration-300 ease-out',
                  isActive
                    ? 'w-full'
                    : 'w-0 group-hover:w-full'
                )} />
              </li>
            )
          })}
        </ul>

        {/* Tablet links */}
        <ul className="hidden md:flex lg:hidden items-center gap-5">
          {NAV_LINKS.map((link) => (
            <li key={link.href} className="relative group">
              <a href={link.href}
                 className={cn(
                   'text-[0.68rem] tracking-[0.14em] uppercase transition-colors pb-1',
                   scrolled ? 'text-charcoal hover:text-gold' : 'text-cream hover:text-gold'
                 )}>
                {link.label}
              </a>
              <span className="absolute bottom-0 left-0 h-px bg-gold w-0 group-hover:w-full transition-all duration-300" />
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <a href="#contact"
            className={cn(
              'hidden md:inline-flex btn-outline text-[0.65rem] sm:text-[0.7rem] px-4 sm:px-5 py-2',
              scrolled ? 'text-charcoal' : 'text-cream'
            )}>
            Request Quote
          </a>

          {/* Mobile Hamburger */}
          <button onClick={() => setMenuOpen(p => !p)}
                  className="md:hidden flex flex-col justify-center gap-[5px] w-10 h-10 -mr-2 p-2"
                  aria-label="Toggle menu">
            <span className={cn('w-5 h-px transition-all duration-200', scrolled ? 'bg-dark' : 'bg-cream', menuOpen && 'rotate-45 translate-y-[6px]')} />
            <span className={cn('w-5 h-px transition-all duration-200', scrolled ? 'bg-dark' : 'bg-cream', menuOpen && 'opacity-0')} />
            <span className={cn('w-5 h-px transition-all duration-200', scrolled ? 'bg-dark' : 'bg-cream', menuOpen && '-rotate-45 -translate-y-[6px]')} />
          </button>
        </div>
      </nav>

      {/* Mobile Full-screen Menu */}
      <div className={cn(
        'md:hidden fixed inset-0 top-[60px] sm:top-[68px] bg-warm-white z-40',
        'flex flex-col px-6 py-10 transition-all duration-300',
        menuOpen
          ? 'opacity-100 pointer-events-auto translate-y-0'
          : 'opacity-0 pointer-events-none -translate-y-2'
      )}>
        <ul className="flex flex-col gap-7 mb-10">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href}
                 onClick={() => setMenuOpen(false)}
                 className="font-display text-[1.6rem] font-light text-dark tracking-wide hover:text-gold transition-colors">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <a href="#contact" onClick={() => setMenuOpen(false)}
           className="btn-primary text-center text-[0.72rem] py-4 tracking-[0.16em]">
          Request Quote
        </a>
        <div className="mt-auto pt-10 border-t border-beige-mid">
          <p className="text-[0.65rem] tracking-[0.14em] uppercase text-silver-dark mb-1">King Chemical Industries</p>
          <p className="text-[0.72rem] text-text-muted">Jhagadia GIDC, Bharuch, Gujarat</p>
        </div>
      </div>
    </header>
  )
}
