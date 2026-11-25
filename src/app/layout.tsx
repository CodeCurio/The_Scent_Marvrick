import type { Metadata } from 'next'
import { Montserrat, Playfair_Display } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/context/AuthContext'
import { CartProvider } from '@/context/CartContext'
import SmoothScroll from '@/components/SmoothScroll'
import { ThemeProvider } from '@/components/ThemeProvider'
import AnnouncementBar from '@/components/AnnouncementBar'
import CustomCursor from '@/components/CustomCursor'

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-montserrat',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'THE SCENT MAVERICK — Smell Different. Be Unforgettable.',
  description:
    '100% full-size luxury Middle Eastern oud and French niche fragrances in India. Sealed original bottles with free express air shipping across India.',
  keywords: [
    'The Scent Maverick',
    'Luxury Perfume India',
    'Middle Eastern Oud',
    'French Niche Fragrances',
    'Ahmed Al Maghribi',
    'Afnan',
    'Rayhaan Nocturno',
    'Full Size Perfume Bottles',
  ],
  authors: [{ name: 'The Scent Maverick' }],
  openGraph: {
    title: 'THE SCENT MAVERICK — Smell Different. Be Unforgettable.',
    description:
      'Middle Eastern oud meets French elegance. 100% full-size luxury fragrance bottles, shipped express across India.',
    type: 'website',
    locale: 'en_IN',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${montserrat.variable} ${playfair.variable} dark antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-background text-foreground flex flex-col font-sans-brand selection:bg-primary/30 selection:text-primary-foreground"
      >
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <AnnouncementBar />
          <CustomCursor />
          <SmoothScroll />
          <AuthProvider>
            <CartProvider>{children}</CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
