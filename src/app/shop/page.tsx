import React from 'react'
import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import CartDrawer from '@/components/CartDrawer'
import ShopPageContent from '@/components/ShopPageContent'

export const metadata: Metadata = {
  title: 'Shop All Fragrances — The Scent Maverick Vault',
  description:
    'Explore 100% full-size sealed Middle Eastern oud and French niche perfumes with real-time olfactory note filters, house sorting, and free express air shipping across India.',
  openGraph: {
    title: 'Shop All Fragrances | The Scent Maverick',
    description:
      'Curated full-size fragrance masterpieces from top Middle Eastern and Parisian niche houses.',
  },
}

export default function ShopPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans-brand selection:bg-[#C5A059]/30 selection:text-foreground">
      {/* Global Navigation Header */}
      <Navbar />

      {/* Main E-Commerce Shop Area with Sticky Fixed Left Filter & 3-Column Grid */}
      <main className="flex-1">
        <ShopPageContent />
      </main>

      {/* Slide-over Cart Drawer */}
      <CartDrawer />

      {/* Footer */}
      <Footer />
    </div>
  )
}
