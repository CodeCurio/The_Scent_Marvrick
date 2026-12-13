'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { ArrowRight, Crown, ChevronDown, ChevronUp, Sparkles } from 'lucide-react'
import { BrandPartner, INITIAL_BRAND_PARTNERS, getStoredBrands } from '@/lib/services/storeService'

type FilterTab = 'all' | BrandPartner['tier']

const INITIAL_VISIBLE_LIMIT = 10

function getGridClass(count: number): string {
  if (count <= 1) return 'grid-cols-1 max-w-sm mx-auto'
  if (count === 2) return 'grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto'
  if (count === 3) return 'grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto'
  if (count === 4) return 'grid-cols-2 sm:grid-cols-2 lg:grid-cols-4'
  if (count === 6) return 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 max-w-6xl mx-auto'
  if (count === 5 || count === 10) return 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
  return 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
}

function getHouseMonogram(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase()
  }
  return name.slice(0, 2).toUpperCase()
}

export default function BrandSpotlight() {
  const [activeTab, setActiveTab] = useState<FilterTab>('all')
  const [brands, setBrands] = useState<BrandPartner[]>(INITIAL_BRAND_PARTNERS)
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    const load = () => getStoredBrands().then(setBrands)
    load()
    window.addEventListener('tsm-cms-updated', load)
    return () => window.removeEventListener('tsm-cms-updated', load)
  }, [])

  const activeBrands = useMemo(
    () =>
      brands
        .filter((b) => b.active !== false)
        .sort((a, b) => Number(!!b.featured) - Number(!!a.featured)),
    [brands]
  )

  const tierTabs = useMemo(() => {
    const tiers: BrandPartner['tier'][] = ['Middle Eastern', 'French', 'Niche', 'Designer']
    const counts = new Map<FilterTab, number>([['all', activeBrands.length]])
    for (const tier of tiers) {
      counts.set(tier, activeBrands.filter((b) => b.tier === tier).length)
    }
    const items: { id: FilterTab; label: string; count: number }[] = [
      { id: 'all', label: 'All Houses', count: activeBrands.length },
    ]
    for (const tier of tiers) {
      const c = counts.get(tier) || 0
      if (c > 0) {
        items.push({
          id: tier,
          label: tier === 'French' ? 'French Haute' : tier,
          count: c,
        })
      }
    }
    return items
  }, [activeBrands])

  // Ensure activeTab remains valid if admin disables all items of a custom tier
  useEffect(() => {
    if (activeTab !== 'all' && !tierTabs.some((t) => t.id === activeTab)) {
      setActiveTab('all')
    }
  }, [activeTab, tierTabs])

  const filteredBrands = useMemo(() => {
    if (activeTab === 'all') return activeBrands
    return activeBrands.filter((b) => b.tier === activeTab)
  }, [activeBrands, activeTab])

  const hasOverflow = filteredBrands.length > INITIAL_VISIBLE_LIMIT
  const visibleBrands = showAll
    ? filteredBrands
    : filteredBrands.slice(0, INITIAL_VISIBLE_LIMIT)

  return (
    <section
      id="brands-section"
      className="py-12 sm:py-16 bg-[#F2ECE1]/60 dark:bg-[#140F0B] border-y border-[#E5DDD0] dark:border-[#30241A]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Dynamic Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[#E5DDD0] dark:border-[#30241A]">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.26em] text-[#9A7B3F] dark:text-[#C9A96B] mb-1.5">
              <Crown className="w-3.5 h-3.5" />
              Official Fragrance Houses
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-semibold text-[#111111] dark:text-[#FAF7F2] tracking-tight">
              Browse Brands
            </h2>
            <p className="text-xs sm:text-sm text-[#6E655A] dark:text-[#BDB2A4] mt-1.5 max-w-xl">
              Authentic collector editions sourced directly from iconic Arabian, French Haute, Niche, and Designer houses.
            </p>
          </div>

          {/* Dynamic Editorial Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            {tierTabs.map((tab) => {
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id)
                    setShowAll(false)
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[11px] font-semibold uppercase tracking-[0.13em] transition-all whitespace-nowrap cursor-pointer border ${
                    isActive
                      ? 'bg-[#1E150E] dark:bg-[#C9A96B] text-[#FAF7F2] dark:text-[#16100C] border-transparent shadow-sm'
                      : 'bg-[#FAF8F4] dark:bg-[#1E1712] border-[#DDD3C3] dark:border-[#36291E] text-[#4E453B] dark:text-[#D5CBBF] hover:border-[#C9A96B] hover:text-[#111111] dark:hover:text-[#FAF7F2]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                      isActive
                        ? 'bg-[#C9A96B]/25 dark:bg-[#16100C]/15 text-[#E5C98E] dark:text-[#16100C]'
                        : 'bg-[#EDE5D7] dark:bg-[#2A2018] text-[#7A6F62] dark:text-[#A99C8E]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Adaptive Luxury Brand Grid */}
        {visibleBrands.length === 0 ? (
          <div className="mt-8 py-12 px-6 text-center rounded-2xl bg-[#FAF8F4] dark:bg-[#1A130E] border border-[#E5DDD0] dark:border-[#33271D]">
            <p className="text-sm font-medium text-[#5E5449] dark:text-[#BFB5A7]">
              No active fragrance houses found in this classification yet.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#9A7B3F] dark:text-[#C9A96B] hover:underline cursor-pointer"
            >
              Show All Houses
            </button>
          </div>
        ) : (
          <div className={`grid ${getGridClass(visibleBrands.length)} gap-3.5 sm:gap-4 mt-7`}>
            {visibleBrands.map((brand) => (
              <Link
                key={brand.id}
                href={brand.link || `/shop?q=${encodeURIComponent(brand.name.toLowerCase())}`}
                className={`group relative rounded-xl bg-[#FAF8F4] dark:bg-[#1B140F] border transition-all duration-300 flex flex-col justify-between overflow-hidden hover:-translate-y-0.5 hover:shadow-lg ${
                  brand.featured
                    ? 'border-[#D4BE92] dark:border-[#C9A96B]/45 hover:border-[#B69049] dark:hover:border-[#C9A96B]'
                    : 'border-[#E5DDD0] dark:border-[#32261C] hover:border-[#C9A96B]'
                }`}
              >
                {/* Top Accent Line for Featured Houses */}
                {brand.featured && (
                  <div className="h-[2px] w-full bg-gradient-to-r from-[#C9A96B]/40 via-[#C9A96B] to-[#C9A96B]/40" />
                )}

                <div className="p-3.5 sm:p-4 flex flex-col flex-1">
                  {/* Unified Warm-Alabaster Logo Plinth (guarantees dark SVG & gold crest visibility in light & dark mode) */}
                  <div className="relative h-20 sm:h-24 w-full rounded-lg bg-gradient-to-b from-[#FFFFFF] to-[#F6F0E6] border border-[#E9E0D2] flex items-center justify-center px-5 py-3 overflow-hidden transition-colors group-hover:border-[#C9A96B]/70">
                    {brand.featured && (
                      <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#1E150E]/90 text-[#DFC48C] text-[8px] font-bold uppercase tracking-[0.14em]">
                        <Sparkles className="w-2.5 h-2.5" />
                        Signature
                      </span>
                    )}

                    {brand.logoUrl ? (
                      <img
                        src={brand.logoUrl}
                        alt={`${brand.name} official logo`}
                        loading="lazy"
                        className="max-h-12 sm:max-h-14 max-w-[85%] w-auto object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center">
                        <span className="font-display text-xl sm:text-2xl font-bold tracking-[0.14em] text-[#1E150E]">
                          {getHouseMonogram(brand.name)}
                        </span>
                        <span className="text-[9px] uppercase tracking-[0.2em] text-[#9A7B3F] font-semibold">
                          Maison
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Origin + Classification Meta */}
                  <div className="mt-3.5 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9A7B3F] dark:text-[#C9A96B] truncate">
                      {brand.origin}
                    </span>
                    <span className="text-[9px] font-semibold uppercase tracking-[0.12em] px-2 py-0.5 rounded bg-[#EFE7D9] dark:bg-[#2A2018] text-[#6A5F52] dark:text-[#C4B8A8] shrink-0">
                      {brand.tier}
                    </span>
                  </div>

                  {/* House Name & Signature Specialty */}
                  <h3 className="font-display text-base sm:text-lg font-semibold text-[#111111] dark:text-[#FAF7F2] mt-1.5 leading-snug group-hover:text-[#8E6F36] dark:group-hover:text-[#DFC48C] transition-colors">
                    {brand.name}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#6E655A] dark:text-[#AFA395] mt-1 line-clamp-2 leading-relaxed">
                    {brand.specialty}
                  </p>
                </div>

                {/* Editorial Action Footer */}
                <div className="px-3.5 sm:px-4 py-2.5 border-t border-[#ECE4D7] dark:border-[#2B2017] bg-[#F5EFE5]/60 dark:bg-[#15100C]/60 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#1E150E] dark:text-[#DFC48C]">
                    Explore Vault
                  </span>
                  <span className="w-6 h-6 rounded-full border border-[#D7CCB9] dark:border-[#3D2F23] flex items-center justify-center text-[#1E150E] dark:text-[#C9A96B] transition-all duration-300 group-hover:bg-[#1E150E] group-hover:border-[#1E150E] group-hover:text-[#FAF7F2] dark:group-hover:bg-[#C9A96B] dark:group-hover:border-[#C9A96B] dark:group-hover:text-[#16100C]">
                    <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Scalable Expand/Collapse Footer when Admin Adds More Houses */}
        {hasOverflow && (
          <div className="mt-7 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#FAF8F4] dark:bg-[#1E1712] border border-[#D4BE92] dark:border-[#C9A96B]/45 text-[#1E150E] dark:text-[#FAF7F2] text-[11px] font-bold uppercase tracking-[0.18em] hover:bg-[#1E150E] hover:text-[#FAF7F2] dark:hover:bg-[#C9A96B] dark:hover:text-[#16100C] transition-colors cursor-pointer shadow-xs"
            >
              {showAll ? (
                <>
                  <span>Show Top {INITIAL_VISIBLE_LIMIT} Houses</span>
                  <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>View All {filteredBrands.length} Fragrance Houses</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
