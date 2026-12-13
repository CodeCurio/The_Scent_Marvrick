'use client'

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Eye,
  Sparkles,
  Heart,
  ChevronLeft,
  ChevronRight,
  X,
  ShoppingBag,
  Volume2,
  VolumeX,
  Maximize2,
  Share2,
  Flame,
  CheckCircle2,
  Play,
} from 'lucide-react'
import { PRODUCTS, Product, formatINR } from '@/data/fragrances'
import {
  StorefrontReel,
  INITIAL_REELS,
  getStoredReels,
  getStoredProducts,
} from '@/lib/services/storeService'

function toEmbedIframeUrl(rawUrl?: string): string | null {
  if (!rawUrl?.trim()) return null
  const url = rawUrl.trim()
  try {
    if (url.includes('instagram.com/reel/') || url.includes('instagram.com/p/')) {
      const clean = url.split('?')[0].replace(/\/$/, '')
      return `${clean}/embed`
    }
    if (url.includes('youtube.com/shorts/')) {
      const id = url.split('youtube.com/shorts/')[1].split(/[?&/]/)[0]
      return `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&loop=1`
    }
    if (url.includes('youtu.be/')) {
      const id = url.split('youtu.be/')[1].split(/[?&/]/)[0]
      return `https://www.youtube.com/embed/${id}`
    }
    if (url.includes('youtube.com/watch')) {
      const v = new URL(url).searchParams.get('v')
      if (v) return `https://www.youtube.com/embed/${v}`
    }
  } catch {
    // ignore malformed URL
  }
  return url
}

function formatCompactCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`
  }
  return String(count)
}

export default function ScentReels() {
  const containerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const [reels, setReels] = useState<StorefrontReel[]>(INITIAL_REELS.filter((r) => r.active))
  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isMuted, setIsMuted] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isBuffering, setIsBuffering] = useState(false)
  const [isInView, setIsInView] = useState(false)
  const [isTabVisible, setIsTabVisible] = useState(true)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const [isLowData, setIsLowData] = useState(false)
  const [fullscreenReel, setFullscreenReel] = useState<StorefrontReel | null>(null)
  const [isCopied, setIsCopied] = useState(false)
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({})
  const [likesCount, setLikesCount] = useState<Record<string, number>>({})

  useEffect(() => {
    let cancelled = false
    const sync = () => {
      getStoredReels().then((list) => {
        if (cancelled) return
        const active = list
          .filter((r) => r.active)
          .sort((a, b) => (a.displayOrder || 99) - (b.displayOrder || 99))
        setReels(active.length > 0 ? active : INITIAL_REELS.filter((r) => r.active))
      })
      getStoredProducts().then((prods) => {
        if (!cancelled) setProductsList(prods)
      })
    }
    sync()
    window.addEventListener('tsm-cms-updated', sync)
    window.addEventListener('tsm-products-updated', sync)
    return () => {
      cancelled = true
      window.removeEventListener('tsm-cms-updated', sync)
      window.removeEventListener('tsm-products-updated', sync)
    }
  }, [])

  // Detect reduced motion, data-saver / slow network & tab visibility for low-end compatibility
  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mq.matches)
    const onMqChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches)
    mq.addEventListener('change', onMqChange)

    const conn = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    if (conn) {
      setIsLowData(Boolean(conn.saveData) || conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g')
    }

    const onVisibilityChange = () => {
      const visible = !document.hidden
      setIsTabVisible(visible)
      if (!visible && videoRef.current) {
        videoRef.current.pause()
        setIsPlaying(false)
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      mq.removeEventListener('change', onMqChange)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  // Lock background scroll when theatre modal is open
  useEffect(() => {
    if (!fullscreenReel) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [fullscreenReel])

  // Touch Swipe tracking
  const touchStartX = useRef<number | null>(null)
  const touchStartY = useRef<number | null>(null)

  const totalReels = reels.length
  const safeIndex = totalReels > 0 ? Math.min(activeIndex, totalReels - 1) : 0
  const activeReel = reels[safeIndex] || INITIAL_REELS[0]

  const productLookup = useMemo(() => {
    const byId = new Map<string, Product>()
    const bySku = new Map<string, Product>()
    for (const p of productsList) {
      byId.set(p.id, p)
      if (p.variants) {
        for (const v of p.variants) {
          if (v.sku) bySku.set(v.sku.toUpperCase(), p)
        }
      }
    }
    return { byId, bySku }
  }, [productsList])

  const resolveReelMeta = useCallback(
    (reel: StorefrontReel) => {
      const matchedProd =
        (reel.linkedProductId ? productLookup.byId.get(reel.linkedProductId) : undefined) ||
        (reel.linkedSku ? productLookup.bySku.get(reel.linkedSku.toUpperCase()) : undefined)
      return {
        name: matchedProd?.name || 'Signature Fragrance',
        house: matchedProd?.house || 'The Scent Maverick',
        price: matchedProd ? formatINR(matchedProd.price) : '₹4,200',
        link: matchedProd ? `/product/${matchedProd.id}` : '/shop',
        badge: matchedProd?.badge || 'Verified Wear Test',
        poster: reel.thumbnailUrl || matchedProd?.image || '/images/products/nocturno.webp',
        longevity: matchedProd?.longevity || '14+ Hours',
      }
    },
    [productLookup]
  )

  const activeMeta = resolveReelMeta(activeReel)

  // 1. Viewport IntersectionObserver: Pause video when not in viewport to save 100% CPU
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        const inView = entry.isIntersecting
        setIsInView(inView)
        if (!inView && videoRef.current) {
          videoRef.current.pause()
          setIsPlaying(false)
        }
      },
      { threshold: 0.2 }
    )

    if (containerRef.current) {
      observer.observe(containerRef.current)
    }

    return () => observer.disconnect()
  }, [])

  // 2. High-Performance Video Management for the 3D Active Card
  const activeEmbedUrl = toEmbedIframeUrl(activeReel.embedUrl)
  const shouldAutoplay = isInView && isTabVisible && !fullscreenReel && !isLowData

  useEffect(() => {
    const video = videoRef.current
    if (!video || activeEmbedUrl || !activeReel.videoUrl) return

    video.muted = isMuted

    if (shouldAutoplay) {
      const playPromise = video.play()
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => {
            video.muted = true
            setIsMuted(true)
            video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false))
          })
      }
    } else {
      video.pause()
      setIsPlaying(false)
    }
  }, [activeReel.id, activeReel.videoUrl, activeEmbedUrl, shouldAutoplay, isMuted])

  // 3. Play / Pause Toggle
  const handleTogglePlay = useCallback(() => {
    const video = videoRef.current
    if (!video) return

    if (isPlaying) {
      video.pause()
      setIsPlaying(false)
    } else {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          video.muted = true
          setIsMuted(true)
          video.play().then(() => setIsPlaying(true)).catch(() => { })
        })
    }
  }, [isPlaying])

  // 4. Switch Reel with Smooth 3D Interpolation
  const goToReel = useCallback(
    (index: number) => {
      const target = (index + totalReels) % totalReels
      setActiveIndex(target)
    },
    [totalReels]
  )

  const handleNext = useCallback(() => goToReel(activeIndex + 1), [activeIndex, goToReel])
  const handlePrev = useCallback(() => goToReel(activeIndex - 1), [activeIndex, goToReel])

  // 5. Keyboard Navigation (scoped to visible section + Escape to close modal)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (fullscreenReel) {
        if (e.key === 'Escape') setFullscreenReel(null)
        return
      }
      if (!isInView) return
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) {
        return
      }
      if (e.key === 'ArrowRight') handleNext()
      if (e.key === 'ArrowLeft') handlePrev()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleNext, handlePrev, fullscreenReel, isInView])

  // 6. Touch Swipe Handler
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
    touchStartY.current = e.touches[0].clientY
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return
    const diffX = e.changedTouches[0].clientX - touchStartX.current
    const diffY = e.changedTouches[0].clientY - touchStartY.current

    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 35) {
      if (diffX < 0) {
        handleNext()
      } else {
        handlePrev()
      }
    }

    touchStartX.current = null
    touchStartY.current = null
  }

  // 7. Likes & Sharing
  const handleLike = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    const currentlyLiked = !!likedMap[id]
    setLikedMap((prev) => ({ ...prev, [id]: !currentlyLiked }))
    setLikesCount((prev) => ({
      ...prev,
      [id]: (prev[id] ?? 1800) + (currentlyLiked ? -1 : 1),
    }))
  }

  const handleShare = async (reel: StorefrontReel, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: reel.caption,
          text: `Check out this fragrance wear test on The Scent Maverick: ${reel.caption}`,
          url: window.location.href,
        })
      } catch {
        // user cancelled
      }
    } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 2000)
    }
  }

  return (
    <section
      ref={containerRef}
      id="reels"
      className="relative w-full py-12 sm:py-16 lg:py-20 bg-background transition-colors scroll-mt-20 overflow-hidden select-none"
    >
      {/* ── AMBIENT 3D RUNWAY GLOWS (Zero-Blur Radial Gradients for 60fps Low-End GPUs) ── */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[380px] sm:w-[560px] h-[380px] sm:h-[560px] rounded-full pointer-events-none opacity-80 dark:opacity-60"
        style={{ background: 'radial-gradient(circle, rgba(200,173,119,0.14) 0%, transparent 70%)' }}
      />
      <div
        aria-hidden="true"
        className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[380px] sm:w-[560px] h-[380px] sm:h-[560px] rounded-full pointer-events-none opacity-80 dark:opacity-70"
        style={{ background: 'radial-gradient(circle, rgba(140,109,63,0.13) 0%, transparent 70%)' }}
      />

      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-6 sm:space-y-8 relative z-10">

        {/* ── 1. TOP HEADER WITH REAL-TIME INDICATOR & CONTROLS ── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E5DDD0] dark:border-[#36291E]">
          <div className="space-y-1.5 sm:space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#C8AD77]/40 bg-[#C8AD77]/10 text-[9px] sm:text-[10px] uppercase font-bold tracking-[0.25em] text-[#8C6D3F] dark:text-[#C8AD77]">
              <Sparkles className="w-3 h-3 text-[#C8AD77]" />
              <span>REAL VIDEO REVIEWS</span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-semibold text-foreground tracking-tight">
              See Them in <span className="font-display italic font-normal text-[#8C6D3F] dark:text-[#DFCDA4]">Action</span>
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-xl font-normal leading-relaxed">
              Honest community reviews tested in Indian heat — see how long each scent actually lasts.
            </p>
          </div>

          {/* Right Header Navigation Pill */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1.5 bg-card px-3.5 py-1.5 rounded-full border border-[#E5DDD0] dark:border-[#36291E] text-xs font-bold text-foreground shadow-xs">
              <span className="text-[#8C6D3F] dark:text-[#C8AD77] font-black">{String(safeIndex + 1).padStart(2, '0')}</span>
              <span className="text-muted-foreground/60">/</span>
              <span>{String(totalReels).padStart(2, '0')}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handlePrev}
                aria-label="Previous Review Reel"
                className="w-10 h-10 rounded-full bg-card hover:bg-[#F2ECE1] dark:hover:bg-[#261C14] text-foreground hover:text-[#8C6D3F] dark:hover:text-[#C8AD77] border border-[#E5DDD0] dark:border-[#36291E] flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-95"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={handleNext}
                aria-label="Next Review Reel"
                className="w-10 h-10 rounded-full bg-card hover:bg-[#F2ECE1] dark:hover:bg-[#261C14] text-foreground hover:text-[#8C6D3F] dark:hover:text-[#C8AD77] border border-[#E5DDD0] dark:border-[#36291E] flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-95"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* ── 2. SEGMENTED STORY PROGRESS TABS (INSTANT REEL GLIDE) ── */}
        <div className="flex items-center gap-1.5 sm:gap-2 max-w-2xl mx-auto w-full px-2">
          {reels.map((reel, idx) => {
            const isActive = idx === safeIndex
            return (
              <button
                key={reel.id}
                onClick={() => goToReel(idx)}
                aria-label={`Jump to reel ${idx + 1}`}
                className="group relative flex-1 h-2 rounded-full overflow-hidden bg-black/10 dark:bg-white/10 hover:bg-black/20 transition-all cursor-pointer"
              >
                <div
                className={`h-full rounded-full transition-all duration-300 ${isActive
                    ? 'w-full bg-gradient-to-r from-[#DFCDA4] to-[#C8AD77] shadow-[0_0_10px_rgba(200,173,119,0.8)]'
                    : 'w-0'
                  }`}
                      />
              </button>
            )
          })}
        </div>

        {/* ── 3. THE 3D PERSPECTIVE COVERFLOW RUNWAY ── */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative w-full flex items-center justify-center py-4 min-h-[480px] xs:min-h-[520px] sm:min-h-[560px] md:min-h-[600px] overflow-visible touch-pan-y"
          style={
            prefersReducedMotion
              ? undefined
              : {
                  perspective: '1200px',
                  transformStyle: 'preserve-3d',
                }
          }
        >
          {/* Left Arrow Runway Button (PC Click Navigation) */}
          <button
            onClick={handlePrev}
            aria-label="Glide Left"
            className="hidden md:flex absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-40 w-12 h-12 rounded-full bg-card/95 dark:bg-[#1E150E]/95 hover:bg-[#F2ECE1] dark:hover:bg-[#261C14] text-[#1E150E] dark:text-[#F6F0E6] hover:text-[#8C6D3F] dark:hover:text-[#C8AD77] border border-[#C8AD77]/50 shadow-xl items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Right Arrow Runway Button (PC Click Navigation) */}
          <button
            onClick={handleNext}
            aria-label="Glide Right"
            className="hidden md:flex absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-40 w-12 h-12 rounded-full bg-card/95 dark:bg-[#1E150E]/95 hover:bg-[#F2ECE1] dark:hover:bg-[#261C14] text-[#1E150E] dark:text-[#F6F0E6] hover:text-[#8C6D3F] dark:hover:text-[#C8AD77] border border-[#C8AD77]/50 shadow-xl items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* 3D CARDS DECK CONTAINER */}
          <div
            className="relative w-full max-w-5xl h-[460px] xs:h-[500px] sm:h-[540px] md:h-[570px] flex items-center justify-center"
            style={prefersReducedMotion ? undefined : { transformStyle: 'preserve-3d' }}
          >
            {reels.map((reel, index) => {
              // Calculate shortest cyclic delta (-3 to +3)
              let delta = index - safeIndex
              if (delta > totalReels / 2) delta -= totalReels
              if (delta < -totalReels / 2) delta += totalReels

              const absDelta = Math.abs(delta)
              // Viewport Culling: Render up to 5 cards (delta -2 to +2), skip outer cards for 60fps GPU speed
              if (absDelta > 2) return null

              const isCurrent = delta === 0
              const meta = resolveReelMeta(reel)
              const embedSrc = toEmbedIframeUrl(reel.embedUrl)
              const isLiked = !!likedMap[reel.id]

              // 3D Matrix Math (Hardware Accelerated on Compositor Thread)
              // Step distance: 290px desktop, 200px mobile
              // Depth Z: -150px per step
              // Rotation Y: -24deg per step
              return (
                <div
                  key={reel.id}
                  onClick={() => {
                    if (!isCurrent) goToReel(index)
                  }}
                  className={`absolute top-1/2 left-1/2 cursor-pointer transition-[transform,opacity] duration-500 ease-out ${isCurrent
                    ? 'z-30 pointer-events-auto'
                    : 'pointer-events-auto hover:opacity-90'
                    }`}
                  style={{
                    transformStyle: prefersReducedMotion ? 'flat' : 'preserve-3d',
                    willChange: absDelta <= 1 ? 'transform' : 'auto',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: prefersReducedMotion
                      ? `translate3d(-50%, -50%, 0) translateX(calc(${delta} * clamp(200px, 22vw, 305px))) scale(${1 - absDelta * 0.12})`
                      : `translate3d(-50%, -50%, 0) translateX(calc(${delta} * clamp(200px, 22vw, 305px))) translateZ(${-absDelta * 145
                      }px) rotateY(${delta * -22}deg) scale(${1 - absDelta * 0.12
                      })`,
                    opacity: 1 - absDelta * 0.38,
                    zIndex: 30 - absDelta * 10,
                  }}
                >
                  {/* Phone Chassis Container */}
                  <div
                    className={`relative w-[275px] xs:w-[305px] sm:w-[330px] md:w-[350px] h-[440px] xs:h-[480px] sm:h-[520px] md:h-[550px] rounded-[30px] sm:rounded-[36px] p-[6px] sm:p-[7px] transition-all duration-300 ${isCurrent
                      ? 'bg-gradient-to-b from-[#C8AD77]/80 via-[#C8AD77]/40 to-[#9C824E]/25 shadow-[0_25px_60px_rgba(22,16,12,0.28)] dark:shadow-[0_25px_60px_rgba(0,0,0,0.92)] ring-1 ring-[#C8AD77]/70'
                      : 'bg-card/85 dark:bg-[#1D150F]/85 border border-[#E5DDD0] dark:border-[#36291E] shadow-xl hover:border-[#C8AD77]/50'
                      }`}
                  >
                    {/* Inner Screen */}
                    <div className="relative w-full h-full rounded-[24px] sm:rounded-[30px] overflow-hidden bg-black flex items-center justify-center group">

                      {/* ⚡ VIDEO VIRTUALIZATION: Center Card Renders & Plays Video/Embed, Side Cards Render Lightweight Thumbnail ⚡ */}
                      {isCurrent && embedSrc ? (
                        <iframe
                          src={embedSrc}
                          title={reel.caption}
                          loading="lazy"
                          allow="autoplay; encrypted-media; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full border-0 relative z-20"
                        />
                      ) : isCurrent ? (
                        <video
                          key={reel.id}
                          ref={videoRef}
                          src={reel.videoUrl}
                          playsInline
                          loop
                          muted={isMuted}
                          poster={meta.poster}
                          preload="metadata"
                          onWaiting={() => setIsBuffering(true)}
                          onCanPlay={() => setIsBuffering(false)}
                          onPlaying={() => {
                            setIsBuffering(false)
                            setIsPlaying(true)
                          }}
                          onPause={() => setIsPlaying(false)}
                          onError={() => {
                            setIsBuffering(false)
                            setIsPlaying(false)
                          }}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="relative w-full h-full">
                          <Image
                            src={meta.poster || '/images/products/nocturno.webp'}
                            alt={meta.name || reel.handle}
                            fill
                            unoptimized={!meta.poster.startsWith('/') || meta.poster.startsWith('//')}
                            className="object-cover"
                            sizes="350px"
                          />
                          {/* Centered Subtle 3D Play Icon on Side Cards */}
                          <div className="absolute inset-0 flex items-center justify-center bg-black/35 group-hover:bg-black/20 transition-colors">
                            <div className="w-12 h-12 rounded-full bg-[#C8AD77]/90 text-[#16100C] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                              <Play className="w-5 h-5 ml-0.5 fill-current" />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Deep Luxury Contrast Vignette */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/35 pointer-events-none" />

                      {/* Top Badge: Video Review */}
                      <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 border border-[#C8AD77]/40 text-white shadow-xs">
                        <span className={`w-1.5 h-1.5 rounded-full bg-red-500 ${isInView ? 'motion-safe:animate-pulse' : ''}`} />
                        <span className="text-[9px] font-black uppercase tracking-wider text-[#F7F2E7]">
                          REVIEW
                        </span>
                      </div>

                      {/* Views Count */}
                      <div className="absolute top-3 right-12 z-20 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/75 border border-white/10 text-white text-[9px] font-bold shadow-xs">
                        <Eye className="w-3 h-3 text-[#C8AD77]" />
                        <span>{reel.views}</span>
                      </div>

                      {/* Sound Toggle (Active Direct Video Only) */}
                      {isCurrent && !embedSrc && (
                        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              if (videoRef.current) {
                                videoRef.current.muted = !isMuted
                                setIsMuted(!isMuted)
                              }
                            }}
                            aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                            className="w-7 h-7 rounded-full bg-black/75 border border-white/20 text-white hover:text-[#C8AD77] flex items-center justify-center cursor-pointer transition-transform active:scale-90"
                          >
                            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#C8AD77]" />}
                          </button>
                        </div>
                      )}

                      {/* Play / Pause Toggle & Buffering Indicator (Active Direct Video Only) */}
                      {isCurrent && !embedSrc && (
                        <div
                          onClick={handleTogglePlay}
                          className="absolute inset-0 z-10 flex items-center justify-center cursor-pointer"
                        >
                          {isBuffering && isPlaying ? (
                            <div className="w-11 h-11 rounded-full border-2 border-[#C8AD77]/30 border-t-[#C8AD77] animate-spin" />
                          ) : !isPlaying ? (
                            <div className="w-14 h-14 rounded-full bg-[#C8AD77] text-[#16100C] flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-transform">
                              <Play className="w-6 h-6 ml-0.5 fill-current" />
                            </div>
                          ) : null}
                        </div>
                      )}

                      {/* Right Floating Actions (Heart & Share & Fullscreen) */}
                      {
                        isCurrent && (
                          <div className="absolute right-3 bottom-24 z-20 flex flex-col items-center gap-2.5">
                            <button
                              onClick={(e) => handleLike(reel.id, e)}
                              aria-label="Like review"
                              className={`w-9 h-9 rounded-full flex items-center justify-center border transition-transform cursor-pointer shadow-lg active:scale-90 ${isLiked
                                ? 'bg-red-600 text-white border-red-500 scale-105'
                                : 'bg-black/75 text-white border-white/20 hover:text-red-400'
                                }`}
                            >
                              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                            </button>
                            <span className="text-[9px] font-extrabold text-white drop-shadow">
                              {formatCompactCount(likesCount[reel.id] ?? 1800)}
                            </span>

                            <button
                              onClick={(e) => handleShare(reel, e)}
                              aria-label="Share review link"
                              className="w-9 h-9 rounded-full bg-black/75 border border-white/20 text-white hover:text-[#C8AD77] flex items-center justify-center cursor-pointer transition-transform active:scale-90 shadow-md"
                            >
                              <Share2 className="w-4 h-4" />
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                setFullscreenReel(reel)
                              }}
                              aria-label="Expand theatre view"
                              className="w-9 h-9 rounded-full bg-black/75 border border-white/20 text-white hover:text-[#C8AD77] flex items-center justify-center cursor-pointer transition-transform active:scale-90 shadow-md"
                            >
                              <Maximize2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}

                      {/* Bottom Caption & Reviewer Bio */}
                      <div className="absolute inset-x-0 bottom-0 p-4 z-20 space-y-1.5 text-left pointer-events-none">
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-[#C8AD77] to-[#DFCDA4] flex items-center justify-center text-[9px] font-black text-[#16100C]">
                            ✓
                          </div>
                          <span className="text-xs font-bold text-white drop-shadow">
                            {reel.handle}
                          </span>
                          <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-[#C8AD77]/25 text-[#F0E2C8] border border-[#C8AD77]/40">
                            {meta?.longevity || '14+ Hours'}
                          </span>
                        </div>

                        <p className="text-xs sm:text-[13px] font-extrabold text-white leading-snug line-clamp-2 drop-shadow">
                          {reel.caption}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* ── 4. SPOTLIGHT PRODUCT DOCK (DIRECT ONE-CLICK BUY CTA) ── */}
        <div className="w-full max-w-xl mx-auto z-20">
          <div className="bg-card rounded-2xl p-3 sm:p-4 border border-[#E5DDD0] dark:border-[#36291E] shadow-lg flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-12 h-12 rounded-xl bg-[#FAF7F2] dark:bg-[#1E150E] border border-[#C8AD77]/40 flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
                <Image
                  src={activeMeta.poster}
                  alt={activeMeta.name}
                  fill
                  unoptimized={!activeMeta.poster.startsWith('/') || activeMeta.poster.startsWith('//')}
                  className="object-contain p-1"
                  sizes="48px"
                />
              </div>
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[8px] sm:text-[9px] uppercase font-bold px-1.5 py-0.5 rounded gold-badge">
                    {activeMeta.badge}
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-muted-foreground truncate">
                    {activeMeta.house}
                  </span>
                </div>
                <h4 className="font-display text-xs sm:text-sm font-bold text-foreground truncate">
                  {activeMeta.name}
                </h4>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <span className="text-xs sm:text-sm font-black text-foreground">
                {activeMeta.price}
              </span>
              <Link
                href={activeMeta.link}
                className="px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-[#DFCDA4] via-[#C8AD77] to-[#A88846] text-[#16100C] text-[10px] sm:text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-md cursor-pointer hover:scale-105 active:scale-95 transition-transform"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#16100C]" />
                <span>Shop</span>
              </Link>
            </div>
          </div>

          <p className="text-center text-[11px] text-muted-foreground mt-2 font-medium">
            Click any 3D review card or use arrows / swipe to glide through live wear-tests
          </p>
        </div>
      </div>

      {/* ── 5. FULLSCREEN THEATRE MODAL ── */}
      {fullscreenReel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={fullscreenReel.caption}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 animate-in fade-in duration-200"
          onClick={() => setFullscreenReel(null)}
        >
          <div
            className="relative bg-[#140E0A] rounded-3xl overflow-hidden border border-[#C8AD77]/40 shadow-2xl max-w-4xl w-full flex flex-col md:flex-row h-[85vh] max-h-[740px]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setFullscreenReel(null)}
              aria-label="Close Modal"
              className="absolute top-3 right-3 z-40 p-2 rounded-full bg-black/75 text-white hover:text-[#C8AD77] border border-white/20 cursor-pointer shadow-md"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Video Pane */}
            <div className="relative flex-1 bg-black flex items-center justify-center h-full overflow-hidden">
              {toEmbedIframeUrl(fullscreenReel.embedUrl) ? (
                <iframe
                  src={toEmbedIframeUrl(fullscreenReel.embedUrl)!}
                  title={fullscreenReel.caption}
                  loading="lazy"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <>
                  <video
                    src={fullscreenReel.videoUrl}
                    poster={resolveReelMeta(fullscreenReel).poster}
                    autoPlay
                    loop
                    playsInline
                    muted={isMuted}
                    className="h-full w-full object-contain"
                  />
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    aria-label="Toggle Sound"
                    className="absolute top-3 left-3 p-2.5 rounded-full bg-black/70 text-white hover:text-[#C8AD77] border border-[#C8AD77]/40 cursor-pointer shadow-md z-20"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#C8AD77]" />}
                  </button>
                </>
              )}
            </div>

            {/* Details Pane */}
            <div className="w-full md:w-80 lg:w-96 p-5 sm:p-7 flex flex-col justify-between border-t md:border-t-0 md:border-l border-white/10 bg-[#1A120C] text-[#F6F0E6] overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-[#36291E]">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#C8AD77] to-[#DFCDA4] text-[#16100C] font-black flex items-center justify-center text-xs shadow-md">
                    TM
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#F6F0E6] flex items-center gap-1">
                      <span>{fullscreenReel.handle}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#C8AD77]" />
                    </h4>
                    <span className="text-[10px] text-[#B9AB99]">
                      Verified Fragrance Reviewer
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[9px] uppercase font-bold tracking-widest text-[#C8AD77]">
                    Scent Review &amp; Sillage Test
                  </span>
                  <p className="text-xs sm:text-sm text-[#F6F0E6] font-semibold leading-relaxed">
                    {fullscreenReel.caption}
                  </p>
                  <p className="text-[11px] text-[#B9AB99] leading-relaxed pt-1">
                    Tested in extreme Indian high heat (38°C+). Sillage checked after 12+ hours with zero skin irritation.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#241A12] border border-[#36291E] space-y-1.5 text-[11px]">
                  <div className="flex justify-between text-[#B9AB99]">
                    <span>Longevity:</span>
                    <span className="font-bold text-[#C8AD77]">
                      {resolveReelMeta(fullscreenReel).longevity || '14+ Hours (Beast Mode)'}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#B9AB99]">
                    <span>Authenticity:</span>
                    <span className="font-bold text-emerald-400">
                      100% Sealed Original
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#36291E] space-y-2">
                <Link
                  href={resolveReelMeta(fullscreenReel).link || '/shop'}
                  onClick={() => setFullscreenReel(null)}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#DFCDA4] via-[#C8AD77] to-[#A88846] text-[#16100C] text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl cursor-pointer hover:scale-102 transition-transform"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#16100C]" />
                  <span>Buy Featured Fragrance</span>
                </Link>
                <div className="flex items-center justify-between text-[10px] text-[#B9AB99] px-1">
                  <span>{fullscreenReel.views} Total Views</span>
                  <span className="text-[#C8AD77] font-bold">
                    The Maverick Vault
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {isCopied && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#C8AD77] text-[#16100C] font-bold text-xs px-4 py-2 rounded-full shadow-2xl">
          Link copied to clipboard!
        </div>
      )}
    </section>
  )
}
