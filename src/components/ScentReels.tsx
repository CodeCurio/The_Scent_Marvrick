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
} from 'lucide-react'
import { COMMUNITY_REELS, CommunityReel } from '@/data/fragrances'

// Featured products mapped to each reel with working shop links
const REEL_PRODUCT_MAP: Record<
  string,
  { name: string; house: string; price: string; link: string; badge: string }
> = {
  'reel-middle-eastern': {
    name: 'Khamrah Qahwa',
    house: 'Lattafa',
    price: '₹2,699',
    link: '/shop?category=middle-eastern',
    badge: 'Arabian Beast',
  },
  'reel-seduction': {
    name: 'Club De Nuit Intense Man',
    house: 'Armaf',
    price: '₹3,899',
    link: '/shop?q=club+de+nuit',
    badge: 'King of Sillage',
  },
  'reel-fall-autumn': {
    name: 'Stronger With You Intensely',
    house: 'Giorgio Armani',
    price: '₹9,400',
    link: '/shop?q=vanilla',
    badge: 'Date Night Seduction',
  },
  'reel-summer-fresh': {
    name: 'Sauvage Eau de Toilette',
    house: 'Christian Dior',
    price: '₹11,500',
    link: '/shop?category=french-niche',
    badge: '14H Fresh Projection',
  },
  'reel-this-or-that': {
    name: 'Tobacco Vanille',
    house: 'Tom Ford',
    price: '₹22,500',
    link: '/shop?q=tobacco',
    badge: 'Private Blend',
  },
  'reel-sexiest-men': {
    name: 'Baccarat Rouge 540',
    house: 'Maison Francis Kurkdjian',
    price: '₹24,500',
    link: '/shop?q=elixir',
    badge: 'Pure Luxury',
  },
  'reel-luxury-women': {
    name: 'Invictus Parfum',
    house: 'Paco Rabanne',
    price: '₹9,800',
    link: '/shop?q=fresh',
    badge: 'Pure Victory',
  },
}

