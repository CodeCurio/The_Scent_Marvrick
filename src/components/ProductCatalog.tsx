'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ShoppingBag,
  Star,
  Check,
  ArrowUpRight,
  X,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { PRODUCTS, Product, ProductVariantSummary, formatINR } from '@/data/fragrances'
import { getStoredProducts } from '@/lib/services/storeService'
import { useCart } from '@/context/CartContext'

type AudienceTab = 'all' | 'men' | 'women' | 'unisex' | 'middle-eastern' | 'french-niche'
type ScentPill = 'all' | 'fresh' | 'woody' | 'sweet' | 'floral' | 'spicy'

const AUDIENCE_TABS: { id: AudienceTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'men', label: 'Men' },
  { id: 'women', label: 'Women' },
  { id: 'unisex', label: 'Unisex' },
  { id: 'middle-eastern', label: 'Middle Eastern' },
  { id: 'french-niche', label: 'French Niche' },
]

const SCENT_PILLS: { id: ScentPill; label: string; keywords: string[] }[] = [
  { id: 'all', label: 'All Scents', keywords: [] },
  { id: 'fresh', label: 'Fresh & Citrus', keywords: ['bergamot', 'citrus', 'mint', 'lemon', 'aquatic', 'marine', 'fresh', 'grapefruit', 'apple'] },
  { id: 'woody', label: 'Woody & Oud', keywords: ['oud', 'wood', 'cedar', 'sandalwood', 'vetiver', 'agarwood', 'patchouli', 'leather'] },
  { id: 'sweet', label: 'Sweet & Vanilla', keywords: ['vanilla', 'tonka', 'caramel', 'praline', 'honey', 'cinnamon', 'gourmand', 'chestnut'] },
  { id: 'floral', label: 'Floral', keywords: ['rose', 'lavender', 'jasmine', 'iris', 'peony', 'neroli', 'floral', 'violet'] },
  { id: 'spicy', label: 'Spicy & Amber', keywords: ['amber', 'saffron', 'pepper', 'spice', 'incense', 'tobacco', 'musk', 'cardamom'] },
]

