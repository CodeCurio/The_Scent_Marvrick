'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Sparkles,
  ShoppingBag,
  Sun,
  Snowflake,
  Flower2,
  Flame,
  Clock,
  Wind,
  Star,
  Check,
  Zap,
} from 'lucide-react'
import { PRODUCTS, Product, formatINR } from '@/data/fragrances'
import { getStoredProducts } from '@/lib/services/storeService'
import { useCart } from '@/context/CartContext'

interface VibeProfile {
  id: 'winter' | 'summer' | 'autumn' | 'spring'
  tabLabel: string
  shortLabel: string
  icon: any
  tagline: string
  temperature: string
  recommendedOccasion: string
  longevityRating: string
  sillageRating: string
  complimentFactor: string
  featuredProductId: string
  alternativeProductIds: string[]
}

const VIBE_PROFILES: VibeProfile[] = [
  {
    id: 'winter',
    tabLabel: 'Royal Oud & Night',
    shortLabel: 'Royal Oud',
    icon: Snowflake,
    tagline: 'Smoky Arabian Oud, Royal Leather & Dark Amber',
    temperature: '8°C — 22°C',
    recommendedOccasion: 'VIP Galas, Cold Nights, Clubbing',
    longevityRating: '16+ Hours (Extreme Beast)',
    sillageRating: 'Room-Filling 8ft Trail',
    complimentFactor: '9.9 / 10',
    featuredProductId: 'nocturno-elixir',
    alternativeProductIds: ['laathani-extrait', 'sauvage-elixir'],
  },
  {
    id: 'summer',
    tabLabel: 'High-Heat Fresh',
    shortLabel: 'Summer Fresh',
    icon: Sun,
    tagline: 'Crisp Bergamot, Sparkling Citrus & Mineral Ambergris',
    temperature: '28°C — 44°C',
    recommendedOccasion: 'Extreme Heat, Daytime Executive, Gym & Beach',
    longevityRating: '14+ Hours High Heat',
    sillageRating: 'Radiant 6ft Cloud',
    complimentFactor: '9.8 / 10',
    featuredProductId: 'supremacy-not-only-intense',
    alternativeProductIds: ['sauvage-edt', 'invictus-parfum'],
  },
  {
    id: 'autumn',
    tabLabel: 'Date Night Gourmand',
    shortLabel: 'Date Night',
    icon: Flame,
    tagline: 'Warm Ceylon Cinnamon, Bourbon Vanilla & Glazed Apple',
    temperature: '16°C — 26°C',
    recommendedOccasion: 'Intimate Dates, Dinners, Autumn Evenings',
    longevityRating: '14+ Hours Beast Mode',
    sillageRating: 'Intoxicating Seductive Trail',
    complimentFactor: '10 / 10 (Date Night King)',
    featuredProductId: '9pm-edp',
    alternativeProductIds: ['stronger-with-you-intensely', 'layton-royal-essence'],
  },
  {
    id: 'spring',
    tabLabel: 'Romantic Floral Oud',
    shortLabel: 'Floral Oud',
    icon: Flower2,
    tagline: 'Taif Rose Petals, Peony & Creamy Sandalwood',
    temperature: '18°C — 28°C',
    recommendedOccasion: 'Weddings, Formal Brunches, Signature Daily',
    longevityRating: '12+ Hours Velvet Sillage',
    sillageRating: 'Elegant 5ft Aura',
    complimentFactor: '9.7 / 10',
    featuredProductId: 'oud-and-roses',
    alternativeProductIds: ['tobacco-vanille', 'nocturno-elixir'],
  },
]

