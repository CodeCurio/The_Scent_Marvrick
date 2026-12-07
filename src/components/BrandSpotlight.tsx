'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowRight, Crown } from 'lucide-react'
import { BrandPartner, INITIAL_BRAND_PARTNERS, getStoredBrands } from '@/lib/services/storeService'

export default function BrandSpotlight() {
  const [activeTab, setActiveTab] = useState<'all' | 'middle-eastern' | 'french' | 'niche'>('middle-eastern')
  const [brands, setBrands] = useState<BrandPartner[]>(INITIAL_BRAND_PARTNERS)

  useEffect(() => {
    const load = () => getStoredBrands().then(setBrands)
    load()
    window.addEventListener('tsm-cms-updated', load)
    return () => window.removeEventListener('tsm-cms-updated', load)
  }, [])

  const filteredBrands = brands
    .filter((b) => b.active)
    .filter((b) => {
      if (activeTab === 'all') return true
      if (activeTab === 'middle-eastern') return b.tier === 'Middle Eastern'
      if (activeTab === 'french') return b.tier === 'French'
      return b.tier === 'Niche' || b.tier === 'Middle Eastern'
    })
    .sort((a, b) => Number(!!b.featured) - Number(!!a.featured))

  return (
    <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      {/* ── TOP BROWSE BRANDS HEADER (Client PDF Screenshot 2) ── */}
      <div className="space-y-4 pb-6 border-b border-[#E5DFD3] dark:border-[#2D615C]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#C8AD77]/40 bg-[#C8AD77]/10 text-[9px] uppercase font-bold tracking-[0.25em] text-[#C8AD77] mb-2">
              <Crown className="w-3 h-3 text-[#C8AD77]" />
              <span>OFFICIAL BRAND PARTNERS</span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Browse Brands
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Explore our curated selection from the world&apos;s most sought-after fragrance houses.
            </p>
          </div>

          {/* Quick Category Buttons (Client Screenshot 2) */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-2 sm:pt-0">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-[#103D3C] text-[#F7F2E7] shadow-sm'
                  : 'bg-card border border-[#E5DFD3] dark:border-[#C8AD77]/25 text-foreground hover:border-[#C8AD77]'
              }`}
            >
              All Brands →
            </button>
            <button
              onClick={() => setActiveTab('middle-eastern')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'middle-eastern'
                  ? 'bg-[#103D3C] text-[#F7F2E7] shadow-sm'
                  : 'bg-card border border-[#E5DFD3] dark:border-[#C8AD77]/25 text-foreground hover:border-[#C8AD77]'
              }`}
            >
              Middle Eastern Brands →
            </button>
            <button
              onClick={() => setActiveTab('french')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'french'
                  ? 'bg-[#103D3C] text-[#F7F2E7] shadow-sm'
                  : 'bg-card border border-[#E5DFD3] dark:border-[#C8AD77]/25 text-foreground hover:border-[#C8AD77]'
              }`}
            >
              French Brands →
            </button>
            <button
              onClick={() => setActiveTab('niche')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'niche'
                  ? 'bg-[#103D3C] text-[#F7F2E7] shadow-sm'
                  : 'bg-card border border-[#E5DFD3] dark:border-[#C8AD77]/25 text-foreground hover:border-[#C8AD77]'
              }`}
            >
              Niche Brands →
            </button>
          </div>
        </div>
      </div>

      {/* ── BRAND GRID (Client Screenshot 1 & 2) ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 mt-8">
        {filteredBrands.map((brand) => (
          <Link
            key={brand.id || brand.name}
            href={brand.link}
            className={`group p-5 rounded-2xl bg-card border shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#C8AD77] flex flex-col justify-between min-h-[150px] ${
              brand.featured
                ? 'border-[#C8AD77]/65 ring-1 ring-[#C8AD77]/25'
                : 'border-[#E5DFD3] dark:border-[#C8AD77]/25'
            }`}
          >
            <div className="space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {brand.logoUrl && (
                    <img
                      src={brand.logoUrl}
                      alt={brand.name}
                      className="w-8 h-8 rounded-lg object-contain border border-[#C8AD77]/25 bg-white p-0.5 shrink-0"
                    />
                  )}
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#C8AD77] block truncate">
                    {brand.origin}
                  </span>
                </div>
                {brand.featured && (
                  <span className="px-2 py-0.5 rounded-full bg-[#C8AD77]/20 text-[#9A7435] dark:text-[#DFC48F] text-[9px] font-black uppercase shrink-0">
                    Featured
                  </span>
                )}
              </div>
              <h3 className="font-display text-base sm:text-lg font-bold text-foreground group-hover:text-[#C8AD77] transition-colors leading-snug">
                {brand.name}
              </h3>
              <p className="text-[11px] text-muted-foreground line-clamp-2 pt-0.5 font-normal">
                {brand.specialty}
              </p>
            </div>

            <div className="flex items-center gap-1 text-[11px] font-bold text-[#C8AD77] pt-3 group-hover:translate-x-1 transition-transform">
              <span>View Vault</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
