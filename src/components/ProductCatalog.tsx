'use client'

import React, { useState, useRef, useEffect } from 'react'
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
import { getStoredProducts } from '@/lib/services/storeService'
import { useCart } from '@/context/CartContext'

export default function ProductCatalog() {
  const { addToCart } = useCart()
  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS)
  const [activeTab, setActiveTab] = useState<'all' | 'middle-eastern' | 'french-niche'>('all')
  const [addedId, setAddedId] = useState<string | null>(null)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [quickViewImg, setQuickViewImg] = useState<string | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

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

  useEffect(() => {
    setQuickViewImg(selectedProduct?.image || null)
  }, [selectedProduct])

  const filteredProducts = productsList.filter((p) => {
    if (activeTab === 'all') return true
    return p.category === activeTab
  })

  const middleEasternCount = productsList.filter((p) => p.category === 'middle-eastern').length
  const frenchNicheCount = productsList.filter((p) => p.category === 'french-niche').length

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
    if (lower.includes('royal') || lower.includes('grail')) return <Crown className="w-3 h-3 text-[#C8AD77]" />
    if (lower.includes('beast') || lower.includes('victory')) return <Zap className="w-3 h-3 text-[#C8AD77]" />
    if (lower.includes('artisanal') || lower.includes('signature')) return <Sparkles className="w-3 h-3 text-[#C8AD77]" />
    return <Flame className="w-3 h-3 text-[#C8AD77]" />
  }

  return (
    <section id="catalog" className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 scroll-mt-20">
      {/* Header & Controls in One Balanced Line */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#C8AD77]/15">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full gold-badge text-[10px] uppercase font-bold tracking-[0.28em]">
            <Sparkles className="w-3.5 h-3.5 text-[#C8AD77]" />
            <span>Vault Curation · Sealed Full-Size Only</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight">
            Curated Fragrance Masterpieces
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl font-normal leading-relaxed">
            100% full-size factory-sealed collector editions from top Middle Eastern and French niche houses.
          </p>
        </div>

        {/* Filter Navigation Tabs + Carousel Arrows */}
        <div className="flex items-center gap-3 self-start lg:self-auto shrink-0">
          {/* Single-line Filter Tabs (No wrapping) */}
          <div className="flex items-center flex-nowrap overflow-x-auto no-scrollbar gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-secondary border border-[#C8AD77]/30 shadow-2xl">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3.5 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
                activeTab === 'all'
                  ? 'gold-button shadow-lg shadow-[#C8AD77]/25 scale-100'
                  : 'text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]'
              }`}
            >
              <span>All Masterpieces</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                activeTab === 'all' ? 'bg-background text-foreground' : 'bg-foreground/[0.08] text-muted-foreground'
              }`}>
                {PRODUCTS.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('middle-eastern')}
              className={`px-3.5 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
                activeTab === 'middle-eastern'
                  ? 'gold-button shadow-lg shadow-[#C8AD77]/25 scale-100'
                  : 'text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]'
              }`}
            >
              <span>Middle Eastern</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                activeTab === 'middle-eastern' ? 'bg-background text-foreground' : 'bg-foreground/[0.08] text-muted-foreground'
              }`}>
                {middleEasternCount}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('french-niche')}
              className={`px-3.5 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
                activeTab === 'french-niche'
                  ? 'gold-button shadow-lg shadow-[#C8AD77]/25 scale-100'
                  : 'text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]'
              }`}
            >
              <span>French Niche & Icons</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                activeTab === 'french-niche' ? 'bg-background text-foreground' : 'bg-foreground/[0.08] text-muted-foreground'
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
              className="p-2.5 rounded-xl bg-secondary text-foreground hover:text-[#C8AD77] border border-[#C8AD77]/30 hover:border-[#C8AD77] transition-all cursor-pointer shadow-md hover:scale-105 active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleScroll('right')}
              aria-label="Scroll Right"
              className="p-2.5 rounded-xl bg-secondary text-foreground hover:text-[#C8AD77] border border-[#C8AD77]/30 hover:border-[#C8AD77] transition-all cursor-pointer shadow-md hover:scale-105 active:scale-95"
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
              className="w-[290px] sm:w-[330px] md:w-[350px] shrink-0 snap-start group relative bg-card dark:bg-gradient-to-b dark:from-[#15151B] dark:via-[#174947] dark:to-[#0E0E12] rounded-3xl p-5 sm:p-6 border border-[#C8AD77]/25 hover:border-[#C8AD77]/70 shadow-lg hover:shadow-[0_20px_50px_rgba(0,0,0,0.1),0_0_35px_rgba(200, 173, 119,0.15)] dark:hover:shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_35px_rgba(200, 173, 119,0.15)] transition-all duration-500 flex flex-col justify-between cursor-pointer overflow-hidden select-none"
            >
              {/* Ambient hover glow */}
              <div className="absolute top-0 right-0 w-48 h-48 bg-[#C8AD77]/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

              <div>
                {/* Top Badges & Rating */}
                <div className="flex items-center justify-between gap-2 z-10 relative">
                  <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider gold-badge flex items-center gap-1.5 shadow-sm">
                    {getBadgeIcon(product.badge)}
                    <span>{product.badge}</span>
                  </span>

                  <div className="flex items-center gap-1.5 text-xs text-foreground bg-foreground/[0.04] px-2.5 py-1 rounded-full border border-[#C8AD77]/25">
                    <Star className="w-3.5 h-3.5 fill-[#C8AD77] text-[#C8AD77]" />
                    <span className="font-extrabold text-[11px]">{product.rating}</span>
                    <span className="text-muted-foreground text-[10px]">
                      ({product.reviewsCount})
                    </span>
                  </div>
                </div>

                {/* Product Showcase Podium */}
                <div className="my-5 relative w-full h-60 sm:h-64 rounded-2xl bg-gradient-to-b from-[#FAF8F5] via-[#F3EDE3] to-[#E5DCD0] flex items-center justify-center p-4 overflow-hidden border border-[#C8AD77]/30 shadow-inner group-hover:border-[#C8AD77]/60 transition-all duration-500">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    unoptimized={!product.image.startsWith('/') || product.image.startsWith('//')}
                    className={`object-contain p-4 transition-transform duration-700 group-hover:scale-110 ${
                      product.image.startsWith('data:') ? '' : 'mix-blend-multiply dark:mix-blend-normal'
                    }`}
                    sizes="(max-width: 768px) 290px, 350px"
                  />

                  {/* Quick View Floating Pill */}
                  <div className="absolute bottom-3 inset-x-4 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 flex items-center justify-center">
                    <span className="bg-card/90 backdrop-blur-md text-foreground text-[11px] uppercase font-extrabold tracking-wider px-4 py-1.5 rounded-full flex items-center gap-1.5 border border-[#C8AD77]/50 shadow-xl">
                      <span>Quick View & Notes</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#C8AD77]" />
                    </span>
                  </div>
                </div>

                {/* House & Concentration Header */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#C8AD77] font-extrabold truncate">
                    {product.house}
                  </p>
                  <span className="text-[10px] text-muted-foreground font-semibold bg-foreground/[0.04] px-2.5 py-0.5 rounded-full border border-[#C8AD77]/20 whitespace-nowrap">
                    {product.size}
                  </span>
                </div>

                {/* Fragrance Name */}
                <Link
                  href={`/product/${product.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="block hover:text-[#C8AD77] transition-colors"
                >
                  <h3 className="font-display text-lg sm:text-xl font-bold text-foreground group-hover:text-foreground transition-colors leading-snug mt-1.5 line-clamp-1">
                    {product.name}
                  </h3>
                </Link>

                {/* Olfactory Notes Tags */}
                <div className="flex flex-wrap gap-1.5 pt-3">
                  {product.notes.slice(0, 3).map((note, nIdx) => (
                    <span
                      key={nIdx}
                      className="text-[10px] sm:text-[11px] px-2.5 py-0.5 rounded-md bg-foreground/[0.04] border border-[#C8AD77]/20 text-foreground dark:text-[#E8E2D5] font-medium"
                    >
                      {note}
                    </span>
                  ))}
                </div>
              </div>

              {/* Pricing & Add to Bag Footer */}
              <div className="pt-4 mt-5 border-t border-[#C8AD77]/20 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-baseline gap-2">
                    <p className="font-display text-xl sm:text-2xl font-extrabold text-foreground">
                      {formatINR(product.price)}
                    </p>
                    {discountPercent > 0 && (
                      <span className="text-[10px] font-bold text-[#C8AD77] bg-[#C8AD77]/15 px-1.5 py-0.5 rounded border border-[#C8AD77]/30">
                        -{discountPercent}%
                      </span>
                    )}
                  </div>
                  {product.originalPrice && (
                    <p className="text-[11px] text-muted-foreground line-through">
                      {formatINR(product.originalPrice)}
                    </p>
                  )}
                </div>

                <button
                  onClick={(e) => handleAdd(product, e)}
                  aria-label={`Add ${product.name} to bag`}
                  className={`px-4 sm:px-5 py-2.5 rounded-full flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider transition-all duration-300 cursor-pointer shadow-md whitespace-nowrap shrink-0 ${
                    addedId === product.id
                      ? 'bg-primary text-primary-foreground scale-105 shadow-primary/20'
                      : 'gold-button hover:scale-105'
                  }`}
                >
                  {addedId === product.id ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-3.5 h-3.5 text-[#103D3C]" />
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#185553]/90 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-card rounded-3xl p-6 sm:p-9 max-w-3xl w-full border border-[#C8AD77]/40 relative shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Ambient modal glow */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-[#C8AD77]/10 rounded-full blur-3xl pointer-events-none" />

            <button
              onClick={() => setSelectedProduct(null)}
              aria-label="Close details"
              className="absolute top-5 right-5 p-2.5 rounded-full bg-foreground/[0.06] text-foreground hover:text-[#C8AD77] hover:scale-105 transition-transform cursor-pointer border border-[#C8AD77]/30 z-20"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="space-y-3">
                <div className="relative h-72 sm:h-96 w-full rounded-2xl bg-gradient-to-b from-[#FAF8F5] via-[#F3EDE3] to-[#E5DCD0] p-6 flex items-center justify-center border border-[#C8AD77]/30 shadow-inner">
                  <Image
                    src={quickViewImg || selectedProduct.image}
                    alt={selectedProduct.name}
                    fill
                    unoptimized={
                      !(quickViewImg || selectedProduct.image).startsWith('/') ||
                      (quickViewImg || selectedProduct.image).startsWith('//')
                    }
                    className={`object-contain p-4 ${
                      (quickViewImg || selectedProduct.image).startsWith('data:')
                        ? ''
                        : 'mix-blend-multiply dark:mix-blend-normal'
                    }`}
                  />
                  <div className="absolute bottom-3 left-3 bg-background/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-foreground uppercase tracking-wider border border-[#C8AD77]/30 flex items-center gap-1.5">
                    <ShieldCheck className="w-3 h-3 text-[#C8AD77]" /> 100% Sealed Original
                  </div>
                </div>
                {selectedProduct.gallery && selectedProduct.gallery.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {selectedProduct.gallery.map((g, gIdx) => {
                      const activeUrl = quickViewImg || selectedProduct.image
                      const isSel = g.url === activeUrl
                      return (
                        <button
                          key={`${g.url.slice(0, 32)}-${gIdx}`}
                          type="button"
                          onClick={() => setQuickViewImg(g.url)}
                          className={`relative w-12 h-12 rounded-lg overflow-hidden border shrink-0 cursor-pointer ${
                            isSel
                              ? 'border-[#C8AD77] ring-2 ring-[#C8AD77]/70'
                              : 'border-[#C8AD77]/20 opacity-75 hover:opacity-100'
                          }`}
                        >
                          <Image
                            src={g.url}
                            alt={g.alt || selectedProduct.name}
                            fill
                            unoptimized={!g.url.startsWith('/') || g.url.startsWith('//')}
                            className="object-cover"
                          />
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase font-extrabold tracking-[0.25em] text-[#C8AD77]">
                    {selectedProduct.house}
                  </span>
                  <span className="text-xs text-[#7A746B]">·</span>
                  <span className="text-xs text-muted-foreground font-semibold">
                    {selectedProduct.size}
                  </span>
                </div>

                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground leading-tight">
                  {selectedProduct.name}
                </h3>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-xs text-foreground bg-foreground/[0.05] px-3 py-1 rounded-full border border-[#C8AD77]/25">
                    <Star className="w-3.5 h-3.5 fill-[#C8AD77] text-[#C8AD77]" />
                    <span className="font-bold">{selectedProduct.rating}</span>
                    <span className="text-muted-foreground text-[10px]">
                      ({selectedProduct.reviewsCount} verified reviews)
                    </span>
                  </div>

                  <span className="text-xs font-bold text-[#10B981] dark:text-[#A8E6CF] flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" /> In Stock
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-normal">
                  {selectedProduct.description}
                </p>

                <div className="space-y-2 pt-3 border-t border-[#C8AD77]/20">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#C8AD77]">
                    Signature Olfactory Pyramid
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedProduct.notes.map((n, i) => (
                      <span
                        key={i}
                        className="text-xs px-3 py-1 rounded-lg bg-foreground/[0.05] text-foreground border border-[#C8AD77]/30 font-semibold"
                      >
                        {n}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-t border-[#C8AD77]/20">
                  <div>
                    <span className="font-display text-3xl font-extrabold text-foreground block">
                      {formatINR(selectedProduct.price)}
                    </span>
                    {selectedProduct.originalPrice && (
                      <span className="text-xs text-muted-foreground line-through block">
                        {formatINR(selectedProduct.originalPrice)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <Link
                      href={`/product/${selectedProduct.id}`}
                      className="px-5 py-3 rounded-full text-xs font-bold text-foreground hover:text-foreground bg-foreground/[0.06] hover:bg-foreground/10 border border-[#C8AD77]/40 text-center transition-all"
                    >
                      Full Details &amp; Radar →
                    </Link>
                    <button
                      onClick={() => {
                        handleAdd(selectedProduct)
                        setSelectedProduct(null)
                      }}
                      className="gold-button px-7 py-3 rounded-full text-xs font-extrabold uppercase tracking-wider cursor-pointer shadow-lg shadow-[#C8AD77]/25 flex items-center justify-center gap-2"
                    >
                      <ShoppingBag className="w-4 h-4 text-[#103D3C]" />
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
