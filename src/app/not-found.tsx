import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center
                    px-8 text-center">
      <p className="text-[0.68rem] tracking-[0.22em] uppercase text-dark font-medium mb-4">
        404 — Page Not Found
      </p>
      <h1 className="font-display text-[5rem] font-light text-dark leading-none mb-4">
        404
      </h1>
      <p className="text-[0.95rem] text-text-muted max-w-sm leading-relaxed mb-10">
        The page you are looking for does not exist or has been moved.
      </p>
      <div className="flex gap-4 flex-wrap justify-center">
        <Link href="/" className="btn-primary">Return Home</Link>
        <Link href="/#contact" className="btn-ghost">Contact Us</Link>
      </div>

      <div className="mt-16 text-[0.72rem] text-silver-dark">
        King Chemical Industries · Jhagadia GIDC, Bharuch, Gujarat
      </div>
    </div>
  )
}
