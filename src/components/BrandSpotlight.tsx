'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Sparkles, Crown } from 'lucide-react'

interface BrandItem {
  name: string
  origin: string
  specialty: string
  link: string
  tier: 'Middle Eastern' | 'French' | 'Niche'
}

const BRANDS: BrandItem[] = [
  {
    name: 'Ahmed Al Maghribi',
    origin: 'Sharjah · UAE',
    specialty: 'Rare Aged Cambodian Agarwood & Taif Rose',
    link: '/shop?q=ahmed',
    tier: 'Middle Eastern',
  },
  {
    name: 'Afnan Perfumes',
    origin: 'Dubai · UAE',
    specialty: 'High-Concentration Date Night Elixirs (9 PM)',
    link: '/shop?q=afnan',
    tier: 'Middle Eastern',
  },
  {
    name: 'Rayhaan',
    origin: 'Dubai · UAE',
    specialty: 'Nuclear Beast-Mode Nocturnal Blends',
    link: '/shop?q=rayhaan',
    tier: 'Middle Eastern',
  },
  {
    name: 'Armaf',
    origin: 'Dubai · UAE',
    specialty: 'World-Renowned Sillage & Projection Giants',
    link: '/shop?q=armaf',
    tier: 'Middle Eastern',
  },
  {
    name: 'Lattafa Perfumes',
    origin: 'Dubai · UAE',
    specialty: 'Arabian Royal Amber & Velvet Woods',
    link: '/shop?q=lattafa',
    tier: 'Middle Eastern',
  },
  {
    name: 'Rasasi',
    origin: 'Dubai · UAE',
    specialty: 'Pioneers of Oriental Pure Attars & Extraits',
    link: '/shop?q=rasasi',
    tier: 'Middle Eastern',
  },
  {
    name: 'Parfums de Marly',
    origin: 'Paris · France',
    specialty: 'Haute Parfumerie (Layton, Pegasus)',
    link: '/shop?q=layton',
    tier: 'French',
  },
  {
    name: 'Christian Dior',
    origin: 'Paris · France',
    specialty: 'Iconic Designer Haute (Sauvage Elixir)',
    link: '/shop?q=dior',
    tier: 'French',
  },
]

export default function BrandSpotlight() {
  const [activeTab, setActiveTab] = useState<'all' | 'middle-eastern' | 'french' | 'niche'>('middle-eastern')

  const filteredBrands = BRANDS.filter((b) => {
    if (activeTab === 'all') return true
    if (activeTab === 'middle-eastern') return b.tier === 'Middle Eastern'
    if (activeTab === 'french') return b.tier === 'French'
    return b.tier === 'Niche' || b.tier === 'Middle Eastern'
  })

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
            key={brand.name}
            href={brand.link}
            className="group p-5 rounded-2xl bg-card border border-[#E5DFD3] dark:border-[#C8AD77]/25 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#C8AD77] flex flex-col justify-between min-h-[140px]"
          >
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#C8AD77] block">
                {brand.origin}
              </span>
              <h3 className="font-display text-base sm:text-lg font-bold text-foreground group-hover:text-[#C8AD77] transition-colors leading-snug">
                {brand.name}
              </h3>
              <p className="text-[11px] text-muted-foreground line-clamp-2 pt-1 font-normal">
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
