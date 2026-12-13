import React from 'react'
import HomeAuthWrapper from '@/components/HomeAuthWrapper'
import HeroSection from '@/components/HeroSection'
import TrustPillars from '@/components/TrustPillars'
import ShopByAvatarCategory from '@/components/ShopByAvatarCategory'
import CustomerTrustSection from '@/components/CustomerTrustSection'
import ShopByLifeStage from '@/components/ShopByLifeStage'
import BrandSpotlight from '@/components/BrandSpotlight'
import ShopByOccasion from '@/components/ShopByOccasion'
import ShopByCategory from '@/components/ShopByCategory'
import ProductCatalog from '@/components/ProductCatalog'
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
      <main className="flex-1 space-y-4 sm:space-y-8">
        {/* Cinematic Launch Stage Video Hero */}
        <HeroSection />

        {/* Value Propositions & Official Brand Distributors Banner (Client PDF Screenshot 1 & 2) */}
        <TrustPillars />

        {/* Shop by Category Circular Avatars - No Attar, No Gifts (Client PDF Screenshot 1) */}
        <ShopByAvatarCategory />

        {/* Discover Scents: Clean Filterable Product Grid (Right below Shop by Collection) */}
        <ProductCatalog />

        {/* Our Promises & Verified Customer Reviews */}
        <CustomerTrustSection />

        {/* Shop by Life Stage: Teens, Young Professionals, Gen-Z, Newlyweds (Client PDF Screenshot 1) */}
        <ShopByLifeStage />

        {/* Browse Brands & Shop by Middle Eastern Brand (Client PDF Screenshot 1 & 2) */}
        <BrandSpotlight />

        {/* 03 — Shop By Occasion Showcase (Client PDF Screenshot 3) */}
        <ShopByOccasion />

        {/* 4 Classification Collections: Middle Eastern, French Niche, Designer, Beast Extraits */}
        <ShopByCategory />

        {/* Community Video Reviews */}
        <ScentReels />

        {/* Fragrance Guides */}
        <EditorialJournal />
      </main>

      {/* Global Refined Deep Teal & Brass Footer (Client PDF Screenshot 4) */}
      <Footer />

      {/* Slide-over Shopping Bag with Order Note Support (Client PDF Screenshot 2) */}
      <CartDrawer />
    </div>
  )
}
