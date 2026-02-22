import type { Metadata } from 'next'
import { Playfair_Display } from 'next/font/google'
import './globals.css'

// Playfair Display für Headlines und Logo – wie auf der elaboratum Website
const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Büropräsenz · elaboratum',
  description: 'Team Office Presence Planner',
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🏢</text></svg>",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body
        className={`${playfairDisplay.variable} bg-brand-bg text-brand-text antialiased`}
        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
      >
        {children}
      </body>
    </html>
  )
}
