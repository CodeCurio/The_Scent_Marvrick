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

  // Hydrate live product data (gallery, edited details, newly added SKUs) from client store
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
      // Put cover first if marked, then remaining gallery images in saved order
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

    // Ensure primary cover image is included cleanly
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

  // Keep active media index in bounds when gallery updates
  useEffect(() => {
    if (activeMediaIdx >= mediaItems.length && mediaItems.length > 0) {
      setActiveMediaIdx(0)
    }
  }, [mediaItems.length, activeMediaIdx])

  // Sync default active variant when variants exist
  useEffect(() => {
    if (product?.variants && product.variants.length > 0) {
      const activeList = product.variants.filter((v) => v.is_active !== false)
      setSelectedVariant(activeList[0] || product.variants[0])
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28">
          <div className="h-[520px] rounded-3xl bg-card border border-[#C8AD77]/20 animate-pulse" />
        </div>
      )
    }
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-28 text-center space-y-5">
        <p className="text-[11px] uppercase tracking-[0.25em] font-bold text-[#C8AD77]">
          Vault Archive
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
          Bottle Not Found in Vault
        </h1>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          This collector edition may have been archived or removed from the active catalog.
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#A68246] via-[#C8AD77] to-[#DFC48F] text-[#0b1918] text-xs font-extrabold uppercase tracking-wider shadow-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Boutique Vault
        </Link>
      </div>
    )
  }

  // Merge chosen variant pricing/size with product object for BuyBox & Radar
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

  const categoryLabel =
    product.category === 'middle-eastern'
      ? 'Middle Eastern Luxury'
      : product.category === 'french-niche'
        ? 'French Niche Maison'
        : product.category === 'extraits'
          ? 'Beast-Mode Extrait'
          : 'Designer Haute'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-16">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
      >
        <Link href="/" className="hover:text-[#C8AD77] transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#C8AD77] transition-colors">
          Vault
        </Link>
        <span>/</span>
        <Link
          href={`/shop?category=${product.category}`}
          className="hover:text-[#C8AD77] transition-colors"
        >
          {categoryLabel}
        </Link>
        <span>/</span>
        <span className="text-foreground font-semibold truncate max-w-[240px]">
          {product.name}
        </span>
      </nav>

      {/* Main Hero Grid: Left Multi-Image Gallery | Right Details & Buy Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left: Interactive Multi-Image Gallery Showcase */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#F7F2E8] via-[#EFE7D6] to-[#E6DBC4] dark:from-[#122625] dark:via-[#0d1c1b] dark:to-[#081211] border border-[#C8AD77]/30 shadow-2xl aspect-[4/5] flex items-center justify-center group">
            {/* Top-left Origin & Badge */}
            <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2">
              {product.badge && (
                <span className="px-3 py-1 rounded-full bg-[#174947] text-[#F5EFE6] border border-[#C8AD77]/45 text-[10px] font-extrabold uppercase tracking-wider shadow-md">
                  {product.badge}
                </span>
              )}
              <span className="px-3 py-1 rounded-full bg-card/90 backdrop-blur-md text-foreground border border-[#C8AD77]/30 text-[10px] font-bold uppercase tracking-wider">
                {activeProduct.size} • {activeProduct.concentration}
              </span>
            </div>

            {/* Top-right Controls: Counter + Fullscreen Zoom */}
            <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
              {mediaItems.length > 1 && (
                <span className="px-2.5 py-1 rounded-full bg-[#174947]/90 text-[#F5EFE6] border border-[#C8AD77]/40 text-[10px] font-bold tracking-wider">
                  {activeMediaIdx + 1} / {mediaItems.length}
                </span>
              )}
              {activeMedia?.kind === 'image' && (
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Enlarge bottle photo"
                  className="w-8 h-8 rounded-full bg-card/90 hover:bg-card text-foreground border border-[#C8AD77]/35 flex items-center justify-center shadow-md transition-colors cursor-pointer"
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
                  className="max-h-full max-w-full rounded-2xl"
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
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-card/90 hover:bg-card text-foreground border border-[#C8AD77]/35 flex items-center justify-center shadow-lg transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next gallery image"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-card/90 hover:bg-card text-foreground border border-[#C8AD77]/35 flex items-center justify-center shadow-lg transition-all cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* 3D Bottle Viewer Pill if model3dUrl exists */}
            {product.model3dUrl?.trim() && (
              <a
                href={product.model3dUrl.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#174947] hover:bg-[#1f5d5a] text-[#F5EFE6] border border-[#C8AD77]/45 text-[11px] font-bold shadow-lg transition-colors"
              >
                <Box className="w-3.5 h-3.5 text-[#C8AD77]" />
                3D Bottle View
              </a>
            )}
          </div>

          {/* Interactive Multi-Image Thumbnail Strip */}
          {mediaItems.length > 1 && (
            <div
              className="flex items-center gap-3 overflow-x-auto pb-1.5"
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
                    className={`relative shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border transition-all cursor-pointer bg-secondary/70 ${
                      isActive
                        ? 'border-[#C8AD77] ring-2 ring-[#C8AD77]/70 shadow-md scale-[1.03]'
                        : 'border-[#C8AD77]/20 opacity-75 hover:opacity-100 hover:border-[#C8AD77]/50'
                    }`}
                  >
                    {item.kind === 'video' ? (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-[#174947] text-[#F5EFE6] gap-1">
                        <Play className="w-4 h-4 text-[#C8AD77] fill-current" />
                        <span className="text-[9px] font-bold uppercase tracking-wider">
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

        {/* Right: Editorial Copy, Variant Selector, Buy Box, Trust Guarantees */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-extrabold uppercase tracking-[0.22em] text-[#9A7435] dark:text-[#C8AD77]">
                {product.house}
              </span>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground font-medium">
                {product.origin}
              </span>
              {product.gender && (
                <>
                  <span className="text-muted-foreground">•</span>
                  <span className="uppercase tracking-wider text-[10px] font-bold px-2 py-0.5 rounded-full bg-foreground/[0.05] border border-[#C8AD77]/20 text-muted-foreground">
                    {product.gender}
                  </span>
                </>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 text-[#C8AD77]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(product.rating)
                        ? 'fill-current'
                        : 'opacity-30'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-bold text-foreground">
                {product.rating.toFixed(1)}
              </span>
              <span className="text-xs text-muted-foreground">
                ({product.reviewsCount} verified collector reviews)
              </span>
            </div>

            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed pt-1">
              {product.description}
            </p>
          </div>

          {/* Variant Volume Selector when Admin configures multiple bottle sizes */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-2 pt-1">
              <p className="text-[11px] uppercase tracking-[0.2em] font-bold text-muted-foreground">
                Select Presentation Size
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants
                  .filter((v) => v.is_active !== false)
                  .map((v) => {
                    const isSelected = selectedVariant?.id === v.id
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`px-3.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#C8AD77] bg-[#C8AD77]/15 text-foreground shadow-sm'
                            : 'border-[#C8AD77]/20 bg-card text-muted-foreground hover:border-[#C8AD77]/45 hover:text-foreground'
                        }`}
                      >
                        <div className="text-xs font-bold">
                          {v.volume_ml}ml {v.concentration}
                        </div>
                        <div className="text-[11px] font-semibold text-[#9A7435] dark:text-[#C8AD77]">
                          {formatINR(v.price)}
                        </div>
                      </button>
                    )
                  })}
              </div>
            </div>
          )}

          {/* Client Buy Box */}
          <ProductBuyBox product={activeProduct} />

          {/* 4 Collector Authenticity Pillars */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3.5 rounded-2xl bg-card border border-[#C8AD77]/20 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#C8AD77] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-foreground">100% Sealed</p>
                <p className="text-[11px] text-muted-foreground">
                  No decants, no testers
                </p>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-card border border-[#C8AD77]/20 flex items-start gap-2.5">
              <Award className="w-4 h-4 text-[#C8AD77] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-foreground">
                  Verified Batch
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {product.batchCode || 'Fresh Maison Allocation'}
                </p>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-card border border-[#C8AD77]/20 flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-[#C8AD77] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-foreground">
                  Air Express India
                </p>
                <p className="text-[11px] text-muted-foreground">
                  24-48h pan-India dispatch
                </p>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-card border border-[#C8AD77]/20 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[#C8AD77] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-foreground">
                  Climate Vaulted
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Dark temperature-controlled storage
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Deep Dive: Olfactory Pyramid + Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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
          reviewsCount={product.reviewsCount}
          complimentScore={product.complimentScore}
        />
      </div>

      {/* Collector Reviews */}
      <ProductReviews
        productName={product.name}
        rating={product.rating}
        reviewsCount={product.reviewsCount}
        reviews={product.reviews}
      />

      {/* Related Vault Selections */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6 pt-4">
          <div className="flex items-end justify-between border-b border-[#C8AD77]/20 pb-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.25em] font-extrabold text-[#9A7435] dark:text-[#C8AD77]">
                Pairings From The Vault
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground mt-1">
                Collectors Also Acquired
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs font-bold uppercase tracking-wider text-[#9A7435] dark:text-[#C8AD77] hover:underline"
            >
              View All
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <Link
                key={rel.id}
                href={`/product/${rel.id}`}
                className="group rounded-2xl bg-card border border-[#C8AD77]/20 hover:border-[#C8AD77]/55 overflow-hidden transition-all shadow-sm hover:shadow-xl flex flex-col"
              >
                <div className="relative aspect-[4/5] bg-gradient-to-b from-[#F5EFE6] to-[#EAE0CF] dark:from-[#122625] dark:to-[#0c1a19]">
                  <Image
                    src={rel.image}
                    alt={rel.name}
                    fill
                    unoptimized={isUnoptimizedSrc(rel.image)}
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className={`object-contain p-3 transition-transform duration-500 group-hover:scale-105 ${
                      rel.image.startsWith('data:')
                        ? ''
                        : 'dark:mix-blend-normal mix-blend-multiply'
                    }`}
                  />
                </div>
                <div className="p-3.5 sm:p-4 space-y-1 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-bold text-[#9A7435] dark:text-[#C8AD77]">
                      {rel.house}
                    </p>
                    <h3 className="font-display text-sm sm:text-base font-bold text-foreground line-clamp-1">
                      {rel.name}
                    </h3>
                  </div>
                  <p className="text-sm font-extrabold text-foreground pt-1">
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
