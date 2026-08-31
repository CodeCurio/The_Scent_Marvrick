import type { Metadata } from 'next'
import { Montserrat, Playfair_Display } from 'next/font/google'
import './globals.css'
import { CartProvider } from '@/context/CartContext'
import SmoothScroll from '@/components/SmoothScroll'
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
        className="min-h-screen bg-[#0B0B0D] text-[#FAF6ED] flex flex-col font-sans-brand selection:bg-[#C5A059]/30 selection:text-[#F5E8C7]"
      >
        <CustomCursor />
        <SmoothScroll />
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  )
}