export default function SeasonPicker() {
  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS)
  const [activeTab, setActiveTab] = useState<'winter' | 'summer' | 'autumn' | 'spring'>('winter')
  const [selectedProductId, setSelectedProductId] = useState<string>('nocturno-elixir')
  const [addedId, setAddedId] = useState<string | null>(null)
  const { addToCart } = useCart()

  useEffect(() => {
    let active = true
    const sync = async () => {
      const stored = await getStoredProducts()
      if (active) setProductsList(stored)
    }
    sync()
    window.addEventListener('tsm-products-updated', sync)
    window.addEventListener('storage', sync)
    return () => {
      active = false
      window.removeEventListener('tsm-products-updated', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const activeVibe = VIBE_PROFILES.find((v) => v.id === activeTab) || VIBE_PROFILES[0]

  // Main active product hydrated from live database/store
  const activeProduct =
    productsList.find((p) => p.id === selectedProductId) ||
    productsList.find((p) => p.id === activeVibe.featuredProductId) ||
    productsList[0]

  // Alternative recommendations
  const alternativeProducts = productsList.filter((p) =>
    activeVibe.alternativeProductIds.includes(p.id)
  )

  const handleTabChange = (tabId: 'winter' | 'summer' | 'autumn' | 'spring') => {
    setActiveTab(tabId)
    const targetVibe = VIBE_PROFILES.find((v) => v.id === tabId)
    if (targetVibe) {
      setSelectedProductId(targetVibe.featuredProductId)
    }
  }

  const handleAdd = (product: Product) => {
    addToCart(product, 1)
    setAddedId(product.id)
    setTimeout(() => setAddedId(null), 1800)
  }

  return (
    <section
      id="seasons"
      className="max-w-[1500px] mx-auto px-3 sm:px-6 lg:px-8 py-14 lg:py-22 scroll-mt-20 select-none overflow-x-clip"
    >
      {/* ════════════ SECTION HEADER ════════════ */}
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full gold-badge text-[9px] sm:text-[10px] uppercase font-bold tracking-[0.25em]">
          <Sparkles className="w-3 h-3 text-[#C8AD77]" />
          <span>Scent Concierge</span>
        </div>
        <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight">
          Find Your <span className="gold-text">Signature Scent</span>
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed px-2">
          Select your vibe to reveal your optimal olfactive match with guaranteed beast-mode sillage.
        </p>
      </div>

      {/* ════════════ 4-VIBE SELECTOR (2x2 Grid on Mobile, Flex on Desktop - NEVER CUTS OFF) ════════════ */}
      <div className="mt-6 sm:mt-8 max-w-3xl mx-auto">
        <div className="grid grid-cols-2 md:flex md:flex-row gap-2 p-1.5 rounded-2xl md:rounded-full bg-secondary/90 border border-[#C8AD77]/25 shadow-xl backdrop-blur-md">
          {VIBE_PROFILES.map((profile) => {
            const isActive = activeTab === profile.id
            const Icon = profile.icon

            return (
              <button
                key={profile.id}
                onClick={() => handleTabChange(profile.id)}
                className={`w-full py-2.5 sm:py-3 px-2 sm:px-4 rounded-xl md:rounded-full flex items-center justify-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-bold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#DFCDA4] via-[#C8AD77] to-[#9C824E] text-[#103D3C] shadow-[0_4px_16px_rgba(200, 173, 119,0.35)] font-black scale-[1.02]'
                    : 'text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${isActive ? 'text-[#103D3C]' : 'text-[#C8AD77]'}`} />
                <span className="truncate">{profile.shortLabel}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* ════════════ BESPOKE MATCH SHOWCASE ════════════ */}
      <div className="mt-6 sm:mt-8 rounded-3xl p-4 sm:p-7 lg:p-10 bg-card border border-[#C8AD77]/30 shadow-2xl relative overflow-hidden">
        {/* Background Ambient Aura */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#C8AD77]/[0.08] blur-[100px] rounded-full pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-center">
          {/* ── LEFT: BOTTLE SPOTLIGHT (lg: 5 cols) ── */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-[280px] sm:max-w-[320px] aspect-[3/4] rounded-3xl bg-gradient-to-b from-[#1C605E] via-[#165250] to-[#103D3C] border border-[#C8AD77]/30 p-4 sm:p-6 flex items-center justify-center shadow-lg dark:shadow-[0_20px_60px_rgba(10,38,37,0.8),0_0_30px_rgba(200,173,119,0.18)] group overflow-hidden">
              {/* Match Rating Pill */}
              <div className="absolute top-3 left-3 z-20 flex items-center gap-1 bg-card/95 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-[#C8AD77]/40 text-[9px] font-extrabold text-foreground shadow-lg">
                <Zap className="w-2.5 h-2.5 text-[#C8AD77] fill-current" />
                <span>98% Match</span>
              </div>

              {/* Climate Temp Badge */}
              <div className="absolute top-3 right-3 z-20 text-[9px] font-bold text-foreground bg-foreground/[0.08] backdrop-blur-md px-2 py-0.5 rounded-full border border-foreground/10">
                {activeVibe.temperature}
              </div>

              {/* Bottle Image with Zoom */}
              <div className="relative w-full h-full flex items-center justify-center">
                <Image
                  src={activeProduct.image}
                  alt={activeProduct.name}
                  fill
                  unoptimized={!activeProduct.image.startsWith('/') || activeProduct.image.startsWith('//')}
                  className="object-contain p-2 drop-shadow-[0_15px_30px_rgba(0,0,0,0.4)] dark:drop-shadow-[0_15px_30px_rgba(7,24,23,0.9)] transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Bottom Badge */}
              <div className="absolute bottom-3 inset-x-3 z-20 flex items-center justify-between text-[10px] sm:text-[11px] bg-card/95 backdrop-blur-md px-3 py-1 rounded-xl border border-[#C8AD77]/25 text-foreground">
                <span className="font-bold text-[#C8AD77] truncate">{activeProduct.badge}</span>
                <span className="text-muted-foreground shrink-0">{activeProduct.size}</span>
              </div>
            </div>
          </div>

          {/* ── RIGHT: FRAGRANCE DNA & SPECS (lg: 7 cols) ── */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-5">
            {/* Header info */}
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] sm:text-[11px] uppercase font-bold tracking-[0.25em] text-[#C8AD77]">
                  {activeProduct.house}
                </span>
                <span className="text-muted-foreground/40">·</span>
                <span className="text-xs text-muted-foreground font-medium">
                  {activeProduct.subtitle}
                </span>
              </div>

              <h3 className="font-display text-xl sm:text-2xl lg:text-3xl font-extrabold text-foreground tracking-tight mt-0.5">
                {activeProduct.name}
              </h3>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-1.5 line-clamp-2">
                {activeProduct.description}
              </p>
            </div>

            {/* Notes Pyramid Chips */}
            <div className="space-y-1">
              <span className="text-[9px] uppercase font-bold tracking-wider text-[#C8AD77] block">
                Accord Pyramid:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {activeProduct.notes.map((note, i) => (
                  <span
                    key={i}
                    className="text-[11px] px-2.5 py-0.5 rounded-lg bg-foreground/[0.04] text-foreground border border-[#C8AD77]/30 font-medium"
                  >
                    ✦ {note}
                  </span>
                ))}
              </div>
            </div>

            {/* Performance Spec Radar Grid (Live Backend Product Metrics) */}
            <div className="grid grid-cols-1 xs:grid-cols-3 gap-2 sm:gap-3 pt-1">
              <div className="p-2.5 sm:p-3 rounded-xl bg-foreground/[0.03] border border-[#C8AD77]/20 space-y-0.5">
                <div className="flex items-center gap-1 text-[#C8AD77] text-[10px] font-bold">
                  <Clock className="w-3 h-3" />
                  <span>Longevity</span>
                </div>
                <p className="text-[11px] sm:text-xs font-extrabold text-foreground">
                  {activeProduct.longevity || activeVibe.longevityRating}
                </p>
              </div>

              <div className="p-2.5 sm:p-3 rounded-xl bg-foreground/[0.03] border border-[#C8AD77]/20 space-y-0.5">
                <div className="flex items-center gap-1 text-[#C8AD77] text-[10px] font-bold">
                  <Wind className="w-3 h-3" />
                  <span>Projection</span>
                </div>
                <p className="text-[11px] sm:text-xs font-extrabold text-foreground">
                  {activeProduct.sillage || activeVibe.sillageRating}
                </p>
              </div>

              <div className="p-2.5 sm:p-3 rounded-xl bg-foreground/[0.03] border border-[#C8AD77]/20 space-y-0.5">
                <div className="flex items-center gap-1 text-[#C8AD77] text-[10px] font-bold">
                  <Star className="w-3 h-3 fill-current" />
                  <span>Compliment</span>
                </div>
                <p className="text-[11px] sm:text-xs font-extrabold text-foreground">
                  {activeProduct.complimentScore || activeVibe.complimentFactor}
                </p>
              </div>
            </div>

            {/* Price & Purchase Actions */}
            <div className="pt-3 border-t border-[#C8AD77]/20 flex items-center justify-between gap-3">
              <div>
                <span className="text-[9px] uppercase font-bold text-muted-foreground block">
                  Sealed 100ML
                </span>
                <div className="font-display text-xl sm:text-2xl font-extrabold text-foreground">
                  {formatINR(activeProduct.price)}
                </div>
              </div>

              <button
                onClick={() => handleAdd(activeProduct)}
                className={`px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer shadow-lg ${
                  addedId === activeProduct.id
                    ? 'bg-primary text-primary-foreground scale-105 shadow-primary/20'
                    : 'gold-button hover:scale-105'
                }`}
              >
                {addedId === activeProduct.id ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Added
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-3.5 h-3.5 text-[#103D3C]" /> Add to Bag
                  </>
                )}
              </button>
            </div>

            {/* Alternative Complementary Matches (Quick Switcher) */}
            {alternativeProducts.length > 0 && (
              <div className="pt-2 border-t border-[#C8AD77]/15 flex items-center gap-2">
                <span className="text-[9px] uppercase font-bold tracking-wider text-muted-foreground shrink-0">
                  Also Matches:
                </span>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                  {alternativeProducts.map((alt) => (
                    <button
                      key={alt.id}
                      onClick={() => setSelectedProductId(alt.id)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0 ${
                        selectedProductId === alt.id
                          ? 'bg-[#C8AD77]/25 text-foreground border border-[#C8AD77]'
                          : 'bg-foreground/[0.04] text-muted-foreground hover:text-foreground border border-[#C8AD77]/20'
                      }`}
                    >
                      <span className="truncate max-w-[120px]">{alt.name}</span>
                      <span className="text-[#C8AD77] font-black">{formatINR(alt.price)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
