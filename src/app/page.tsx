import React from 'react'
import HomeAuthWrapper from '@/components/HomeAuthWrapper'
import HeroSection from '@/components/HeroSection'
import TrustPillars from '@/components/TrustPillars'
import ShopByCategory from '@/components/ShopByCategory'
import ShopByNotes from '@/components/ShopByNotes'
import ProductCatalog from '@/components/ProductCatalog'
import SeasonPicker from '@/components/SeasonPicker'
import ScentReels from '@/components/ScentReels'
import EditorialJournal from '@/components/EditorialJournal'
import CartDrawer from '@/components/CartDrawer'
import Footer from '@/components/Footer'

export default function HomePage() {
  return (
    <div id="top" className="min-h-screen bg-[var(--background)] flex flex-col">
      {/* Luxury Navigation Header + Auth Modal */}
      <HomeAuthWrapper />

      {/* Main Content Area */}
      <main className="flex-1">
        {/* Video Hero Section */}
        <HeroSection />

        {/* 4 Trust & Authenticity Pillars */}
        <TrustPillars />

        {/* Shop By Category & Mood Showcase */}
        <ShopByCategory />

        {/* Shop By Olfactory Notes Scrolling Showcase */}
        <ShopByNotes />

        {/* Featured Full-Size Catalog with Filters */}
        <ProductCatalog />

        {/* Mood & Seasonal Scent Matcher */}
        <SeasonPicker />

        {/* Community Video Reels */}
        <ScentReels />

        {/* Editorial Journal & Scent Guides */}
        <EditorialJournal />
      </main>

      {/* Global Footer */}
      <Footer />

      {/* Slide-over Shopping Bag */}
      <CartDrawer />
    </div>
  )
}
