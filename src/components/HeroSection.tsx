'use client'

import React, { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Sparkles, ArrowRight, Compass, Volume2, VolumeX, Award } from 'lucide-react'
import { PRODUCTS, Product, formatINR } from '@/data/fragrances'
import {
  HeroBannerConfig,
  INITIAL_HERO_CONFIG,
  BrandPartner,
  INITIAL_BRAND_PARTNERS,
  getStoredHeroConfig,
  getStoredBrands,
  getStoredProducts,
} from '@/lib/services/storeService'

export default function HeroSection() {
  const [isMuted, setIsMuted] = useState(true)
  const [heroCfg, setHeroCfg] = useState<HeroBannerConfig>(INITIAL_HERO_CONFIG)
  const [heroBrands, setHeroBrands] = useState<BrandPartner[]>(INITIAL_BRAND_PARTNERS.filter((b) => b.showInHero && b.active))
  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS)
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const loadCms = () => {
      getStoredHeroConfig().then(setHeroCfg)
      getStoredBrands().then((list) => setHeroBrands(list.filter((b) => b.showInHero && b.active)))
      getStoredProducts().then(setProductsList)
    }
    loadCms()
    window.addEventListener('tsm-cms-updated', loadCms)
    window.addEventListener('tsm-products-updated', loadCms)
    return () => {
      window.removeEventListener('tsm-cms-updated', loadCms)
      window.removeEventListener('tsm-products-updated', loadCms)
    }
  }, [])

  const spotlightProduct =
    (heroCfg.featuredProductId
      ? productsList.find((p) => p.id === heroCfg.featuredProductId)
      : null) || null

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted
      setIsMuted(videoRef.current.muted)
    }
  }

  return (
    <section className="relative w-full overflow-hidden px-4 sm:px-6 lg:px-12 bg-gradient-to-b from-[#FAF8F5] via-[#F7F3EB] to-[#FAF8F5] dark:from-[#0A2625] dark:via-[#0E3231] dark:to-[#0A2625] py-8 sm:py-12 lg:py-16 transition-colors duration-300">
      {/* ── AMBIENT LUXURY LIGHTING ACCENTS ── */}
      <div className="absolute top-10 left-1/4 w-[450px] h-[450px] rounded-full bg-[#C8AD77]/12 dark:bg-[#C8AD77]/8 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[450px] h-[450px] rounded-full bg-[#1D8280]/10 dark:bg-[#1D8280]/15 blur-[120px] pointer-events-none" />

      {/* ── MAIN CONTENT CONTAINER ── */}
      <div className="relative z-10 max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        
        {/* ── LEFT COLUMN: EDITORIAL CONTENT & HEADLINE (7 Cols) ── */}
        <div className="lg:col-span-6 xl:col-span-7 flex flex-col justify-center items-start text-left space-y-5 sm:space-y-6">
          
          {/* 1. Launch Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[10px] sm:text-[11px] uppercase tracking-[0.25em] font-extrabold bg-[#103D3C] text-[#C8AD77] border border-[#C8AD77]/60 shadow-md">
            <Sparkles className="w-3.5 h-3.5 text-[#C8AD77]" />
            <span>{heroCfg.badgeText}</span>
          </div>

          {/* 2. Headline - Explicit Light Mode Contrast */}
          <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.2rem] xl:text-[3.6rem] font-extrabold tracking-tight leading-[1.12] text-[#102B2A] dark:text-[#F7F2E7]">
            {heroCfg.headlinePrefix} <br />
            <span className="font-display italic font-normal text-4xl sm:text-6xl lg:text-[3.8rem] xl:text-[4.2rem] text-[#A88846] dark:text-[#DFCDA4] drop-shadow-sm">
              {heroCfg.headlineHighlight}
            </span>{' '}
            <span className="text-[#102B2A] dark:text-[#F7F2E7]">{heroCfg.headlineSuffix}</span>
          </h1>

          {/* 3. Subtitle */}
          <p className="text-xs sm:text-base text-[#4A5D5A] dark:text-[#CAD8D5] max-w-xl font-medium leading-relaxed">
            {heroCfg.subtitle}
          </p>

          {/* Hero Pinned Brands Strip */}
          {heroBrands.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#617572] dark:text-[#CAD8D5]">
                Featured Houses:
              </span>
              {heroBrands.map((b) => (
                <Link
                  key={b.id}
                  href={b.link}
                  className="px-2.5 py-1 rounded-full bg-white/80 dark:bg-[#185553]/80 border border-[#C8AD77]/40 text-[10px] font-bold text-[#102B2A] dark:text-[#F7F2E7] hover:border-[#C8AD77] transition-colors"
                >
                  {b.name}
                </Link>
              ))}
            </div>
          )}

          {/* 4. Action CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1 w-full sm:w-auto">
            <Link
              href={heroCfg.primaryCtaLink || '#catalog'}
              className="px-7 py-4 rounded-full bg-gradient-to-r from-[#DFCDA4] via-[#C8AD77] to-[#A88846] text-[#103D3C] flex items-center justify-center gap-2 text-xs font-black tracking-wider uppercase group cursor-pointer shadow-lg shadow-[#C8AD77]/25 hover:shadow-xl hover:scale-105 transition-all text-center"
            >
              <span>{heroCfg.primaryCtaText}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              href={heroCfg.secondaryCtaLink || '#seasons'}
              className="px-6 py-4 rounded-full bg-white dark:bg-[#185553] hover:bg-[#F3EFE6] dark:hover:bg-[#1D6360] border-2 border-[#103D3C] dark:border-[#C8AD77] text-[#103D3C] dark:text-[#F7F2E7] flex items-center justify-center gap-2 text-xs font-extrabold tracking-wider uppercase transition-all group text-center shadow-sm"
            >
              <Compass className="w-4 h-4 text-[#A88846] dark:text-[#C8AD77] group-hover:rotate-45 transition-transform" />
              <span>{heroCfg.secondaryCtaText}</span>
            </Link>
          </div>

          {/* 5. Trust Stats Matrix (4 High-Contrast Cards) */}
          <div className="pt-4 border-t border-[#E5DFD3] dark:border-[#C8AD77]/20 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5 w-full max-w-xl">
            <div className="bg-white/90 dark:bg-[#185553]/70 backdrop-blur-md p-3 sm:p-3.5 rounded-2xl border border-[#E5DFD3] dark:border-[#C8AD77]/25 shadow-xs">
              <p className="font-display text-base sm:text-xl font-extrabold text-[#102B2A] dark:text-[#F7F2E7] leading-none">
                100%
              </p>
              <p className="text-[9px] uppercase tracking-wider text-[#617572] dark:text-[#CAD8D5] mt-1.5 font-bold">
                Full-Size Sealed
              </p>
            </div>

            <div className="bg-white/90 dark:bg-[#185553]/70 backdrop-blur-md p-3 sm:p-3.5 rounded-2xl border border-[#E5DFD3] dark:border-[#C8AD77]/25 shadow-xs">
              <p className="font-display text-base sm:text-xl font-extrabold text-[#A88846] dark:text-[#C8AD77] leading-none">
                4.9 ★
              </p>
              <p className="text-[9px] uppercase tracking-wider text-[#617572] dark:text-[#CAD8D5] mt-1.5 font-bold">
                2,140+ Reviews
              </p>
            </div>

            <div className="bg-white/90 dark:bg-[#185553]/70 backdrop-blur-md p-3 sm:p-3.5 rounded-2xl border border-[#E5DFD3] dark:border-[#C8AD77]/25 shadow-xs">
              <p className="font-display text-base sm:text-xl font-extrabold text-[#102B2A] dark:text-[#F7F2E7] leading-none">
                24-48h
              </p>
              <p className="text-[9px] uppercase tracking-wider text-[#617572] dark:text-[#CAD8D5] mt-1.5 font-bold">
                Express Air
              </p>
            </div>

            <div className="bg-white/90 dark:bg-[#185553]/70 backdrop-blur-md p-3 sm:p-3.5 rounded-2xl border border-[#E5DFD3] dark:border-[#C8AD77]/25 shadow-xs">
              <p className="font-display text-base sm:text-xl font-extrabold text-[#A88846] dark:text-[#C8AD77] leading-none">
                Direct
              </p>
              <p className="text-[9px] uppercase tracking-wider text-[#617572] dark:text-[#CAD8D5] mt-1.5 font-bold">
                Dubai &amp; Paris
              </p>
            </div>
          </div>
        </div>

        {/* ── RIGHT COLUMN: CINEMATIC SHOWCASE STAGE (5 Cols) ── */}
        <div className="lg:col-span-6 xl:col-span-5 w-full flex justify-center lg:justify-end">
          <div className="relative w-full max-w-lg lg:max-w-none aspect-[16/11] sm:aspect-[4/3] lg:aspect-[10/11] rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden border-2 border-[#C8AD77]/60 shadow-[0_25px_60px_rgba(16,61,60,0.18)] dark:shadow-[0_25px_60px_rgba(0,0,0,0.85)] bg-[#0E3231] group">
            
            {/* The Cinematic Perfume Video */}
            <video
              ref={videoRef}
              src={heroCfg.videoUrl || '/videos/hero.mp4'}
              poster={heroCfg.desktopPosterUrl}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              preload="metadata"
              className="w-full h-full object-cover object-center filter brightness-105 contrast-105 group-hover:scale-102 transition-transform duration-700 ease-out"
            />

            {/* Subtle Gradient Vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

            {/* Floating Top Badge: Authentic Scent Sourcing */}
            <div className="absolute top-4 left-4 z-20">
              <div className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-black/70 backdrop-blur-md text-[#F0E2C8] border border-[#C8AD77]/50 shadow-md flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-[#C8AD77]" />
                <span>100% Sealed Collectible</span>
              </div>
            </div>

            {/* Floating Top Right: Sound Toggle Button */}
            <div className="absolute top-4 right-4 z-20">
              <button
                onClick={toggleMute}
                className="w-8 h-8 rounded-full bg-black/70 backdrop-blur-md border border-[#C8AD77]/50 text-[#C8AD77] hover:text-white flex items-center justify-center cursor-pointer transition-all shadow-md hover:scale-110"
                title={isMuted ? 'Enable Sound' : 'Mute Sound'}
                aria-label="Toggle Hero Video Audio"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>

            {/* Floating Bottom Card: Featured Product Spotlight or Live Batch Status */}
            <div className="absolute bottom-4 inset-x-4 z-20">
              {spotlightProduct ? (
                <div className="p-3 rounded-2xl bg-black/80 backdrop-blur-md border border-[#C8AD77]/50 text-white flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-white/10 border border-[#C8AD77]/35 shrink-0">
                      <Image
                        src={spotlightProduct.image}
                        alt={spotlightProduct.name}
                        fill
                        unoptimized={!spotlightProduct.image.startsWith('/') || spotlightProduct.image.startsWith('//')}
                        className="object-contain p-1"
                        sizes="48px"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[9px] uppercase font-bold tracking-widest text-[#C8AD77] flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        {heroCfg.spotlightLabel || 'Featured Product Spotlight'}
                      </span>
                      <p className="text-xs font-bold text-[#F7F2E7] mt-0.5 truncate">
                        {spotlightProduct.name} · {formatINR(spotlightProduct.price)}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/product/${spotlightProduct.id}`}
                    className="px-3.5 py-2 rounded-xl gold-button text-[10px] font-black uppercase tracking-wider shrink-0 cursor-pointer shadow-sm hover:scale-105 transition-transform"
                  >
                    Explore
                  </Link>
                </div>
              ) : (
                <div className="p-3 rounded-2xl bg-black/75 backdrop-blur-md border border-[#C8AD77]/40 text-white flex items-center justify-between">
                  <div>
                    <span className="text-[9px] uppercase font-bold tracking-widest text-[#C8AD77] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Vault Status: In Stock
                    </span>
                    <p className="text-xs font-bold text-[#F7F2E7] mt-0.5">
                      {heroCfg.featuredBrandsText}
                    </p>
                  </div>
                  <Link
                    href="/shop"
                    className="px-3 py-1.5 rounded-xl gold-button text-[10px] font-black uppercase tracking-wider shrink-0 cursor-pointer shadow-sm hover:scale-105 transition-transform"
                  >
                    View
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
