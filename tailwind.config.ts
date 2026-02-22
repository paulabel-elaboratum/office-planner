import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // elaboratum Corporate Design Farben
      colors: {
        brand: {
          DEFAULT: '#e8503a',   // Primärfarbe / Akzent
          hover:   '#d4422e',   // dunkler für Hover-States
          light:   '#f0ede8',   // Highlight-Hintergrund (warmes Beige)
          border:  '#e8e4de',   // Karten-Border
          bg:      '#faf8f5',   // Seiten-Hintergrund (warmes Off-White)
          text:    '#1a1a1a',   // Primärtext
          muted:   '#555555',   // Sekundärtext
        },
      },
      fontFamily: {
        // Playfair Display für Headlines/Logo (Serif, wie auf elaboratum.de)
        serif: ['var(--font-serif)', 'Playfair Display', 'Georgia', 'serif'],
        // Courier für Labels, Buttons, UI-Elemente (Monospace wie auf elaboratum.de)
        mono: ['Courier New', 'Courier', 'monospace'],
      },
    },
  },
  plugins: [],
}

export default config
