'use client'

import React, { useState, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ShoppingBag,
  Star,
  Check,
  Flame,
  ArrowUpRight,
  X,
  Sparkles,
  ShieldCheck,
  Crown,
  Zap,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { PRODUCTS, Product, formatINR } from '@/data/fragrances'
import { useCart } from '@/context/CartContext'

export default function ProductCatalog() {
  const { addToCart } = useCart()
  const [activeTab, setActiveTab] = useState<'all' | 'middle-eastern' | 'french-niche'>('all')
  const [addedId, setAddedId] = useState<string | null>(null)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  const filteredProducts = PRODUCTS.filter((p) => {
    if (activeTab === 'all') return true
    return p.category === activeTab
  })

  const middleEasternCount = PRODUCTS.filter((p) => p.category === 'middle-eastern').length
  const frenchNicheCount = PRODUCTS.filter((p) => p.category === 'french-niche').length

  // Auto-scroll loop only when section is visible in viewport
  React.useEffect(() => {
    if (isPaused) return
    let isVisible = false

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
    })

    if (scrollContainerRef.current) {
      observer.observe(scrollContainerRef.current)
    }

    const timer = setInterval(() => {
      if (isVisible && scrollContainerRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current
        const maxScroll = scrollWidth - clientWidth - 10
        if (scrollLeft >= maxScroll) {
          scrollContainerRef.current.scrollTo({ left: 0, behavior: 'smooth' })
        } else {
          scrollContainerRef.current.scrollBy({ left: 350, behavior: 'smooth' })
        }
      }
    }, 3800)

    return () => {
      observer.disconnect()
      clearInterval(timer)
    }
  }, [isPaused, filteredProducts])

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 370
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      })
    }
  }

  const handleAdd = (product: Product, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    addToCart(product, 1)
    setAddedId(product.id)
    setTimeout(() => setAddedId(null), 1800)
  }

  const getBadgeIcon = (badge: string) => {
    const lower = badge.toLowerCase()
    if (lower.includes('royal') || lower.includes('grail')) return <Crown className="w-3 h-3 text-[#C5A059]" />
    if (lower.includes('beast') || lower.includes('victory')) return <Zap className="w-3 h-3 text-[#C5A059]" />
    if (lower.includes('artisanal') || lower.includes('signature')) return <Sparkles className="w-3 h-3 text-[#C5A059]" />
    return <Flame className="w-3 h-3 text-[#C5A059]" />
  }

  return (
    <section id="catalog" className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 scroll-mt-20">
      {/* Header & Controls in One Balanced Line */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#C5A059]/15">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full gold-badge text-[10px] uppercase font-bold tracking-[0.28em]">
            <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Vault Curation · Sealed Full-Size Only</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#FAF6ED] tracking-tight">
            Curated Fragrance Masterpieces
          </h2>
          <p className="text-xs sm:text-sm text-[#B8B2A7] max-w-xl font-normal leading-relaxed">
            100% full-size factory-sealed collector editions from top Middle Eastern and French niche houses.
          </p>
        </div>

        {/* Filter Navigation Tabs + Carousel Arrows */}
        <div className="flex items-center gap-3 self-start lg:self-auto shrink-0">
          {/* Single-line Filter Tabs (No wrapping) */}
          <div className="flex items-center flex-nowrap overflow-x-auto no-scrollbar gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-[#141419] border border-[#C5A059]/30 shadow-2xl">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3.5 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
                activeTab === 'all'
                  ? 'gold-button shadow-lg shadow-[#C5A059]/25 scale-100'
                  : 'text-[#B8B2A7] hover:text-[#FAF6ED] hover:bg-white/[0.04]'
              }`}
            >
              <span>All Masterpieces</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                activeTab === 'all' ? 'bg-[#0B0B0D] text-[#FAF6ED]' : 'bg-white/[0.08] text-[#B8B2A7]'
              }`}>
                {PRODUCTS.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('middle-eastern')}
              className={`px-3.5 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
                activeTab === 'middle-eastern'
                  ? 'gold-button shadow-lg shadow-[#C5A059]/25 scale-100'
                  : 'text-[#B8B2A7] hover:text-[#FAF6ED] hover:bg-white/[0.04]'
              }`}
            >
              <span>Middle Eastern</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                activeTab === 'middle-eastern' ? 'bg-[#0B0B0D] text-[#FAF6ED]' : 'bg-white/[0.08] text-[#B8B2A7]'
              }`}>
                {middleEasternCount}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('french-niche')}
              className={`px-3.5 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
                activeTab === 'french-niche'
                  ? 'gold-button shadow-lg shadow-[#C5A059]/25 scale-100'
                  : 'text-[#B8B2A7] hover:text-[#FAF6ED] hover:bg-white/[0.04]'
              }`}
            >
              <span>French Niche & Icons</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                activeTab === 'french-niche' ? 'bg-[#0B0B0D] text-[#FAF6ED]' : 'bg-white/[0.08] text-[#B8B2A7]'
              }`}>
                {frenchNicheCount}
              </span>
            </button>
          </div>

          {/* Carousel Arrow Controls */}
          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => handleScroll('left')}
              aria-label="Scroll Left"
              className="p-2.5 rounded-xl bg-[#141419] text-[#FAF6ED] hover:text-[#C5A059] border border-[#C5A059]/30 hover:border-[#C5A059] transition-all cursor-pointer shadow-md hover:scale-105 active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleScroll('right')}
              aria-label="Scroll Right"
              className="p-2.5 rounded-xl bg-[#141419] text-[#FAF6ED] hover:text-[#C5A059] border border-[#C5A059]/30 hover:border-[#C5A059] transition-all cursor-pointer shadow-md hover:scale-105 active:scale-95"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Smooth Horizontal Carousel Slider with Auto-Scroll & Pause-on-Hover */}
      <div
        ref={scrollContainerRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className="mt-8 flex items-stretch gap-6 overflow-x-auto pb-6 pt-2 scroll-smooth snap-x snap-mandatory no-scrollbar"
      >
        {filteredProducts.map((product) => {
          const discountPercent = product.originalPrice
            ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
            : 0

          return (
            <div
              key={product.id}
              onClick={() => setSelectedProduct(product)}
              className="w-[290px] sm:w-[330px] md:w-[350px] shrink-0 snap-start group relative bg-gradient-to-b from-[#15151B] via-[#131317] to-[#0E0E12] rounded-3xl p-5 sm:p-6 border border-[#C5A059]/20 hover:border-[#C5A059]/70 hover:shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_35px_rgba(197,160,89,0.15)] transition-all duration-500 flex flex-col justify-between cursor-pointer overflow-hidden select-none"
            >
              {/* Ambient hover glow */}
              <div className="absolute top-0 right-0 w-48 h-48 bg-[#C5A059]/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

              <div>
                {/* Top Badges & Rating */}
                <div className="flex items-center justify-between gap-2 z-10 relative">
                  <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider gold-badge flex items-center gap-1.5 shadow-sm">
                    {getBadgeIcon(product.badge)}
                    <span>{product.badge}</span>
                  </span>

                  <div className="flex items-center gap-1.5 text-xs text-[#FAF6ED] bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/[0.08]">
                    <Star className="w-3.5 h-3.5 fill-[#C5A059] text-[#C5A059]" />
                    <span className="font-extrabold text-[11px]">{product.rating}</span>
                    <span className="text-[#8E877D] text-[10px]">
                      ({product.reviewsCount})
                    </span>
                  </div>
                </div>

                {/* Product Showcase Podium */}
                <div className="my-5 relative w-full h-60 sm:h-64 rounded-2xl bg-gradient-to-b from-[#FAF8F5] via-[#F3EDE3] to-[#E5DCD0] flex items-center justify-center p-4 overflow-hidden border border-[#C5A059]/30 shadow-inner group-hover:border-[#C5A059]/60 transition-all duration-500">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-contain p-4 mix-blend-multiply transition-transform duration-700 group-hover:scale-110"
                    sizes="(max-width: 768px) 290px, 350px"
                  />

                  {/* Quick View Floating Pill */}
                  <div className="absolute bottom-3 inset-x-4 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 flex items-center justify-center">
                    <span className="bg-[#0B0B0D]/90 backdrop-blur-md text-[#FAF6ED] text-[11px] uppercase font-extrabold tracking-wider px-4 py-1.5 rounded-full flex items-center gap-1.5 border border-[#C5A059]/50 shadow-xl">
                      <span>Quick View & Notes</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#C5A059]" />
                    </span>
                  </div>
                </div>

                {/* House & Concentration Header */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#C5A059] font-extrabold truncate">
                    {product.house}
                  </p>
                  <span className="text-[10px] text-[#A8A196] font-semibold bg-white/[0.04] px-2.5 py-0.5 rounded-full border border-white/[0.08] whitespace-nowrap">
                    {product.size}
                  </span>
                </div>

                {/* Fragrance Name */}
                <Link
                  href={`/product/${product.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="block hover:text-[#C5A059] transition-colors"
                >
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#FAF6ED] group-hover:text-[#F5E8C7] transition-colors leading-snug mt-1.5 line-clamp-1">
                    {product.name}
                  </h3>
                </Link>

                {/* Olfactory Notes Tags */}
                <div className="flex flex-wrap gap-1.5 pt-3">
                  {product.notes.slice(0, 3).map((note, nIdx) => (
                    <span
                      key={nIdx}
                      className="text-[10px] sm:text-[11px] px-2.5 py-0.5 rounded-md bg-white/[0.04] border border-[#C5A059]/20 text-[#E8E2D5] font-medium"
                    >
                      {note}
                    </span>
                  ))}
                </div>
              </div>

              {/* Pricing & Add to Bag Footer */}
              <div className="pt-4 mt-5 border-t border-white/[0.08] flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-baseline gap-2">
                    <p className="font-display text-xl sm:text-2xl font-extrabold text-[#FAF6ED]">
                      {formatINR(product.price)}
                    </p>
                    {discountPercent > 0 && (
                      <span className="text-[10px] font-bold text-[#C5A059] bg-[#C5A059]/15 px-1.5 py-0.5 rounded border border-[#C5A059]/30">
                        -{discountPercent}%
                      </span>
                    )}
                  </div>
                  {product.originalPrice && (
                    <p className="text-[11px] text-[#7A746B] line-through">
                      {formatINR(product.originalPrice)}
                    </p>
                  )}
                </div>

                <button
                  onClick={(e) => handleAdd(product, e)}
                  aria-label={`Add ${product.name} to bag`}
                  className={`px-4 sm:px-5 py-2.5 rounded-full flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider transition-all duration-300 cursor-pointer shadow-md whitespace-nowrap shrink-0 ${
                    addedId === product.id
                      ? 'bg-[#FAF6ED] text-[#0B0B0D] scale-105 shadow-white/20'
                      : 'gold-button hover:scale-105'
                  }`}
                >
                  {addedId === product.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#0B0B0D]" />
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-3.5 h-3.5 text-[#0B0B0D]" />
                      <span>Add</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Quick View Detailed Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-[#131318] rounded-3xl p-6 sm:p-9 max-w-3xl w-full border border-[#C5A059]/40 relative shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Ambient modal glow */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-[#C5A059]/10 rounded-full blur-3xl pointer-events-none" />

            <button
              onClick={() => setSelectedProduct(null)}
              aria-label="Close details"
              className="absolute top-5 right-5 p-2.5 rounded-full bg-white/[0.06] text-[#FAF6ED] hover:text-[#C5A059] hover:scale-105 transition-transform cursor-pointer border border-[#C5A059]/30 z-20"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="relative h-72 sm:h-96 w-full rounded-2xl bg-gradient-to-b from-[#FAF8F5] via-[#F3EDE3] to-[#E5DCD0] p-6 flex items-center justify-center border border-[#C5A059]/30 shadow-inner">
                <Image
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  fill
                  className="object-contain p-4 mix-blend-multiply"
                />
                <div className="absolute bottom-3 left-3 bg-[#0B0B0D]/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-[#F5E8C7] uppercase tracking-wider border border-[#C5A059]/30 flex items-center gap-1.5">
                  <ShieldCheck className="w-3 h-3 text-[#C5A059]" /> 100% Sealed Original
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase font-extrabold tracking-[0.25em] text-[#C5A059]">
                    {selectedProduct.house}
                  </span>
                  <span className="text-xs text-[#7A746B]">·</span>
                  <span className="text-xs text-[#A8A196] font-semibold">
                    {selectedProduct.size}
                  </span>
                </div>

                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#FAF6ED] leading-tight">
                  {selectedProduct.name}
                </h3>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-xs text-[#FAF6ED] bg-white/[0.05] px-3 py-1 rounded-full border border-white/[0.1]">
                    <Star className="w-3.5 h-3.5 fill-[#C5A059] text-[#C5A059]" />
                    <span className="font-bold">{selectedProduct.rating}</span>
                    <span className="text-[#8E877D] text-[10px]">
                      ({selectedProduct.reviewsCount} verified reviews)
                    </span>
                  </div>

                  <span className="text-xs font-bold text-[#A8E6CF] flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#34D399] animate-pulse" /> In Stock
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#B8B2A7] leading-relaxed font-normal">
                  {selectedProduct.description}
                </p>

                <div className="space-y-2 pt-3 border-t border-white/[0.08]">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#C5A059]">
                    Signature Olfactory Pyramid
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedProduct.notes.map((n, i) => (
                      <span
                        key={i}
                        className="text-xs px-3 py-1 rounded-lg bg-white/[0.05] text-[#F5E8C7] border border-[#C5A059]/30 font-semibold"
                      >
                        {n}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-t border-white/[0.08]">
                  <div>
                    <span className="font-display text-3xl font-extrabold text-[#FAF6ED] block">
                      {formatINR(selectedProduct.price)}
                    </span>
                    {selectedProduct.originalPrice && (
                      <span className="text-xs text-[#7A746B] line-through block">
                        {formatINR(selectedProduct.originalPrice)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <Link
                      href={`/product/${selectedProduct.id}`}
                      className="px-5 py-3 rounded-full text-xs font-bold text-[#F5E8C7] hover:text-[#FAF6ED] bg-white/[0.06] hover:bg-white/10 border border-[#C5A059]/40 text-center transition-all"
                    >
                      Full Details &amp; Radar →
                    </Link>
                    <button
                      onClick={() => {
                        handleAdd(selectedProduct)
                        setSelectedProduct(null)
                      }}
                      className="gold-button px-7 py-3 rounded-full text-xs font-extrabold uppercase tracking-wider cursor-pointer shadow-lg shadow-[#C5A059]/25 flex items-center justify-center gap-2"
                    >
                      <ShoppingBag className="w-4 h-4 text-[#0B0B0D]" />
                      <span>Add to Bag</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
