'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Truck,
  Sparkles,
  Award,
  Star,
  Play,
  Box,
  Expand,
  X,
  ArrowLeft,
} from 'lucide-react'
import {
  Product,
  ProductVariantSummary,
  PRODUCTS,
  formatINR,
} from '@/data/fragrances'
import { getStoredProducts } from '@/lib/services/storeService'
import ProductBuyBox from '@/components/ProductBuyBox'
import OlfactoryPyramid from '@/components/OlfactoryPyramid'
import ScentPerformanceRadar from '@/components/ScentPerformanceRadar'
import ProductReviews from '@/components/ProductReviews'

interface ProductDetailClientProps {
  productId: string
  initialProduct?: Product
}

type StageMediaItem =
  | { kind: 'image'; url: string; alt: string; isCover?: boolean }
  | { kind: 'video'; url: string; alt: string }

function isUnoptimizedSrc(src: string): boolean {
  return !src.startsWith('/') || src.startsWith('//')
}

const CATEGORY_LABELS: Record<string, string> = {
  'middle-eastern': 'Middle Eastern Luxury',
  'french-niche': 'French Niche Maison',
  designer: 'Designer Haute Parfumerie',
  extraits: 'Beast-Mode Extrait',
}

const SEASON_LABELS: Record<string, string> = {
  winter: 'Winter & Cold Nights',
  summer: 'Summer & High Heat',
  spring: 'Spring & Daytime',
  autumn: 'Autumn & Evenings',
}

