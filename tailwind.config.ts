import type { Config } from 'tailwindcss'

// ── Design Token Palette ──────────────────────────────────────────────────
// KCI uses a green-earth palette. Token names are semantic (cream, gold, etc.)
// but the actual values are earthy greens — this is by design.
// Reference hex values added as comments for clarity.
const palette = {
  // Backgrounds
  'warm-white': '#EFEDE7',   // Pampas — page background
  cream:        '#E8E2D9',   // Slightly darker pampas — card/section bg
  beige:        '#ADBC9F',   // Moss Green — alt section bg
  'beige-mid':  '#BFC9A8',   // Kelp Green — dividers, borders

  // Text
  dark:         '#16301A',   // Dark Forest Green — headings, primary text
  charcoal:     '#2A4A2E',   // Slightly lighter forest — hover states
  silver:       '#6B8A60',   // Muted green — secondary text
  'silver-dark':'#809A6D',   // Spanish Green — tertiary text, placeholders
  'text-muted': '#7A9470',   // Body text, descriptions

  // Accents
  // gold is used DECORATIVELY only on light backgrounds (borders, rules, animated marks).
  // On dark backgrounds, use gold-light which passes WCAG AA (5.86:1 on #16301A).
  // Never use gold as readable text colour on light bg — use dark or charcoal instead.
  gold:         '#5C7A52',   // Decorative accent — borders, SVG marks, rules (ARIA-hidden only on light bg)
  'gold-light': '#8FAF82',   // 5.86:1 on dark bg — safe for display text on dark sections
}

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    screens: {
      xs:    '400px',   // small phones
      sm:    '640px',   // large phones / small tablets
      md:    '768px',   // tablets
      lg:    '1024px',  // laptops / windowed
      xl:    '1280px',  // desktop
      '2xl': '1536px',  // wide screens
    },
    extend: {
      colors: palette,
      fontFamily: {
        sans:    ['var(--font-jost)', 'system-ui', 'sans-serif'],
        display: ['var(--font-cormorant)', 'Georgia', 'serif'],
        calibri: ['Calibri', 'Candara', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono:    ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '88': '22rem',
        '104': '26rem',
      },
      minHeight: {
        'screen-svh': '100svh',
        'screen-dvh': '100dvh',
      },
      maxWidth: {
        '8xl':  '88rem',
        '9xl':  '96rem',
      },
      lineHeight: {
        'extra-loose': '2',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'in-expo':  'cubic-bezier(0.7, 0, 0.84, 0)',
      },
      animation: {
        'fade-up':   'fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) forwards',
        'fade-in':   'fadeIn 0.4s ease forwards',
        shimmer:     'shimmer 1.5s ease-in-out infinite',
        loadbar:     'loadbar 1.4s ease-in-out forwards',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition:  '200% 0' },
        },
        loadbar: {
          from: { width: '0%' },
          to:   { width: '100%' },
        },
      },
    },
  },
  plugins: [],
}

export default config
