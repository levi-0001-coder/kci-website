'use client'

/**
 * app/global-error.tsx — Global React error boundary
 *
 * Catches render errors that escape all component-level error boundaries.
 * Reports to Sentry and renders a clean fallback UI.
 *
 * Sentry is dynamically imported to avoid pulling @sentry/nextjs (and its
 * OpenTelemetry transitive deps) into the client bundle eagerly — this
 * eliminates the "Critical dependency: require function" webpack warning
 * that appeared in the Next.js dev server console.
 */
import { useEffect } from 'react'

interface Props {
  error:  Error & { digest?: string }
  reset: () => void
}

export default function GlobalError({ error, reset }: Props) {
  useEffect(() => {
    // Lazy-load Sentry only when an error actually occurs — keeps the
    // client bundle clean and avoids OpenTelemetry webpack warnings
    import('@sentry/nextjs').then(({ captureException }) => {
      captureException(error)
    }).catch(() => {
      // Sentry unavailable (no DSN, network issue) — fail silently
    })
  }, [error])

  return (
    <html lang="en">
      <body style={{
        margin:          0,
        fontFamily:      'system-ui, sans-serif',
        background:      '#EFEDE7',
        display:         'flex',
        alignItems:      'center',
        justifyContent:  'center',
        minHeight:       '100vh',
        padding:         '2rem',
        boxSizing:       'border-box',
      }}>
        <div style={{ maxWidth: '480px', textAlign: 'center' }}>
          <p style={{
            fontSize:      '0.65rem',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color:         '#2A4A2E',
            marginBottom:  '1rem',
          }}>
            Something went wrong
          </p>
          <h1 style={{
            fontFamily:   'Georgia, serif',
            fontSize:     '2rem',
            fontWeight:   300,
            color:        '#16301A',
            marginBottom: '1rem',
            marginTop:    0,
          }}>
            Unexpected Error
          </h1>
          <p style={{
            color:        '#7A9470',
            fontSize:     '0.9rem',
            lineHeight:   1.7,
            marginBottom: '2rem',
          }}>
            We&apos;ve been notified and will fix this shortly.
            For urgent enquiries, email us at{' '}
            <a href="mailto:kcioffice@gmail.com" style={{ color: '#2A4A2E' }}>
              kcioffice@gmail.com
            </a>
          </p>
          <button
            onClick={reset}
            style={{
              background:     '#16301A',
              color:          '#EFEDE7',
              border:         'none',
              padding:        '0.75rem 2rem',
              fontSize:       '0.7rem',
              letterSpacing:  '0.12em',
              textTransform:  'uppercase',
              cursor:         'pointer',
            }}
          >
            Try Again
          </button>
          {process.env.NODE_ENV === 'development' && error?.digest && (
            <p style={{
              marginTop:  '1.5rem',
              fontSize:   '0.72rem',
              color:      '#809A6D',
              fontFamily: 'monospace',
            }}>
              Digest: {error.digest}
            </p>
          )}
        </div>
      </body>
    </html>
  )
}