export default function ProductDetailClient({
  productId,
  initialProduct,
}: ProductDetailClientProps) {
  const [allProducts, setAllProducts] = useState<Product[]>(PRODUCTS)
  const [product, setProduct] = useState<Product | null>(initialProduct ?? null)
  const [hasLoadedStore, setHasLoadedStore] = useState(false)
  const [activeMediaIdx, setActiveMediaIdx] = useState(0)
  const [selectedVariant, setSelectedVariant] =
    useState<ProductVariantSummary | null>(null)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  // Hydrate live product data (gallery, edited details, reviews, newly added SKUs) from client store
  useEffect(() => {
    let active = true

    const syncFromStore = async () => {
      const stored = await getStoredProducts()
      if (!active) return
      setAllProducts(stored)
      const matched =
        stored.find((p) => p.id === productId) || initialProduct || null
      setProduct(matched)
      setHasLoadedStore(true)
    }

    syncFromStore()

    const handleProductsUpdated = () => {
      syncFromStore()
    }

    window.addEventListener('tsm-products-updated', handleProductsUpdated)
    window.addEventListener('storage', handleProductsUpdated)
    return () => {
      active = false
      window.removeEventListener('tsm-products-updated', handleProductsUpdated)
      window.removeEventListener('storage', handleProductsUpdated)
    }
  }, [productId, initialProduct])

  // Build deduplicated ordered media list (images + optional showcase video)
  const mediaItems = useMemo<StageMediaItem[]>(() => {
    if (!product) return []
    const items: StageMediaItem[] = []
    const seenUrls = new Set<string>()

    if (Array.isArray(product.gallery) && product.gallery.length > 0) {
      const sorted = [...product.gallery].sort((a, b) => {
        if (a.isCover && !b.isCover) return -1
        if (!a.isCover && b.isCover) return 1
        return 0
      })
      for (const g of sorted) {
        const cleanUrl = g?.url?.trim()
        if (!cleanUrl || seenUrls.has(cleanUrl)) continue
        seenUrls.add(cleanUrl)
        items.push({
          kind: 'image',
          url: cleanUrl,
          alt: g.alt?.trim() || `${product.name} — ${product.house}`,
          isCover: g.isCover,
        })
      }
    }

    const coverUrl = product.image?.trim()
    if (coverUrl && !seenUrls.has(coverUrl)) {
      seenUrls.add(coverUrl)
      items.unshift({
        kind: 'image',
        url: coverUrl,
        alt: `${product.name} by ${product.house}`,
        isCover: true,
      })
    }

    if (product.videoUrl?.trim()) {
      items.push({
        kind: 'video',
        url: product.videoUrl.trim(),
        alt: `${product.name} showcase film`,
      })
    }

    return items
  }, [product])

  useEffect(() => {
    if (activeMediaIdx >= mediaItems.length && mediaItems.length > 0) {
      setActiveMediaIdx(0)
    }
  }, [mediaItems.length, activeMediaIdx])

  // Sync default active variant (or keep matching variant on refresh)
  useEffect(() => {
    const variantsList = product?.variants
    if (variantsList && variantsList.length > 0) {
      const activeList = variantsList.filter((v) => v.is_active !== false)
      setSelectedVariant((prev) => {
        if (prev) {
          const updatedSame = activeList.find((v) => v.id === prev.id)
          if (updatedSame) return updatedSame
        }
        return activeList[0] || variantsList[0]
      })
    } else {
      setSelectedVariant(null)
    }
  }, [product?.id, product?.variants])

  const relatedProducts = useMemo(() => {
    if (!product) return []
    return allProducts
      .filter((p) => p.id !== product.id)
      .sort((a, b) => {
        const aSame = a.category === product.category ? 0 : 1
        const bSame = b.category === product.category ? 0 : 1
        return aSame - bSame
      })
      .slice(0, 4)
  }, [allProducts, product])

  if (!product) {
    if (!hasLoadedStore) {
      return (
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-14">
          <div className="h-[540px] rounded-xl bg-card border border-[#E5DDD0] dark:border-[#36291E] animate-pulse" />
        </div>
      )
    }
    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-24 text-center space-y-5">
        <p className="text-[11px] uppercase tracking-[0.25em] font-semibold text-[#8C6D3F] dark:text-[#C8AD77]">
          Vault Archive
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-foreground">
          Bottle Not Found in Vault
        </h1>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          This collector edition may have been archived or removed from the active catalog.
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#1E150E] dark:bg-[#C8AD77] text-[#FAF7F2] dark:text-[#16100C] text-xs font-semibold uppercase tracking-[0.18em]"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Boutique Vault
        </Link>
      </div>
    )
  }

  // Merge chosen variant pricing/size/stock with product object for BuyBox & Radar
  const activeProduct: Product = selectedVariant
    ? {
        ...product,
        price: selectedVariant.price,
        originalPrice:
          selectedVariant.mrp > selectedVariant.price
            ? selectedVariant.mrp
            : product.originalPrice,
        size: `${selectedVariant.volume_ml}ML`,
        concentration: selectedVariant.concentration || product.concentration,
        inStock: selectedVariant.stock_available > 0,
      }
    : product

  const activeMedia = mediaItems[activeMediaIdx] || mediaItems[0]

  const goPrev = () => {
    if (mediaItems.length <= 1) return
    setActiveMediaIdx((prev) => (prev - 1 + mediaItems.length) % mediaItems.length)
  }

  const goNext = () => {
    if (mediaItems.length <= 1) return
    setActiveMediaIdx((prev) => (prev + 1) % mediaItems.length)
  }

  const categoryLabel = CATEGORY_LABELS[product.category] || 'Signature Collection'
  const seasonLabel = product.season ? SEASON_LABELS[product.season] || product.season : null
  const displayReviewsCount =
    Array.isArray(product.reviews) && product.reviews.length > 0
      ? Math.max(product.reviewsCount, product.reviews.length)
      : product.reviewsCount

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-6 sm:pt-8 pb-20 space-y-14 lg:space-y-18">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
      >
        <Link href="/" className="hover:text-[#8C6D3F] dark:hover:text-[#C8AD77] transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#8C6D3F] dark:hover:text-[#C8AD77] transition-colors">
          Vault
        </Link>
        <span>/</span>
        <Link
          href={`/shop?category=${product.category}`}
          className="hover:text-[#8C6D3F] dark:hover:text-[#C8AD77] transition-colors"
        >
          {categoryLabel}
        </Link>
        <span>/</span>
        <span className="text-foreground font-semibold truncate max-w-[240px]">
          {product.name}
        </span>
      </nav>

      {/* Main Hero Grid: Left Multi-Image Gallery | Right Details & Buy Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Interactive Multi-Image Gallery Showcase */}
        <div className="lg:col-span-6 space-y-3.5 lg:sticky lg:top-24">
          <div className="relative rounded-xl overflow-hidden bg-gradient-to-br from-[#F7F2E8] via-[#EFE7D6] to-[#E6DBC4] dark:from-[#241A12] dark:via-[#1A120C] dark:to-[#120C08] border border-[#E5DDD0] dark:border-[#36291E] shadow-sm aspect-[4/5] flex items-center justify-center group">
            {/* Top-left Origin & Badge */}
            <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2">
              {product.badge && (
                <span className="px-3 py-1 rounded-sm bg-[#1E150E] text-[#F5EFE6] border border-[#C8AD77]/45 text-[10px] font-semibold uppercase tracking-[0.16em]">
                  {product.badge}
                </span>
              )}
              <span className="px-3 py-1 rounded-sm bg-card/90 backdrop-blur-md text-foreground border border-[#E5DDD0] dark:border-[#36291E] text-[10px] font-semibold uppercase tracking-wider">
                {activeProduct.size}
                {activeProduct.concentration &&
                !activeProduct.size.toLowerCase().includes(activeProduct.concentration.toLowerCase())
                  ? ` · ${activeProduct.concentration}`
                  : ''}
              </span>
            </div>

            {/* Top-right Controls: Counter + Fullscreen Zoom */}
            <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
              {mediaItems.length > 1 && (
                <span className="px-2.5 py-1 rounded-sm bg-[#1E150E]/90 text-[#F5EFE6] border border-[#C8AD77]/40 text-[10px] font-semibold tracking-wider">
                  {activeMediaIdx + 1} / {mediaItems.length}
                </span>
              )}
              {activeMedia?.kind === 'image' && (
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Enlarge bottle photo"
                  className="w-8 h-8 rounded-sm bg-card/90 hover:bg-card text-foreground border border-[#E5DDD0] dark:border-[#36291E] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                >
                  <Expand className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Active Stage Media */}
            {activeMedia?.kind === 'video' ? (
              <div className="w-full h-full flex items-center justify-center bg-black p-2">
                <video
                  src={activeMedia.url}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-full max-w-full rounded-lg"
                />
              </div>
            ) : activeMedia ? (
              <div className="relative w-full h-full p-6 sm:p-10">
                <Image
                  src={activeMedia.url}
                  alt={activeMedia.alt}
                  fill
                  priority
                  unoptimized={isUnoptimizedSrc(activeMedia.url)}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className={`object-contain p-4 sm:p-8 transition-transform duration-500 group-hover:scale-[1.03] ${
                    activeMedia.url.startsWith('data:')
                      ? ''
                      : 'dark:mix-blend-normal mix-blend-multiply'
                  }`}
                />
              </div>
            ) : null}

            {/* Prev / Next Navigation Buttons */}
            {mediaItems.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous gallery image"
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-card/90 hover:bg-card text-foreground border border-[#C8AD77]/35 flex items-center justify-center shadow-md transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next gallery image"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-card/90 hover:bg-card text-foreground border border-[#C8AD77]/35 flex items-center justify-center shadow-md transition-all cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* 3D Bottle Viewer Link if model3dUrl exists */}
            {product.model3dUrl?.trim() && (
              <a
                href={product.model3dUrl.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#1E150E] hover:bg-[#2E2116] text-[#F5EFE6] border border-[#C8AD77]/45 text-[11px] font-semibold shadow-md transition-colors"
              >
                <Box className="w-3.5 h-3.5 text-[#C8AD77]" />
                3D Bottle View
              </a>
            )}
          </div>

          {/* Interactive Multi-Image Thumbnail Strip */}
          {mediaItems.length > 1 && (
            <div
              className="flex items-center gap-2.5 overflow-x-auto pb-1"
              role="listbox"
              aria-label="Product gallery thumbnails"
            >
              {mediaItems.map((item, idx) => {
                const isActive = idx === activeMediaIdx
                return (
                  <button
                    key={`${item.kind}-${idx}-${item.url.slice(0, 48)}`}
                    type="button"
                    onClick={() => setActiveMediaIdx(idx)}
                    aria-selected={isActive}
                    aria-label={
                      item.kind === 'video'
                        ? 'Play product video'
                        : `View photo ${idx + 1}`
                    }
                    className={`relative shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border transition-all cursor-pointer bg-secondary/70 ${
                      isActive
                        ? 'border-[#C8AD77] ring-1 ring-[#C8AD77] opacity-100'
                        : 'border-[#E5DDD0] dark:border-[#36291E] opacity-70 hover:opacity-100 hover:border-[#C8AD77]/50'
                    }`}
                  >
                    {item.kind === 'video' ? (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-[#1E150E] text-[#F5EFE6] gap-1">
                        <Play className="w-4 h-4 text-[#C8AD77] fill-current" />
                        <span className="text-[9px] font-semibold uppercase tracking-wider">
                          Video
                        </span>
                      </div>
                    ) : (
                      <Image
                        src={item.url}
                        alt={item.alt}
                        fill
                        unoptimized={isUnoptimizedSrc(item.url)}
                        sizes="80px"
                        className="object-cover"
                      />
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Right: Single Clean Editorial Hierarchy + Variant Matrix + Focused Buy Box */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            {/* Maison / Origin / Category / Gender / Season Meta */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold uppercase tracking-[0.22em] text-[#8C6D3F] dark:text-[#C8AD77]">
                {product.house}
              </span>
              {product.origin && (
                <>
                  <span className="text-muted-foreground">·</span>
                  <span className="text-muted-foreground font-medium">
                    {product.origin}
                  </span>
                </>
              )}
              <span className="text-muted-foreground">·</span>
              <span className="text-muted-foreground font-medium">{categoryLabel}</span>
            </div>

            {/* Single Clean H1 Title */}
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold text-foreground leading-[1.12] tracking-tight">
              {product.name}
            </h1>

            {product.subtitle && (
              <p className="text-xs sm:text-sm uppercase tracking-[0.16em] text-[#8C6D3F] dark:text-[#DFCDA4] font-semibold">
                {product.subtitle}
              </p>
            )}

            {/* Real Rating Summary + Taxonomy Chips (Gender / Season) */}
            <div className="flex flex-wrap items-center gap-3 pt-0.5">
              <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-0.5 text-[#C8AD77]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        (displayReviewsCount > 0 || product.rating > 0) &&
                        i < Math.round(product.rating)
                          ? 'fill-current'
                          : 'opacity-25'
                      }`}
                    />
                  ))}
                </div>
                {displayReviewsCount > 0 || product.rating > 0 ? (
                  <span className="text-xs font-semibold text-foreground">
                    {product.rating.toFixed(1)}{' '}
                    <span className="text-muted-foreground font-normal">
                      ({displayReviewsCount} review{displayReviewsCount === 1 ? '' : 's'})
                    </span>
                  </span>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    New Arrival · No reviews yet
                  </span>
                )}
              </div>

              {product.gender && (
                <span className="uppercase tracking-wider text-[10px] font-semibold px-2.5 py-0.5 rounded-sm bg-secondary border border-[#E5DDD0] dark:border-[#36291E] text-foreground">
                  {product.gender}
                </span>
              )}

              {seasonLabel && (
                <span className="uppercase tracking-wider text-[10px] font-semibold px-2.5 py-0.5 rounded-sm bg-[#C8AD77]/12 border border-[#C8AD77]/35 text-[#6B5329] dark:text-[#DFCDA4]">
                  {seasonLabel}
                </span>
              )}
            </div>

            {/* Single Clean Editorial Description */}
            <p className="text-sm text-muted-foreground leading-relaxed pt-1">
              {product.description}
            </p>
          </div>

          {/* Variant Volume Selector when Admin configures multiple bottle sizes */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-2.5 pt-1">
              <p className="text-[10px] uppercase tracking-[0.22em] font-semibold text-muted-foreground">
                Select Presentation Size
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants
                  .filter((v) => v.is_active !== false)
                  .map((v) => {
                    const isSelected = selectedVariant?.id === v.id
                    const isVariantSoldOut = Number(v.stock_available ?? 0) <= 0
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`px-4 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#1E150E] dark:border-[#C8AD77] bg-[#1E150E] dark:bg-[#C8AD77]/18 text-[#FAF7F2] dark:text-foreground'
                            : 'border-[#E5DDD0] dark:border-[#36291E] bg-card text-muted-foreground hover:border-[#C8AD77]/60 hover:text-foreground'
                        } ${isVariantSoldOut ? 'opacity-60' : ''}`}
                      >
                        <div className="text-xs font-semibold">
                          {v.volume_ml}ml · {v.concentration}
                        </div>
                        <div
                          className={`text-[11px] font-semibold mt-0.5 ${
                            isSelected
                              ? 'text-[#DFCDA4] dark:text-[#C8AD77]'
                              : 'text-[#8C6D3F] dark:text-[#C8AD77]'
                          }`}
                        >
                          {formatINR(v.price)}
                          {isVariantSoldOut ? ' · Sold Out' : ''}
                        </div>
                      </button>
                    )
                  })}
              </div>
            </div>
          )}

          {/* Focused Buy Box */}
          <ProductBuyBox product={activeProduct} selectedVariant={selectedVariant} />

          {/* 4 Collector Authenticity Pillars (Live Batch Code + Importer / Vault Guarantees) */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3.5 rounded-lg bg-card border border-[#E5DDD0] dark:border-[#36291E] flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#8C6D3F] dark:text-[#C8AD77] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-foreground">100% Sealed</p>
                <p className="text-[11px] text-muted-foreground">
                  No decants, no testers
                </p>
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-card border border-[#E5DDD0] dark:border-[#36291E] flex items-start gap-2.5">
              <Award className="w-4 h-4 text-[#8C6D3F] dark:text-[#C8AD77] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-foreground">Verified Batch</p>
                <p className="text-[11px] text-muted-foreground">
                  {product.batchCode || 'Fresh Maison Allocation'}
                </p>
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-card border border-[#E5DDD0] dark:border-[#36291E] flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-[#8C6D3F] dark:text-[#C8AD77] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-foreground">Air Express India</p>
                <p className="text-[11px] text-muted-foreground">
                  24-48h pan-India dispatch
                </p>
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-card border border-[#E5DDD0] dark:border-[#36291E] flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[#8C6D3F] dark:text-[#C8AD77] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-foreground">Climate Vaulted</p>
                <p className="text-[11px] text-muted-foreground">
                  Temperature-controlled storage
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Deep Dive: Olfactory Pyramid + Dynamic Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        <OlfactoryPyramid
          topNotes={product.topNotes ?? []}
          heartNotes={product.heartNotes ?? []}
          baseNotes={product.baseNotes ?? []}
          house={product.house}
        />
        <ScentPerformanceRadar
          longevity={product.longevity ?? '10–14 Hours'}
          sillage={product.sillage ?? 'Strong Projection'}
          occasion={product.occasion ?? 'Evening & Special Occasions'}
          concentration={activeProduct.concentration ?? 'Eau de Parfum'}
          origin={product.origin ?? 'Imported Allocation'}
          rating={product.rating}
          reviewsCount={displayReviewsCount}
          complimentScore={product.complimentScore}
        />
      </div>

      {/* Database-Backed Collector Reviews */}
      <ProductReviews
        productId={product.id}
        productName={product.name}
        rating={product.rating}
        reviewsCount={displayReviewsCount}
        reviews={product.reviews}
      />

      {/* Related Vault Selections */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6 pt-2">
          <div className="flex items-end justify-between border-b border-[#E5DDD0] dark:border-[#36291E] pb-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.26em] font-semibold text-[#8C6D3F] dark:text-[#C8AD77]">
                Pairings From The Vault
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground mt-1">
                Collectors Also Acquired
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8C6D3F] dark:text-[#C8AD77] hover:underline"
            >
              View All
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <Link
                key={rel.id}
                href={`/product/${rel.id}`}
                className="group rounded-xl bg-card border border-[#E5DDD0] dark:border-[#36291E] hover:border-[#C8AD77] overflow-hidden transition-all shadow-xs hover:shadow-lg flex flex-col"
              >
                <div className="relative aspect-[4/5] bg-gradient-to-b from-[#F6F0E6] to-[#EAE0D0] dark:from-[#221810] dark:to-[#16100C]">
                  <Image
                    src={rel.image}
                    alt={rel.name}
                    fill
                    unoptimized={isUnoptimizedSrc(rel.image)}
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className={`object-contain p-4 transition-transform duration-500 group-hover:scale-105 ${
                      rel.image.startsWith('data:')
                        ? ''
                        : 'dark:mix-blend-normal mix-blend-multiply'
                    }`}
                  />
                </div>
                <div className="p-3.5 sm:p-4 space-y-1 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#8C6D3F] dark:text-[#C8AD77]">
                      {rel.house}
                    </p>
                    <h3 className="font-display text-sm sm:text-base font-semibold text-foreground line-clamp-1 mt-0.5">
                      {rel.name}
                    </h3>
                  </div>
                  <p className="text-sm font-semibold text-foreground pt-1">
                    {formatINR(rel.price)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && activeMedia?.kind === 'image' && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close fullscreen preview"
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {mediaItems.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  goPrev()
                }}
                aria-label="Previous image"
                className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  goNext()
                }}
                aria-label="Next image"
                className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
            className="relative w-full max-w-3xl h-[80vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={activeMedia.url}
              alt={activeMedia.alt}
              fill
              unoptimized={isUnoptimizedSrc(activeMedia.url)}
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  )
}
