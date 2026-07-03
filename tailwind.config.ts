import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    screens: {
      xs:  '400px',   // small phones
      sm:  '640px',   // large phones / small tablets
      md:  '768px',   // tablets
      lg:  '1024px',  // laptops / windowed
      xl:  '1280px',  // desktop
      '2xl': '1536px',
    },
    extend: {
      colors: {
        cream:          '#EFEDE7',   /* Pampas — lightest bg */
        'warm-white':   '#EFEDE7',   /* Pampas — page bg */
        beige:          '#ADBC9F',   /* Moss Green — section bg */
        'beige-mid':    '#BFC9A8',   /* Kelp Green — dividers / mid bg */
        silver:         '#809A6D',   /* Spanish Green — muted text / links */
        'silver-dark':  '#809A6D',   /* Spanish Green — secondary text */
        charcoal:       '#16301A',   /* Dark Green — hover states */
        dark:           '#16301A',   /* Dark Green — primary text / headings */
        gold:           '#809A6D',   /* Spanish Green — accent / highlights */
        'gold-light':   '#BFC9A8',   /* Kelp Green — light accent */
        'text-muted':   '#809A6D',   /* Spanish Green — body text */
      },
      fontFamily: {
        sans:     ['var(--font-jost)', 'system-ui', 'sans-serif'],
        display:  ['var(--font-cormorant)', 'Georgia', 'serif'],
        calibri:  ['Calibri', 'Candara', 'segoe-ui', 'system-ui', 'sans-serif'],
      },
      // Fluid spacing for windowed/tablet layouts
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
      minHeight: {
        'screen-svh': '100svh',
      },
    },
  },
  plugins: [],
}

export default config
