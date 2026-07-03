import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt     = 'King Chemical Industries — Hydrogenation & Distillation Specialists'
export const size    = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%',
          display: 'flex', flexDirection: 'column',
          background: '#2A5F78',
          padding: '64px 72px',
          position: 'relative',
        }}
      >
        {/* Decorative circle */}
        <div style={{
          position: 'absolute', right: -80, top: '50%',
          width: 500, height: 500,
          borderRadius: '50%',
          border: '60px solid #B9DBE1',
          opacity: 0.15,
          transform: 'translateY(-50%)',
        }} />

        {/* Top line */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 16, marginBottom: 48,
        }}>
          <div style={{ width: 36, height: 1, background: '#629BB5' }} />
          <p style={{
            fontSize: 13, letterSpacing: '0.2em', textTransform: 'uppercase',
            color: '#629BB5', fontFamily: 'sans-serif', margin: 0,
          }}>
            Est. 2021 · Jhagadia GIDC, Bharuch, Gujarat
          </p>
        </div>

        {/* Main heading */}
        <h1 style={{
          fontSize: 72, fontWeight: 300, color: '#EAF4F8',
          lineHeight: 1.05, margin: '0 0 24px', fontFamily: 'serif',
          maxWidth: 720,
        }}>
          King{' '}
          <span style={{ color: '#629BB5', fontStyle: 'italic' }}>Chemical</span>
          {' '}Industries
        </h1>

        <p style={{
          fontSize: 22, color: '#629BB5', fontFamily: 'sans-serif',
          fontWeight: 300, margin: '0 0 48px', lineHeight: 1.5, maxWidth: 600,
        }}>
          Hydrogenation & Distillation Specialists · 42 GPCB Licensed Products
        </p>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: 32, marginTop: 'auto' }}>
          {[
            { v: '25+', l: 'Years Expertise' },
            { v: '42',  l: 'Licensed Products' },
            { v: 'IEC', l: 'AAWFK8955A' },
            { v: 'GST', l: '24AAWFK8955A1ZY' },
          ].map(({ v, l }) => (
            <div key={l} style={{
              display: 'flex', flexDirection: 'column', gap: 4,
              borderLeft: '2px solid #629BB5', paddingLeft: 16,
            }}>
              <span style={{ fontSize: 26, fontFamily: 'serif', fontWeight: 300, color: '#EAF4F8' }}>
                {v}
              </span>
              <span style={{
                fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase',
                color: '#447F9B', fontFamily: 'sans-serif',
              }}>
                {l}
              </span>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  )
}
