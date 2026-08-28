import dynamic from 'next/dynamic'
import Navbar                from '@/components/layout/Navbar'
import Footer                from '@/components/layout/Footer'
import HeroSection           from '@/components/sections/HeroSection'
import AboutSection          from '@/components/sections/AboutSection'
import ProductsSection       from '@/components/sections/ProductsSection'
import CapabilitiesSection   from '@/components/sections/CapabilitiesSection'
import CertificationsSection from '@/components/sections/CertificationsSection'
import ContactSection        from '@/components/sections/ContactSection'
import WhatsAppButton        from '@/components/ui/WhatsAppButton'
import GrainOverlay          from '@/components/ui/GrainOverlay'
import SmoothScroll          from '@/components/layout/SmoothScroll'
import { getProducts }       from '@/lib/db/products'

// Client-only interactive enhancements — load after paint
const MagneticCursor    = dynamic(() => import('@/components/gsap/MagneticCursor'),  { ssr: false })
const PageTransition    = dynamic(() => import('@/components/gsap/PageTransition'),  { ssr: false })
const ScrollProgressBar = dynamic(() => import('@/components/ui/ScrollProgressBar'), { ssr: false })

export default async function HomePage() {
  // Fetches from Supabase; gracefully falls back to static data if not configured
  const products = await getProducts()

  return (
    <SmoothScroll>
      <PageTransition />
      <MagneticCursor />
      <ScrollProgressBar />
      <GrainOverlay />
      <Navbar />

      {/* id="main-content" is the skip-link target from Navbar */}
      <main id="main-content" tabIndex={-1}>
        <HeroSection />
        <AboutSection />
        <ProductsSection products={products} />
        <CapabilitiesSection />
        <CertificationsSection />
        <ContactSection />
      </main>

      <Footer />
      <WhatsAppButton />
    </SmoothScroll>
  )
}