export default function ProductCatalog() {
  const { addToCart } = useCart()
  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS)
  const [audienceTab, setAudienceTab] = useState<AudienceTab>('all')
  const [scentPill, setScentPill] = useState<ScentPill>('all')
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({})
  const [addedId, setAddedId] = useState<string | null>(null)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [quickViewImg, setQuickViewImg] = useState<string | null>(null)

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

  const filteredProducts = useMemo(() => {
    const activeScentObj = SCENT_PILLS.find((s) => s.id === scentPill)

    return productsList.filter((p) => {
      if (audienceTab === 'men' || audienceTab === 'women' || audienceTab === 'unisex') {
        if (p.gender && p.gender !== audienceTab) return false
        if (!p.gender && audienceTab !== 'unisex') return false
      } else if (audienceTab === 'middle-eastern' || audienceTab === 'french-niche') {
        if (p.category !== audienceTab) return false
      }

      if (activeScentObj && activeScentObj.keywords.length > 0) {
        const haystack = [
          p.subtitle || '',
          p.description || '',
          ...(p.notes || []),
          ...(p.topNotes || []),
          ...(p.heartNotes || []),
          ...(p.baseNotes || []),
        ]
          .join(' ')
          .toLowerCase()
        const matchesScent = activeScentObj.keywords.some((kw) => haystack.includes(kw))
        if (!matchesScent) return false
      }

      return true
    })
  }, [productsList, audienceTab, scentPill])

  const visibleProducts = filteredProducts.slice(0, 8)

  const getActiveVariant = (product: Product): ProductVariantSummary | null => {
    const activeVariants = (product.variants || []).filter((v) => v.is_active !== false)
    if (activeVariants.length === 0) return null
    const chosenId = selectedVariants[product.id]
    if (chosenId) {
      const found = activeVariants.find((v) => v.id === chosenId)
      if (found) return found
    }
    const parsedVol = parseInt(product.size || '', 10)
    return (
      (!Number.isNaN(parsedVol) && activeVariants.find((v) => v.volume_ml === parsedVol)) ||
      activeVariants[0]
    )
  }

  const handleAdd = (
    product: Product,
    variant: ProductVariantSummary | null,
    e?: React.MouseEvent
  ) => {
    if (e) e.stopPropagation()
    addToCart(product, 1, variant)
    setAddedId(product.id)
    setTimeout(() => setAddedId(null), 1600)
  }

  return (
    <section id="catalog" className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 lg:py-16 scroll-mt-20">
      {/* Clean Centered Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2.5">
        <p className="text-[11px] uppercase font-semibold tracking-[0.24em] text-[#8C6D3F] dark:text-[#C8AD77]">
          Bestsellers &amp; New Arrivals
        </p>
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-foreground tracking-tight">
          Discover <span className="font-normal text-muted-foreground">Scents</span>
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
          100% authentic, factory-sealed perfumes curated for Indian weather. Pick a scent style below.
        </p>

        {/* Tier 1: Audience / Collection Tabs */}
        <div className="pt-3 flex items-center justify-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar border-b border-[#E5DDD0] dark:border-[#36291E]">
          {AUDIENCE_TABS.map((tab) => {
            const isActive = audienceTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setAudienceTab(tab.id)}
                className={`pb-2.5 text-xs uppercase tracking-[0.16em] font-semibold whitespace-nowrap transition-colors cursor-pointer border-b-2 -mb-px ${
                  isActive
                    ? 'border-[#1E150E] dark:border-[#C8AD77] text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Tier 2: Scent Family Pills */}
        <div className="pt-3 flex flex-wrap items-center justify-center gap-2">
          {SCENT_PILLS.map((pill) => {
            const isActive = scentPill === pill.id
            return (
              <button
                key={pill.id}
                onClick={() => setScentPill(pill.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer border ${
                  isActive
                    ? 'bg-[#1E150E] dark:bg-[#C8AD77] text-[#FAF7F2] dark:text-[#16100C] border-[#1E150E] dark:border-[#C8AD77]'
                    : 'bg-card text-foreground/80 border-[#E5DDD0] dark:border-[#36291E] hover:border-[#C8AD77]'
                }`}
              >
                {pill.label}
              </button>
            )
          })}
        </div>

        <p className="text-[11px] text-muted-foreground pt-1">
          Showing {visibleProducts.length} of {filteredProducts.length} fragrances
        </p>
      </div>

      {/* Clean 4-Column Product Grid */}
      {visibleProducts.length === 0 ? (
        <div className="mt-10 py-14 text-center rounded-2xl border border-dashed border-[#E5DDD0] dark:border-[#36291E] bg-card/50 space-y-3">
          <p className="text-sm font-medium text-foreground">
            No fragrances matched this combination.
          </p>
          <button
            onClick={() => {
              setAudienceTab('all')
              setScentPill('all')
            }}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-[#1E150E] dark:bg-[#C8AD77] text-[#FAF7F2] dark:text-[#16100C] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {visibleProducts.map((product) => {
            const activeVariants = (product.variants || []).filter((v) => v.is_active !== false)
            const currentVariant = getActiveVariant(product)
            const displayPrice = currentVariant ? currentVariant.price : product.price
            const displayMrp = currentVariant?.mrp || product.originalPrice
            const discountPercent =
              displayMrp && displayMrp > displayPrice
                ? Math.round(((displayMrp - displayPrice) / displayMrp) * 100)
                : 0
            const scentSummary = `${product.house} · ${product.notes.slice(0, 2).join(', ')}`

            return (
              <div
                key={product.id}
                onClick={() => setSelectedProduct(product)}
                className="group bg-card rounded-2xl border border-[#E5DDD0] dark:border-[#36291E] hover:border-[#C8AD77] shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden cursor-pointer"
              >
                {/* Clean Studio Image Area */}
                <div className="relative w-full aspect-[4/4.1] bg-gradient-to-b from-[#FAF7F2] to-[#EFE8DC] dark:from-[#221912] dark:to-[#18110B] flex items-center justify-center overflow-hidden">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    unoptimized={!product.image.startsWith('/') || product.image.startsWith('//')}
                    className={`object-contain p-5 transition-transform duration-500 group-hover:scale-105 ${
                      product.image.startsWith('data:') ? '' : 'mix-blend-multiply dark:mix-blend-normal'
                    }`}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />

                  {/* Subtle Quick View Pill on Hover */}
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-card/95 text-foreground text-[10px] font-semibold border border-[#E5DDD0] dark:border-[#36291E] shadow-sm">
                      Quick View <ArrowUpRight className="w-3 h-3 text-[#C8AD77]" />
                    </span>
                  </div>
                </div>

                {/* Social Proof / Longevity Strip */}
                <div className="bg-[#F4EFE6] dark:bg-[#241A12] px-3.5 py-1.5 border-y border-[#E5DDD0]/80 dark:border-[#36291E] flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8C6D3F] dark:text-[#DFCDA4]">
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span className="truncate">
                    {product.longevity ? `${product.longevity} · ` : ''}
                    {product.badge}
                  </span>
                </div>

                {/* Card Details Body */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3.5">
                  <div className="space-y-1">
                    {/* Name + Rating */}
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${product.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-display text-base sm:text-[17px] font-semibold text-foreground hover:text-[#8C6D3F] dark:hover:text-[#C8AD77] transition-colors line-clamp-1"
                      >
                        {product.name}
                      </Link>
                      <div className="flex items-center gap-1 shrink-0 pt-0.5 text-xs font-bold text-foreground">
                        <Star className="w-3.5 h-3.5 fill-[#C8AD77] text-[#C8AD77]" />
                        <span>{product.rating}</span>
                      </div>
                    </div>

                    {/* 1-Line Scent Summary */}
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {scentSummary}
                    </p>

                    {/* Price Row */}
                    <div className="pt-1 flex items-center gap-2 flex-wrap">
                      <span className="font-display text-lg font-bold text-foreground">
                        {formatINR(displayPrice)}
                      </span>
                      {displayMrp && displayMrp > displayPrice && (
                        <span className="text-xs text-muted-foreground line-through">
                          {formatINR(displayMrp)}
                        </span>
                      )}
                      {discountPercent > 0 && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                          Save {discountPercent}%
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Size / Variant Selector + Quick Add */}
                  <div className="space-y-2.5">
                    {activeVariants.length > 1 ? (
                      <div className="grid grid-cols-2 gap-2">
                        {activeVariants.slice(0, 2).map((variant) => {
                          const isSelected = currentVariant?.id === variant.id
                          return (
                            <button
                              key={variant.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                setSelectedVariants((prev) => ({
                                  ...prev,
                                  [product.id]: variant.id,
                                }))
                              }}
                              className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                                isSelected
                                  ? 'border-[#1E150E] dark:border-[#C8AD77] bg-foreground/[0.04] text-foreground'
                                  : 'border-[#E5DDD0] dark:border-[#36291E] text-muted-foreground hover:text-foreground'
                              }`}
                            >
                              {variant.volume_ml}ml
                            </button>
                          )
                        })}
                      </div>
                    ) : (
                      <div className="py-1.5 px-3 rounded-lg text-xs font-medium text-center border border-[#E5DDD0] dark:border-[#36291E] text-muted-foreground">
                        {currentVariant ? `${currentVariant.volume_ml}ml · ${currentVariant.concentration}` : product.size}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={(e) => handleAdd(product, currentVariant, e)}
                      aria-label={`Add ${product.name} to bag`}
                      className={`w-full py-2.5 rounded-lg flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                        addedId === product.id
                          ? 'bg-emerald-800 text-white'
                          : 'bg-[#1E150E] dark:bg-[#C8AD77] text-[#FAF7F2] dark:text-[#16100C] hover:bg-[#332419] dark:hover:bg-[#DFCDA4]'
                      }`}
                    >
                      {addedId === product.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added to Bag</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Quick Add</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* View All in Shop CTA */}
      <div className="mt-8 text-center">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#1E150E]/25 dark:border-[#C8AD77]/45 hover:border-[#1E150E] dark:hover:border-[#C8AD77] text-xs font-semibold uppercase tracking-[0.16em] text-foreground transition-colors"
        >
          <span>View Full Collection</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Quick View Detailed Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#140E0A]/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-card rounded-xl p-6 sm:p-9 max-w-3xl w-full border border-[#C8AD77]/40 relative shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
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
                  <div className="absolute bottom-3 left-3 bg-background/85 px-3 py-1 rounded-full text-[10px] font-bold text-foreground uppercase tracking-wider border border-[#C8AD77]/30 flex items-center gap-1.5">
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
                    <span className="w-2 h-2 rounded-full bg-[#10B981]" /> In Stock
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-normal">
                  {selectedProduct.description}
                </p>

                <div className="space-y-2 pt-3 border-t border-[#C8AD77]/20">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#C8AD77]">
                    Key Scent Notes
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
                      {formatINR(getActiveVariant(selectedProduct)?.price ?? selectedProduct.price)}
                    </span>
                    {(getActiveVariant(selectedProduct)?.mrp ?? selectedProduct.originalPrice) && (
                      <span className="text-xs text-muted-foreground line-through block">
                        {formatINR((getActiveVariant(selectedProduct)?.mrp ?? selectedProduct.originalPrice)!)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <Link
                      href={`/product/${selectedProduct.id}`}
                      className="px-5 py-3 rounded-sm text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground border border-[#1E150E]/25 dark:border-[#C8AD77]/45 hover:border-[#1E150E] dark:hover:border-[#DFCDA4] text-center transition-colors"
                    >
                      Full Details →
                    </Link>
                    <button
                      onClick={() => {
                        handleAdd(selectedProduct, getActiveVariant(selectedProduct))
                        setSelectedProduct(null)
                      }}
                      className="bg-[#1E150E] dark:bg-[#C8AD77] text-[#FAF7F2] dark:text-[#16100C] hover:bg-[#332419] dark:hover:bg-[#DFCDA4] px-7 py-3 rounded-sm text-[11px] font-semibold uppercase tracking-[0.16em] cursor-pointer flex items-center justify-center gap-2 transition-colors"
                    >
                      <ShoppingBag className="w-4 h-4" />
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
