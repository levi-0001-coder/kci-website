/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  // Required for instrumentation.ts (Sentry + env validation on startup)
  experimental: {
    instrumentationHook: true,
  },

  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [390, 640, 768, 1024, 1280, 1440, 1920],
    remotePatterns: [],
  },

  // Compiler optimisations
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production'
      ? { exclude: ['error', 'warn'] }
      : false,
  },

  async headers() {
    const isDev = process.env.NODE_ENV === 'development'
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-DNS-Prefetch-Control',    value: 'on' },
          { key: 'X-Frame-Options',            value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options',     value: 'nosniff' },
          { key: 'X-XSS-Protection',           value: '1; mode=block' },
          { key: 'Referrer-Policy',             value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',          value: 'camera=(), microphone=(), geolocation=(), payment=()' },
          {
            key:   'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          // Content-Security-Policy
          // Three.js, GSAP, and inline styles require unsafe-inline for style-src.
          // WebGL requires unsafe-eval in some browsers — kept narrow.
          {
            key: 'Content-Security-Policy',
            value: [
              `default-src 'self'`,
              // va.vercel-scripts.com is dev-only: @vercel/speed-insights loads its
              // debug script from there locally; in production on Vercel it's served
              // first-party (same origin), so 'self' already covers it there.
              `script-src  'self' ${isDev ? "'unsafe-eval' https://va.vercel-scripts.com" : ''} 'unsafe-inline'`,
              `style-src   'self' 'unsafe-inline' https://fonts.googleapis.com`,
              `font-src    'self' https://fonts.gstatic.com data:`,
              `img-src     'self' data: blob: https:`,
              `connect-src 'self' https://*.supabase.co https://api.resend.com https://*.upstash.io${isDev ? ' https://vitals.vercel-insights.com' : ''}`,
              `worker-src  blob:`,
              `frame-src   'self' https://www.google.com`,
              `object-src  'none'`,
              `base-uri    'self'`,
              `form-action 'self'`,
            ].join('; '),
          },
        ],
      },
      // Cache static assets aggressively
      {
        source: '/_next/static/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/images/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' },
        ],
      },
    ]
  },

  // Redirect trailing slashes
  async redirects() {
    return [
      { source: '/products', destination: '/#products', permanent: false },
      { source: '/contact',  destination: '/#contact',  permanent: false },
    ]
  },
}

module.exports = nextConfig
