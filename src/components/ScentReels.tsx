'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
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
  Pause,
} from 'lucide-react'
import { COMMUNITY_REELS, CommunityReel } from '@/data/fragrances'

// Featured products mapped to each reel
const REEL_PRODUCT_MAP: Record<
  string,
  { name: string; house: string; price: string; link: string; badge: string }
> = {
  'reel-middle-eastern': {
    name: 'Khamrah Qahwa',
    house: 'Lattafa',
    price: '₹2,699',
    link: '/#catalog',
    badge: 'Arabian Beast',
  },
  'reel-seduction': {
    name: 'Club De Nuit Intense Man',
    house: 'Armaf',
    price: '₹3,899',
    link: '/#catalog',
    badge: 'King of Sillage',
  },
  'reel-fall-autumn': {
    name: 'Stronger With You Intensely',
    house: 'Giorgio Armani',
    price: '₹9,400',
    link: '/#catalog',
    badge: 'Date Night Seduction',
  },
  'reel-summer-fresh': {
    name: 'Sauvage Eau de Toilette',
    house: 'Christian Dior',
    price: '₹11,500',
    link: '/#catalog',
    badge: '14H Fresh Projection',
  },
  'reel-this-or-that': {
    name: 'Tobacco Vanille',
    house: 'Tom Ford',
    price: '₹22,500',
    link: '/#catalog',
    badge: 'Private Blend',
  },
  'reel-sexiest-men': {
    name: 'Baccarat Rouge 540',
    house: 'Maison Francis Kurkdjian',
    price: '₹24,500',
    link: '/#catalog',
    badge: 'Pure Luxury',
  },
  'reel-luxury-women': {
    name: 'Invictus Parfum',
    house: 'Paco Rabanne',
    price: '₹9,800',
    link: '/#catalog',
    badge: 'Pure Victory',
  },
}