export default function ScentReels() {
  const containerRef = useRef<HTMLDivElement>(null)
  const cardElementsRef = useRef<(HTMLDivElement | null)[]>([])
  const progressBarsRef = useRef<(HTMLDivElement | null)[]>([])
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const touchStartXRef = useRef<number | null>(null)
  const touchStartYRef = useRef<number | null>(null)
  const isSwipingRef = useRef<boolean>(false)

  const totalReels = COMMUNITY_REELS.length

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

  const activeReel = COMMUNITY_REELS[activeIndex] || COMMUNITY_REELS[0]
  const activeProduct = REEL_PRODUCT_MAP[activeReel.id] || {
    name: 'Signature Fragrance',
    house: 'The Scent Maverick',
    price: '₹4,999',
    link: '/shop',
    badge: 'Editor Pick',
  }

  // ── High-Performance Scroll-Driven Physics Engine ──
  // Optimized for low-end mobile devices:
  // 1. Only runs when viewport IntersectionObserver is true.
  // 2. Uses cached coordinates to eliminate getBoundingClientRect layout thrashing.
  // 3. Runs RAF ONLY while progress is interpolating; sleeps when idle (0% CPU).
  // 4. Directly updates hardware-accelerated transforms without React state lag.
  useEffect(() => {
    let targetProgress = 0
    let currentProgress = 0
    let currentActiveIdx = 0
    let animId: number = 0
    let isVisible = false
    let isTicking = false
    let cachedTop = 0
    let cachedHeight = 0

    const updateMeasurements = () => {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      cachedTop = window.scrollY + rect.top
      cachedHeight = rect.height
    }

    const updateCardTransforms = (floatIdx: number) => {
      const isMobile = window.innerWidth < 768
      const stepX = isMobile ? 220 : 330

      cardElementsRef.current.forEach((card, idx) => {
        if (!card) return
        const delta = idx - floatIdx
        const absDelta = Math.abs(delta)

        // Viewport Culling: Completely hide cards that are far away to free mobile GPU memory
        if (absDelta > (isMobile ? 1.4 : 2.2)) {
          card.style.display = 'none'
          return
        }

        card.style.display = 'block'
        card.style.pointerEvents = absDelta < 0.4 ? 'auto' : 'none'

        // Hardware-accelerated 3D composition (translate3d prevents layout reflows)
        const translateX = delta * stepX
        const translateZ = -absDelta * (isMobile ? 70 : 150)
        const rotateY = delta * (isMobile ? -8 : -15)
        const scale = Math.max(0.78, 1 - absDelta * (isMobile ? 0.14 : 0.12))
        const opacity = Math.max(0, 1 - absDelta * (isMobile ? 0.65 : 0.48))
        const zIndex = Math.round(50 - absDelta * 10)

        card.style.transform = `translate3d(-50%, -50%, 0) translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`
        card.style.opacity = `${opacity}`
        card.style.zIndex = `${zIndex}`
      })
    }

    const updateProgressBars = (progress: number) => {
      const currentSegment = progress * (totalReels - 1)
      progressBarsRef.current.forEach((bar, idx) => {
        if (!bar) return
        if (idx < Math.floor(currentSegment)) {
          bar.style.width = '100%'
          bar.style.opacity = '0.9'
        } else if (idx === Math.floor(currentSegment)) {
          const fillPercent = Math.min(Math.max((currentSegment - idx) * 100, 15), 100)
          bar.style.width = `${fillPercent}%`
          bar.style.opacity = '1'
        } else {
          bar.style.width = '0%'
          bar.style.opacity = '0.2'
        }
      })
    }

    const renderLoop = () => {
      if (!isVisible) {
        isTicking = false
        return
      }

      // Smooth inertia dampening factor (0.16 provides instant responsiveness without jitter)
      currentProgress += (targetProgress - currentProgress) * 0.16

      const diff = Math.abs(targetProgress - currentProgress)
      if (diff < 0.0008) {
        currentProgress = targetProgress
      }

      const floatIndex = currentProgress * (totalReels - 1)
      const roundedIndex = Math.min(Math.round(floatIndex), totalReels - 1)

      if (roundedIndex !== currentActiveIdx) {
        currentActiveIdx = roundedIndex
        setActiveIndex(roundedIndex)
      }

      updateCardTransforms(floatIndex)
      updateProgressBars(currentProgress)

      if (diff >= 0.0008) {
        animId = requestAnimationFrame(renderLoop)
      } else {
        isTicking = false
      }
    }

    const handleScroll = () => {
      if (!containerRef.current || !isVisible) return
      const totalScrollable = cachedHeight - window.innerHeight
      if (totalScrollable <= 0) return

      const scrolled = window.scrollY - cachedTop
      targetProgress = Math.min(Math.max(scrolled / totalScrollable, 0), 1)

      if (!isTicking) {
        isTicking = true
        animId = requestAnimationFrame(renderLoop)
      }
    }

    // IntersectionObserver: Only listen to scroll and animate when this section is visible
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting
        if (isVisible) {
          updateMeasurements()
          handleScroll()
        } else {
          cancelAnimationFrame(animId)
          isTicking = false
        }
      },
      { rootMargin: '150px 0px' }
    )

    if (containerRef.current) {
      observer.observe(containerRef.current)
      updateMeasurements()
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', updateMeasurements, { passive: true })

    // Initial render
    handleScroll()

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', updateMeasurements)
      cancelAnimationFrame(animId)
    }
  }, [totalReels])

  // Handle active video playback cleanly (only 1 video plays at a time)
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

  // Smooth jump helper that glides the page scroll to the exact target reel
  const scrollToReel = useCallback(
    (idx: number) => {
      if (!containerRef.current) return
      const container = containerRef.current
      const rect = container.getBoundingClientRect()
      const containerTop = window.scrollY + rect.top
      const totalScrollable = container.offsetHeight - window.innerHeight
      if (totalScrollable <= 0) return

      const nextTarget = Math.max(0, Math.min(idx, totalReels - 1))
      const targetProgress = nextTarget / (totalReels - 1)
      const targetScrollY = containerTop + targetProgress * totalScrollable

      window.scrollTo({
        top: targetScrollY,
        behavior: 'smooth',
      })
      setIsPlaying(true)
    },
    [totalReels]
  )

  const handleNext = useCallback(() => {
    const nextIdx = activeIndex < totalReels - 1 ? activeIndex + 1 : 0
    scrollToReel(nextIdx)
  }, [activeIndex, totalReels, scrollToReel])

  const handlePrev = useCallback(() => {
    const prevIdx = activeIndex > 0 ? activeIndex - 1 : totalReels - 1
    scrollToReel(prevIdx)
  }, [activeIndex, totalReels, scrollToReel])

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

    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 12) {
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
    const swipeThreshold = 40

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
    <div
      ref={containerRef}
      id="reels"
      className="relative min-h-[220vh] sm:min-h-[250vh] lg:min-h-[280vh] w-full max-w-full bg-background select-none scroll-mt-14"
      style={{ transform: 'translateZ(0)' }}
    >
      {/* ════════════ STICKY 100DVH VIEWPORT ════════════ */}
      <div className="sticky top-0 h-[100dvh] w-full max-w-full flex flex-col justify-between py-3 sm:py-5 px-3 sm:px-6 lg:px-8 overflow-hidden z-10">
        {/* Optimized GPU Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] sm:w-[600px] h-[300px] sm:h-[450px] bg-[#C5A059]/[0.06] rounded-full pointer-events-none -z-10 blur-3xl" />

        <div className="max-w-[1500px] mx-auto w-full flex flex-col gap-3 sm:gap-5">
          {/* ════════════ TOP BAR: HEADER & CONTROLS ════════════ */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 pb-2.5 border-b border-[#C5A059]/20">
            {/* Title & Badge */}
            <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full gold-badge text-[9px] sm:text-[10px] uppercase font-black tracking-[0.2em] shrink-0">
                <Sparkles className="w-3 h-3 text-[#C5A059]" />
                <span>Live Reviews</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">
                Wear-Tests &amp; <span className="gold-text">Sillage Tests</span>
              </h2>
            </div>

            {/* Reel Indicator & Arrow Navigation */}
            <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
              <div className="flex items-center gap-1.5 bg-secondary px-3 py-1 rounded-full border border-[#C5A059]/30 text-xs font-bold text-foreground shadow-sm">
                <span className="text-[#C5A059] font-black">0{activeIndex + 1}</span>
                <span className="text-muted-foreground/60">/</span>
                <span>0{totalReels}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={handlePrev}
                  aria-label="Previous Reel"
                  className="p-1.5 sm:p-2 rounded-full bg-secondary text-foreground hover:text-[#C5A059] border border-[#C5A059]/30 hover:border-[#C5A059] active:scale-95 transition-transform cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A059]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNext}
                  aria-label="Next Reel"
                  className="p-1.5 sm:p-2 rounded-full bg-secondary text-foreground hover:text-[#C5A059] border border-[#C5A059]/30 hover:border-[#C5A059] active:scale-95 transition-transform cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A059]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* ════════════ SEGMENTED STORY PROGRESS BARS ════════════ */}
          <div className="flex items-center gap-1 sm:gap-2 max-w-xl mx-auto w-full px-1">
            {COMMUNITY_REELS.map((reel, idx) => (
              <button
                key={reel.id}
                onClick={() => scrollToReel(idx)}
                className="group relative flex-1 h-1.5 sm:h-2 rounded-full overflow-hidden bg-foreground/10 hover:bg-foreground/20 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A059]"
                aria-label={`Jump to reel ${idx + 1}`}
              >
                <div
                  ref={(el) => {
                    progressBarsRef.current[idx] = el
                  }}
                  className="h-full rounded-full bg-gradient-to-r from-[#F5E8C7] to-[#C5A059] shadow-[0_0_8px_rgba(197,160,89,0.8)] transition-all duration-75"
                  style={{ width: idx === 0 ? '100%' : '0%' }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* ════════════ 3D PERSPECTIVE REELS RUNWAY ════════════ */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="relative w-full flex-1 flex items-center justify-center my-auto min-h-[380px] xs:min-h-[440px] sm:min-h-[490px] md:min-h-[530px] overflow-hidden"
          style={{ perspective: '1100px', transformStyle: 'preserve-3d' }}
        >
          <div className="relative w-full max-w-4xl h-full flex items-center justify-center">
            {COMMUNITY_REELS.map((reel, index) => {
              const isCurrent = index === activeIndex
              const isLiked = !!likedMap[reel.id]

              return (
                <div
                  key={reel.id}
                  ref={(el) => {
                    cardElementsRef.current[index] = el
                  }}
                  onClick={() => {
                    if (!isCurrent) scrollToReel(index)
                  }}
                  className="absolute top-1/2 left-1/2 cursor-pointer"
                  style={{
                    willChange: 'transform, opacity',
                    transform:
                      index === 0
                        ? 'translate3d(-50%, -50%, 0) scale(1)'
                        : 'translate3d(-50%, -50%, 0) translateX(300px) scale(0.8)',
                    opacity: index === 0 ? 1 : 0.4,
                  }}
                >
                  {/* Phone Chassis Container */}
                  <div
                    className={`relative w-[250px] xs:w-[280px] sm:w-[310px] md:w-[325px] h-[400px] xs:h-[450px] sm:h-[490px] md:h-[515px] rounded-[30px] sm:rounded-[36px] p-[6px] sm:p-[7px] transition-all duration-300 ${
                      isCurrent
                        ? 'bg-gradient-to-b from-[#C5A059]/60 via-[#C5A059]/25 to-[#9E7B35]/20 shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_30px_rgba(197,160,89,0.3)] ring-1 ring-[#C5A059]/50'
                        : 'bg-secondary/80 border border-[#C5A059]/20 shadow-lg'
                    }`}
                  >
                    {/* Inner Screen */}
                    <div className="relative w-full h-full rounded-[24px] sm:rounded-[30px] overflow-hidden bg-black flex items-center justify-center">
                      {/* ⚡ VIDEO VIRTUALIZATION: ONLY ACTIVE REEL MOUNTS DECODER ⚡ */}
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
                        // Ultra-lightweight placeholder: Zero video decoder load on low-end devices
                        <div className="w-full h-full bg-gradient-to-b from-[#1C1C22] via-[#121217] to-black flex flex-col items-center justify-center p-5 text-center">
                          <div className="w-12 h-12 rounded-full bg-[#C5A059]/20 border border-[#C5A059]/40 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                            <Play className="w-5 h-5 text-[#C5A059] ml-0.5 fill-[#C5A059]" />
                          </div>
                          <p className="text-xs font-bold text-foreground/80 line-clamp-2 px-2">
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
                            className="w-8 h-8 rounded-full bg-black/80 flex items-center justify-center text-white hover:text-[#C5A059] border border-white/15 active:scale-90 transition-transform cursor-pointer shadow-md focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A059]"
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
                            className="w-8 h-8 rounded-full bg-black/80 flex items-center justify-center text-white hover:text-[#C5A059] border border-white/15 active:scale-90 transition-transform cursor-pointer shadow-md focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A059]"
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
                        <div className="absolute right-3 bottom-18 z-30 flex flex-col items-center gap-2.5">
                          <button
                            onClick={(e) => handleLike(reel.id, e)}
                            aria-label={isLiked ? 'Unlike' : 'Like'}
                            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border transition-transform active:scale-90 cursor-pointer shadow-lg ${
                              isLiked
                                ? 'bg-red-600 text-white border-red-500 scale-105'
                                : 'bg-black/70 text-white border-white/15 hover:text-red-400'
                            }`}
                          >
                            <Heart
                              className={`w-4 h-4 sm:w-4.5 sm:h-4.5 ${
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
                            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/70 border border-white/15 text-white hover:text-[#C5A059] flex items-center justify-center transition-transform active:scale-90 cursor-pointer shadow-md"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Bottom Caption & Handle */}
                      <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 z-20 space-y-1 text-left">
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
        <div className="w-full max-w-xl mx-auto z-20 pt-1">
          <div className="relative bg-secondary/95 backdrop-blur-md rounded-2xl p-2.5 sm:p-3.5 border border-[#C5A059]/30 shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-card border border-[#C5A059]/40 flex items-center justify-center shrink-0 shadow-sm">
                  <Flame className="w-4.5 h-4.5 text-[#C5A059]" />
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

              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <span className="text-xs sm:text-sm font-black text-foreground">
                  {activeProduct.price}
                </span>
                <Link
                  href={activeProduct.link}
                  className="gold-button px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[10px] sm:text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-md cursor-pointer hover:scale-105 active:scale-95 transition-transform"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#0B0B0D]" />
                  <span>Shop</span>
                </Link>
              </div>
            </div>
          </div>

          <p className="text-center text-[10px] text-muted-foreground mt-1.5 font-medium">
            Scroll down or swipe to glide through live wear-test reviews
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
                  href={REEL_PRODUCT_MAP[fullscreenReel.id]?.link || '/shop'}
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
    </div>
  )
}