export default function ScentReels() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isMuted, setIsMuted] = useState(true)
  const [isPlaying, setIsPlaying] = useState(true)
  const [fullscreenReel, setFullscreenReel] = useState<CommunityReel | null>(null)
  const [isCopied, setIsCopied] = useState(false)
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({})
  const [likesCount, setLikesCount] = useState<Record<string, number>>({
    'reel-middle-eastern': 1840,
    'reel-seduction': 3420,
    'reel-fall-autumn': 1290,
    'reel-summer-fresh': 2180,
    'reel-this-or-that': 4910,
    'reel-sexiest-men': 2750,
    'reel-luxury-women': 1630,
  })

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const carouselContainerRef = useRef<HTMLDivElement>(null)
  const touchStartXRef = useRef<number | null>(null)
  const touchStartYRef = useRef<number | null>(null)
  const isSwipingRef = useRef<boolean>(false)

  const totalReels = COMMUNITY_REELS.length
  const activeReel = COMMUNITY_REELS[activeIndex] || COMMUNITY_REELS[0]
  const activeProduct = REEL_PRODUCT_MAP[activeReel.id] || {
    name: 'Signature Fragrance',
    house: 'The Scent Maverick',
    price: '₹4,999',
    link: '/#catalog',
    badge: 'Editor Pick',
  }

  // Handle active video playback smoothly
  useEffect(() => {
    if (!videoRef.current) return
    const video = videoRef.current
    video.muted = isMuted
    video.playsInline = true
    video.loop = true

    if (isPlaying) {
      const playPromise = video.play()
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          video.muted = true
          video.play().catch(() => {})
        })
      }
    } else {
      video.pause()
    }
  }, [activeIndex, isMuted, isPlaying])

  const goToReel = useCallback((idx: number) => {
    const nextIdx = Math.max(0, Math.min(idx, totalReels - 1))
    setActiveIndex(nextIdx)
    setIsPlaying(true)
  }, [totalReels])

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev < totalReels - 1 ? prev + 1 : 0))
    setIsPlaying(true)
  }, [totalReels])

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : totalReels - 1))
    setIsPlaying(true)
  }, [totalReels])

  // Native Mobile Touch Swipe Gestures
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX
    touchStartYRef.current = e.touches[0].clientY
    isSwipingRef.current = false
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return
    const diffX = e.touches[0].clientX - touchStartXRef.current
    const diffY = e.touches[0].clientY - touchStartYRef.current

    // If horizontal delta is clearly larger than vertical, consider it a reel swipe
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 10) {
      isSwipingRef.current = true
    }
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isSwipingRef.current || touchStartXRef.current === null) {
      touchStartXRef.current = null
      touchStartYRef.current = null
      isSwipingRef.current = false
      return
    }

    const diffX = e.changedTouches[0].clientX - touchStartXRef.current
    const swipeThreshold = 45 // minimum px required for a swipe

    if (diffX < -swipeThreshold) {
      handleNext()
    } else if (diffX > swipeThreshold) {
      handlePrev()
    }

    touchStartXRef.current = null
    touchStartYRef.current = null
    isSwipingRef.current = false
  }

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (fullscreenReel) return
      if (e.key === 'ArrowRight') handleNext()
      if (e.key === 'ArrowLeft') handlePrev()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleNext, handlePrev, fullscreenReel])

  // Interactions
  const handleLike = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    const currentlyLiked = !!likedMap[id]
    setLikedMap((prev) => ({ ...prev, [id]: !currentlyLiked }))
    setLikesCount((prev) => ({
      ...prev,
      [id]: (prev[id] || 1000) + (currentlyLiked ? -1 : 1),
    }))
  }

  const handleShare = async (reel: CommunityReel, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: reel.caption,
          text: `Check out this wear test on The Scent Maverick: ${reel.caption}`,
          url: window.location.href,
        })
      } catch {
        // user cancelled share
      }
    } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 2000)
    }
  }

  const togglePlay = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    setIsPlaying((prev) => !prev)
  }

  return (
    <section
      id="reels"
      className="relative w-full max-w-full overflow-hidden bg-background py-10 sm:py-16 lg:py-20 select-none scroll-mt-14"
      style={{ transform: 'translateZ(0)' }}
    >
      {/* Optimized Background Accent (Subtle, GPU friendly) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] sm:w-[600px] h-[300px] sm:h-[450px] bg-[#C5A059]/[0.05] rounded-full pointer-events-none -z-10 blur-3xl" />

      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6 sm:gap-8">
        
        {/* ════════════ TOP BAR: HEADER & CONTROLS ════════════ */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-3 border-b border-[#C5A059]/20">
          {/* Title & Badge */}
          <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full gold-badge text-[9px] sm:text-[10px] uppercase font-black tracking-[0.2em] shrink-0">
              <Sparkles className="w-3 h-3 text-[#C5A059]" />
              <span>Live Reviews</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">
              Wear-Tests &amp; <span className="gold-text">Sillage Tests</span>
            </h2>
          </div>

          {/* Reel Indicator & Arrow Navigation */}
          <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5 bg-secondary px-3 py-1.5 rounded-full border border-[#C5A059]/30 text-xs font-bold text-foreground shadow-sm">
              <span className="text-[#C5A059] font-black">0{activeIndex + 1}</span>
              <span className="text-muted-foreground/60">/</span>
              <span>0{totalReels}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handlePrev}
                aria-label="Previous Reel"
                className="p-2 sm:p-2.5 rounded-full bg-secondary text-foreground hover:text-[#C5A059] border border-[#C5A059]/30 hover:border-[#C5A059] active:scale-95 transition-transform cursor-pointer shadow-sm"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNext}
                aria-label="Next Reel"
                className="p-2 sm:p-2.5 rounded-full bg-secondary text-foreground hover:text-[#C5A059] border border-[#C5A059]/30 hover:border-[#C5A059] active:scale-95 transition-transform cursor-pointer shadow-sm"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ════════════ SEGMENTED STORY PROGRESS BARS ════════════ */}
        <div className="flex items-center gap-1 sm:gap-2 max-w-xl mx-auto w-full px-1">
          {COMMUNITY_REELS.map((reel, idx) => {
            const isCurrent = idx === activeIndex
            const isPassed = idx < activeIndex

            return (
              <button
                key={reel.id}
                onClick={() => goToReel(idx)}
                className="group relative flex-1 h-1.5 sm:h-2 rounded-full overflow-hidden bg-foreground/10 hover:bg-foreground/20 transition-all cursor-pointer"
                aria-label={`Jump to reel ${idx + 1}`}
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isCurrent
                      ? 'bg-gradient-to-r from-[#F5E8C7] to-[#C5A059] w-full shadow-[0_0_8px_rgba(197,160,89,0.8)]'
                      : isPassed
                      ? 'bg-[#C5A059]/80 w-full'
                      : 'w-0'
                  }`}
                />
              </button>
            )
          })}
        </div>

        {/* ════════════ HIGH-PERFORMANCE REELS RUNWAY ════════════ */}
        <div
          ref={carouselContainerRef}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="relative w-full flex items-center justify-center py-2 min-h-[460px] sm:min-h-[520px] md:min-h-[580px] overflow-hidden"
        >
          {/* Main Visual Showcase Deck */}
          <div className="relative w-full max-w-4xl h-[460px] sm:h-[520px] md:h-[560px] flex items-center justify-center">
            {COMMUNITY_REELS.map((reel, index) => {
              const delta = index - activeIndex
              const isCurrent = delta === 0
              const isPrev = delta === -1
              const isNext = delta === 1
              const isFar = Math.abs(delta) > 1

              // Optimized positioning: only render close cards in DOM viewport
              if (isFar) return null

              const isLiked = !!likedMap[reel.id]

              return (
                <div
                  key={reel.id}
                  onClick={() => {
                    if (!isCurrent) goToReel(index)
                  }}
                  className={`absolute top-1/2 left-1/2 transition-all duration-500 ease-out cursor-pointer ${
                    isCurrent
                      ? 'z-30 scale-100 opacity-100 -translate-x-1/2 -translate-y-1/2'
                      : isPrev
                      ? 'z-10 scale-[0.82] opacity-40 -translate-x-[110%] sm:-translate-x-[125%] -translate-y-1/2 pointer-events-auto'
                      : 'z-10 scale-[0.82] opacity-40 translate-x-[10%] sm:translate-x-[25%] -translate-y-1/2 pointer-events-auto'
                  }`}
                  style={{
                    willChange: 'transform, opacity',
                  }}
                >
                  {/* Phone Chassis Container */}
                  <div
                    className={`relative w-[265px] xs:w-[290px] sm:w-[320px] md:w-[330px] h-[450px] xs:h-[490px] sm:h-[530px] md:h-[550px] rounded-[32px] sm:rounded-[40px] p-[6px] sm:p-[8px] transition-all duration-300 ${
                      isCurrent
                        ? 'bg-gradient-to-b from-[#C5A059]/50 via-[#C5A059]/20 to-[#9E7B35]/20 shadow-[0_15px_40px_rgba(197,160,89,0.25)] ring-1 ring-[#C5A059]/50'
                        : 'bg-secondary/80 border border-[#C5A059]/20 shadow-lg'
                    }`}
                  >
                    {/* Inner Screen */}
                    <div className="relative w-full h-full rounded-[26px] sm:rounded-[32px] overflow-hidden bg-black flex items-center justify-center">
                      {/* ⚡ VIDEO VIRTUALIZATION: ONLY ACTIVE REEL MOUNTS THE VIDEO ELEMENT ⚡ */}
                      {isCurrent ? (
                        <video
                          ref={videoRef}
                          src={reel.videoUrl}
                          playsInline
                          loop
                          muted={isMuted}
                          preload="metadata"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        // Lightweight luxury placeholder for inactive card
                        <div className="w-full h-full bg-gradient-to-b from-[#1E1E26] via-[#121217] to-black flex flex-col items-center justify-center p-6 text-center">
                          <div className="w-12 h-12 rounded-full bg-[#C5A059]/20 border border-[#C5A059]/40 flex items-center justify-center mb-3">
                            <Play className="w-5 h-5 text-[#C5A059] ml-0.5 fill-[#C5A059]" />
                          </div>
                          <p className="text-xs font-bold text-foreground/80 line-clamp-2">
                            {reel.caption}
                          </p>
                          <span className="text-[10px] text-[#C5A059] font-bold mt-2 uppercase tracking-wider">
                            Tap to View
                          </span>
                        </div>
                      )}

                      {/* Vignette Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-black/40 pointer-events-none" />

                      {/* Top Island Badge */}
                      <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-30 h-4.5 px-2.5 bg-black/85 rounded-full border border-white/10 flex items-center justify-center gap-1.5 shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                        <span className="text-[8px] font-black text-white tracking-widest uppercase">
                          WEAR TEST
                        </span>
                      </div>

                      {/* Views Count */}
                      <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 bg-black/75 px-2.5 py-1 rounded-full border border-white/10 text-[9px] sm:text-[10px] font-bold text-white shadow-sm">
                        <Eye className="w-3 h-3 text-[#C5A059]" />
                        <span>{reel.views}</span>
                      </div>

                      {/* Top Right Controls (Active Card Only) */}
                      {isCurrent && (
                        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              setIsMuted(!isMuted)
                            }}
                            aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                            className="w-8 h-8 rounded-full bg-black/80 flex items-center justify-center text-white hover:text-[#C5A059] border border-white/15 active:scale-90 transition-transform cursor-pointer shadow-md"
                          >
                            {isMuted ? (
                              <VolumeX className="w-3.5 h-3.5" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5 text-[#C5A059]" />
                            )}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              setFullscreenReel(reel)
                            }}
                            aria-label="Expand Fullscreen"
                            className="w-8 h-8 rounded-full bg-black/80 flex items-center justify-center text-white hover:text-[#C5A059] border border-white/15 active:scale-90 transition-transform cursor-pointer shadow-md"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Play/Pause Center Indicator */}
                      {isCurrent && !isPlaying && (
                        <div
                          onClick={togglePlay}
                          className="absolute inset-0 z-30 flex items-center justify-center bg-black/40 cursor-pointer"
                        >
                          <div className="w-14 h-14 rounded-full bg-[#C5A059] text-[#0B0B0D] flex items-center justify-center shadow-xl">
                            <Play className="w-6 h-6 ml-0.5 fill-current" />
                          </div>
                        </div>
                      )}

                      {/* Right Floating Actions (Active Only) */}
                      {isCurrent && (
                        <div className="absolute right-3 bottom-20 z-30 flex flex-col items-center gap-3">
                          <button
                            onClick={(e) => handleLike(reel.id, e)}
                            aria-label={isLiked ? 'Unlike' : 'Like'}
                            className={`w-10 h-10 rounded-full flex items-center justify-center border transition-transform active:scale-90 cursor-pointer shadow-lg ${
                              isLiked
                                ? 'bg-red-600 text-white border-red-500 scale-105'
                                : 'bg-black/70 text-white border-white/15 hover:text-red-400'
                            }`}
                          >
                            <Heart
                              className={`w-4.5 h-4.5 ${
                                isLiked ? 'fill-current' : ''
                              }`}
                            />
                          </button>
                          <span className="text-[10px] font-extrabold text-white drop-shadow">
                            {likesCount[reel.id] ?? '1.4k'}
                          </span>

                          <button
                            onClick={(e) => handleShare(reel, e)}
                            aria-label="Share Reel"
                            className="w-9 h-9 rounded-full bg-black/70 border border-white/15 text-white hover:text-[#C5A059] flex items-center justify-center transition-transform active:scale-90 cursor-pointer shadow-md"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Bottom Caption & Handle */}
                      <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 z-20 space-y-1 text-left">
                        <div className="flex items-center gap-1.5">
                          <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-[#C5A059] to-[#F5E8C7] flex items-center justify-center text-[8px] font-black text-[#0B0B0D]">
                            ✓
                          </div>
                          <span className="text-xs font-bold text-white drop-shadow">
                            {reel.handle}
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm font-extrabold text-white leading-snug line-clamp-2 drop-shadow">
                          {reel.caption}
                        </p>

                        {/* Equalizer animation when playing unmuted */}
                        {isCurrent && isPlaying && !isMuted && (
                          <div className="flex items-center gap-1 pt-0.5">
                            <span className="w-1 h-3 bg-[#C5A059] rounded-full animate-pulse" />
                            <span className="w-1 h-4 bg-[#F5E8C7] rounded-full animate-bounce" />
                            <span className="w-1 h-2 bg-[#C5A059] rounded-full animate-pulse" />
                            <span className="text-[9px] text-[#C5A059] font-bold ml-1 uppercase tracking-wider">
                              Audio On
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* ════════════ SPOTLIGHT PRODUCT DOCK ════════════ */}
        <div className="w-full max-w-xl mx-auto z-20">
          <div className="relative bg-secondary/90 rounded-2xl p-3 sm:p-4 border border-[#C5A059]/30 shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-card border border-[#C5A059]/40 flex items-center justify-center shrink-0 shadow-sm">
                  <Flame className="w-5 h-5 text-[#C5A059]" />
                </div>
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[8px] sm:text-[9px] uppercase font-bold px-1.5 py-0.5 rounded gold-badge">
                      {activeProduct.badge}
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-muted-foreground truncate">
                      {activeProduct.house}
                    </span>
                  </div>
                  <h4 className="font-display text-xs sm:text-sm font-bold text-foreground truncate">
                    {activeProduct.name}
                  </h4>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <span className="text-xs sm:text-sm font-black text-foreground">
                  {activeProduct.price}
                </span>
                <Link
                  href={activeProduct.link}
                  className="gold-button px-4 py-2 rounded-xl text-[10px] sm:text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-md cursor-pointer hover:scale-105 active:scale-95 transition-transform"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#0B0B0D]" />
                  <span>Shop</span>
                </Link>
              </div>
            </div>
          </div>

          <p className="text-center text-[10px] text-muted-foreground mt-2 font-medium">
            Swipe left or right to explore more reviews
          </p>
        </div>

      </div>

      {/* ════════════ FULLSCREEN THEATRE MODAL ════════════ */}
      {fullscreenReel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 animate-in fade-in duration-200"
          onClick={() => setFullscreenReel(null)}
        >
          <div
            className="relative bg-[#111116] rounded-3xl overflow-hidden border border-[#C5A059]/40 shadow-2xl max-w-4xl w-full flex flex-col md:flex-row h-[85vh] max-h-[740px]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setFullscreenReel(null)}
              aria-label="Close Modal"
              className="absolute top-3 right-3 z-40 p-2 rounded-full bg-black/70 text-foreground hover:text-[#C5A059] border border-white/10 active:scale-95 transition-transform cursor-pointer"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Video */}
            <div className="relative flex-1 bg-black flex items-center justify-center h-full overflow-hidden">
              <video
                src={fullscreenReel.videoUrl}
                autoPlay
                loop
                playsInline
                muted={isMuted}
                className="h-full w-full object-contain"
              />
              <button
                onClick={() => setIsMuted(!isMuted)}
                aria-label="Toggle Sound"
                className="absolute top-3 left-3 p-2.5 rounded-full bg-black/70 text-foreground hover:text-[#C5A059] border border-[#C5A059]/40 cursor-pointer shadow z-20"
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#C5A059]" />
                )}
              </button>
            </div>

            {/* Details */}
            <div className="w-full md:w-80 lg:w-96 p-5 sm:p-7 flex flex-col justify-between border-t md:border-t-0 md:border-l border-white/10 bg-secondary overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-white/10">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#C5A059] to-[#F5E8C7] text-[#0B0B0D] font-black flex items-center justify-center text-xs shadow-md">
                    TM
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-foreground flex items-center gap-1">
                      <span>{fullscreenReel.handle}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059]" />
                    </h4>
                    <span className="text-[10px] text-muted-foreground">
                      Verified Scent Reviewer
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[9px] uppercase font-bold tracking-widest text-[#C5A059]">
                    Scent Review &amp; Sillage Test
                  </span>
                  <p className="text-xs sm:text-sm text-foreground font-semibold leading-relaxed">
                    {fullscreenReel.caption}
                  </p>
                  <p className="text-[11px] text-muted-foreground leading-relaxed pt-1">
                    Tested in extreme Indian high heat. Sillage checked after 12+
                    hours with zero irritation.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-card border border-[#C5A059]/20 space-y-1.5 text-[11px]">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Longevity:</span>
                    <span className="font-bold text-[#C5A059]">
                      14+ Hours (Beast Mode)
                    </span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Authenticity:</span>
                    <span className="font-bold text-emerald-400">
                      100% Sealed Original
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-2">
                <Link
                  href="/#catalog"
                  onClick={() => setFullscreenReel(null)}
                  className="gold-button w-full py-3 rounded-xl text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#0B0B0D]" />
                  <span>Shop Featured Fragrance</span>
                </Link>
                <div className="flex items-center justify-between text-[10px] text-muted-foreground px-1">
                  <span>{fullscreenReel.views} Total Views</span>
                  <span className="text-[#C5A059] font-bold">
                    The Maverick Vault
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Copy Toast */}
      {isCopied && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#C5A059] text-[#0B0B0D] font-bold text-xs px-3.5 py-1.5 rounded-full shadow-2xl">
          Link copied to clipboard!
        </div>
      )}
    </section>
  )
}
