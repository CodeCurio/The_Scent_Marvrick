'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import Link from 'next/link'
import {
  Star,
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
  ArrowDown,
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
  const containerRef = useRef<HTMLDivElement>(null)
  const cardElementsRef = useRef<(HTMLDivElement | null)[]>([])
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([])
  const progressBarsRef = useRef<(HTMLDivElement | null)[]>([])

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

  // ── High Performance Physics Lerp Loop (Optimized with Viewport Culling & GPU acceleration) ──
  useEffect(() => {
    let targetProgress = 0
    let currentProgress = 0
    let currentActiveIdx = 0
    let animId: number
    let isVisible = false

    const handleScroll = () => {
      if (!containerRef.current || !isVisible) return
      const rect = containerRef.current.getBoundingClientRect()
      const totalScrollable = rect.height - window.innerHeight
      if (totalScrollable <= 0) return

      const scrolled = -rect.top
      targetProgress = Math.min(Math.max(scrolled / totalScrollable, 0), 1)
    }

    const renderLoop = () => {
      if (!isVisible) {
        animId = requestAnimationFrame(renderLoop)
        return
      }

      // Smooth dampening / inertia (lerp factor 0.12 for gentle glide)
      currentProgress += (targetProgress - currentProgress) * 0.12

      const floatIndex = currentProgress * (totalReels - 1)
      const roundedIndex = Math.min(Math.round(floatIndex), totalReels - 1)

      if (roundedIndex !== currentActiveIdx) {
        currentActiveIdx = roundedIndex
        setActiveIndex(roundedIndex)
      }

      // Update 3D card transforms directly via DOM using GPU hardware compositing
      const isMobile = window.innerWidth < 768
      const stepX = isMobile ? 220 : 330

      cardElementsRef.current.forEach((card, idx) => {
        if (!card) return
        const delta = idx - floatIndex
        const absDelta = Math.abs(delta)

        // Hide cards that are far away from view to save GPU cycles
        if (absDelta > (isMobile ? 1.6 : 2.4)) {
          card.style.opacity = '0'
          card.style.pointerEvents = 'none'
          card.style.visibility = 'hidden'
          return
        }

        card.style.visibility = 'visible'
        card.style.pointerEvents = absDelta < 0.4 ? 'auto' : 'none'

        // Continuous silky smooth geometry (Hardware-accelerated 3D)
        const translateX = delta * stepX
        const translateZ = -absDelta * (isMobile ? 90 : 160)
        const rotateY = delta * (isMobile ? -14 : -18)
        const scale = Math.max(0.74, 1 - absDelta * (isMobile ? 0.16 : 0.14))
        const opacity = Math.max(0, 1 - absDelta * (isMobile ? 0.6 : 0.45))
        const zIndex = Math.round(50 - absDelta * 15)

        card.style.transform = `translate3d(-50%, -50%, 0) translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`
        card.style.opacity = `${opacity}`
        card.style.zIndex = `${zIndex}`
        card.style.willChange = 'transform, opacity'
      })

      // Update story progress bars
      progressBarsRef.current.forEach((bar, idx) => {
        if (!bar) return
        const segStart = idx / totalReels
        const segEnd = (idx + 1) / totalReels
        let fill = 0
        if (currentProgress >= segEnd) fill = 100
        else if (currentProgress > segStart) {
          fill = ((currentProgress - segStart) / (segEnd - segStart)) * 100
        }
        bar.style.width = `${Math.min(100, Math.max(0, fill))}%`
      })

      animId = requestAnimationFrame(renderLoop)
    }

    // Viewport Intersection Observer: Only runs when Reels section is on-screen
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting
        if (isVisible) {
          handleScroll()
        }
      },
      { rootMargin: '200px 0px' }
    )

    if (containerRef.current) {
      observer.observe(containerRef.current)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    animId = requestAnimationFrame(renderLoop)

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', handleScroll)
      cancelAnimationFrame(animId)
    }
  }, [totalReels])

  // ── Single-Video Playback Management (Only Active Video Decodes) ──
  useEffect(() => {
    videoRefs.current.forEach((video, idx) => {
      if (!video) return

      if (idx === activeIndex && !fullscreenReel) {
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
      } else {
        video.pause()
      }
    })
  }, [activeIndex, isMuted, isPlaying, fullscreenReel])

  // ── Smooth Jump Helper ──
  const scrollToReel = useCallback((idx: number) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const containerTop = window.scrollY + rect.top
    const totalScrollable = rect.height - window.innerHeight
    const targetProgress = idx / (totalReels - 1)
    const targetScrollY = containerTop + targetProgress * totalScrollable

    window.scrollTo({
      top: targetScrollY,
      behavior: 'smooth',
    })
  }, [totalReels])

  // ── Interactions ──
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
    if (navigator.share) {
      try {
        await navigator.share({
          title: reel.caption,
          text: `Check out this wear test on The Scent Maverick: ${reel.caption}`,
          url: window.location.href,
        })
      } catch {
        // Ignored
      }
    } else {
      navigator.clipboard.writeText(window.location.href)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 2000)
    }
  }

  const togglePlay = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    setIsPlaying((prev) => !prev)
  }

  const activeReel = COMMUNITY_REELS[activeIndex] || COMMUNITY_REELS[0]
  const activeProduct = REEL_PRODUCT_MAP[activeReel.id] || {
    name: 'Signature Fragrance',
    house: 'The Scent Maverick',
    price: '₹4,999',
    link: '/#catalog',
    badge: 'Editor Pick',
  }

  return (
    <div
      ref={containerRef}
      id="reels"
      className="relative min-h-[480vh] sm:min-h-[520vh] w-full max-w-full overflow-x-clip bg-background select-none"
    >
      {/* ════════════ STICKY 100VH VIEWPORT ════════════ */}
      <div className="sticky top-0 h-[100dvh] w-full max-w-full flex flex-col justify-between py-3 sm:py-5 px-3 sm:px-6 lg:px-8 overflow-hidden z-10">
        {/* Subtle Ambient Radial Lighting */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[700px] h-[320px] sm:h-[500px] bg-[#C5A059]/[0.07] blur-[130px] rounded-full pointer-events-none -z-10" />

        {/* ════════════ COMPACT TOP BAR: HEADER & SYNCED PROGRESS ════════════ */}
        <div className="w-full max-w-[1500px] mx-auto shrink-0 z-20">
          <div className="flex items-center justify-between gap-2 sm:gap-4 pb-2 sm:pb-3 border-b border-[#C5A059]/15">
            {/* Title & Badge */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full gold-badge text-[9px] sm:text-[10px] uppercase font-bold tracking-[0.2em] shrink-0">
                <Sparkles className="w-3 h-3 text-[#C5A059]" />
                <span className="hidden xs:inline">Live</span> Reviews
              </div>
              <h2 className="font-display text-base sm:text-xl md:text-2xl font-extrabold text-foreground tracking-tight truncate">
                Wear-Tests &amp; <span className="gold-text">Sillage Tests</span>
              </h2>
            </div>

            {/* Counter & Arrows */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1.5 bg-secondary/90 px-3 py-1 rounded-full border border-[#C5A059]/30 text-[11px] sm:text-xs font-bold text-foreground">
                <span className="text-[#C5A059] font-black">
                  0{activeIndex + 1}
                </span>
                <span className="text-muted-foreground/60">/</span>
                <span>0{totalReels}</span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => scrollToReel(Math.max(0, activeIndex - 1))}
                  disabled={activeIndex === 0}
                  aria-label="Previous Reel"
                  className="p-1.5 sm:p-2 rounded-xl bg-secondary/90 text-foreground hover:text-[#C5A059] border border-[#C5A059]/30 disabled:opacity-25 disabled:pointer-events-none hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-md"
                >
                  <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
                <button
                  onClick={() =>
                    scrollToReel(Math.min(totalReels - 1, activeIndex + 1))
                  }
                  disabled={activeIndex === totalReels - 1}
                  aria-label="Next Reel"
                  className="p-1.5 sm:p-2 rounded-xl bg-secondary/90 text-foreground hover:text-[#C5A059] border border-[#C5A059]/30 disabled:opacity-25 disabled:pointer-events-none hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-md"
                >
                  <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Segmented Story Progress Bar */}
          <div className="mt-2 flex items-center gap-1.5 max-w-xl mx-auto px-1">
            {COMMUNITY_REELS.map((reel, idx) => (
              <button
                key={reel.id}
                onClick={() => scrollToReel(idx)}
                className="group relative flex-1 h-1.5 rounded-full overflow-hidden bg-foreground/10 hover:bg-white/20 transition-all cursor-pointer"
                aria-label={`Jump to reel ${idx + 1}`}
              >
                <div
                  ref={(el) => {
                    progressBarsRef.current[idx] = el
                  }}
                  className="h-full rounded-full bg-gradient-to-r from-[#F5E8C7] to-[#C5A059] shadow-[0_0_8px_rgba(197,160,89,0.7)] transition-[width] duration-75"
                  style={{ width: '0%' }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* ════════════ IMMERSIVE LARGE-SCALE RUNWAY (Continuous Physics Glide) ════════════ */}
        <div className="relative flex-1 w-full max-w-[1500px] mx-auto flex items-center justify-center my-auto overflow-hidden">
          <div
            className="relative w-full h-[66vh] max-h-[640px] min-h-[420px] flex items-center justify-center overflow-hidden"
            style={{ perspective: '1100px' }}
          >
            {COMMUNITY_REELS.map((reel, index) => {
              const isLiked = !!likedMap[reel.id]
              const isCurrent = index === activeIndex

              return (
                <div
                  key={reel.id}
                  ref={(el) => {
                    cardElementsRef.current[index] = el
                  }}
                  onClick={() => {
                    if (!isCurrent) scrollToReel(index)
                  }}
                  className="absolute top-1/2 left-1/2 will-change-transform"
                  style={{
                    transform: 'translate(-50%, -50%)',
                    transformStyle: 'preserve-3d',
                  }}
                >
                  {/* ── IMMERSIVE PHONE CHASSIS (Larger Dimensions) ── */}
                  <div
                    className={`relative w-[240px] sm:w-[280px] md:w-[310px] lg:w-[330px] h-[58vh] max-h-[580px] min-h-[380px] rounded-[34px] sm:rounded-[42px] p-[7px] sm:p-[10px] transition-colors duration-300 ${
                      isCurrent
                        ? 'bg-gradient-to-b from-[#C5A059]/40 via-[#C5A059]/20 to-[#9E7B35]/20 shadow-[0_20px_60px_rgba(197,160,89,0.25)] dark:shadow-[0_25px_90px_rgba(0,0,0,0.95),0_0_50px_rgba(197,160,89,0.35)] ring-1 ring-[#C5A059]/40'
                        : 'bg-secondary/90 border border-[#C5A059]/20 shadow-xl'
                    }`}
                  >
                    {/* Inner Screen */}
                    <div className="relative w-full h-full rounded-[28px] sm:rounded-[34px] overflow-hidden bg-black">
                      <video
                        ref={(el) => {
                          videoRefs.current[index] = el
                        }}
                        src={reel.videoUrl}
                        playsInline
                        loop
                        muted={isMuted}
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />

                      {/* Dark Luxury Vignette */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-black/40 pointer-events-none" />

                      {/* Glass Shimmer Reflection */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-transparent pointer-events-none" />

                      {/* Dynamic Island Notch */}
                      <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-30 h-4.5 w-20 sm:w-24 bg-black/90 rounded-full border border-foreground/10 flex items-center justify-center gap-1.5 px-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                        <span className="text-[8px] font-black text-white tracking-widest uppercase">
                          LIVE
                        </span>
                      </div>

                      {/* Top Left: Views Pill */}
                      <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 bg-black/65 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-foreground/10 text-[9px] sm:text-[10px] font-bold text-white shadow">
                        <Eye className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#C5A059]" />
                        <span>{reel.views}</span>
                      </div>

                      {/* Top Right: Sound & Maximize */}
                      {isCurrent && (
                        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              setIsMuted(!isMuted)
                            }}
                            aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                            className="w-8 h-8 rounded-full bg-black/70 backdrop-blur-md flex items-center justify-center text-white hover:text-[#C5A059] border border-foreground/10 hover:border-[#C5A059]/40 transition-all cursor-pointer shadow"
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
                            className="w-8 h-8 rounded-full bg-black/70 backdrop-blur-md flex items-center justify-center text-white hover:text-[#C5A059] border border-foreground/10 hover:border-[#C5A059]/40 transition-all cursor-pointer shadow"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Play/Pause Overlay Indicator */}
                      {isCurrent && !isPlaying && (
                        <div
                          onClick={togglePlay}
                          className="absolute inset-0 z-30 flex items-center justify-center bg-black/40 backdrop-blur-[2px] cursor-pointer"
                        >
                          <div className="w-14 h-14 rounded-full bg-[#C5A059] text-[#0B0B0D] flex items-center justify-center shadow-2xl">
                            <Play className="w-6 h-6 ml-0.5 fill-current" />
                          </div>
                        </div>
                      )}

                      {/* Right Floating Actions (Active Only) */}
                      {isCurrent && (
                        <div className="absolute right-3 bottom-20 sm:bottom-24 z-30 flex flex-col items-center gap-2.5">
                          <button
                            onClick={(e) => handleLike(reel.id, e)}
                            aria-label={isLiked ? 'Unlike' : 'Like'}
                            className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center backdrop-blur-md border transition-all cursor-pointer shadow-xl ${
                              isLiked
                                ? 'bg-red-600 text-white border-red-500 scale-110 shadow-red-500/50'
                                : 'bg-black/60 text-white border-foreground/10 hover:text-red-400 hover:scale-105'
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
                            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/60 backdrop-blur-md border border-foreground/10 text-white hover:text-[#C5A059] flex items-center justify-center transition-all cursor-pointer hover:scale-105 shadow"
                          >
                            <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          </button>
                        </div>
                      )}

                      {/* Bottom Caption & Handle */}
                      <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5 z-20 space-y-1.5">
                        <div className="flex items-center gap-1.5">
                          <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-[#C5A059] to-[#F5E8C7] flex items-center justify-center text-[8px] font-black text-[#0B0B0D]">
                            ✓
                          </div>
                          <span className="text-xs font-bold text-white">
                            {reel.handle}
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm font-extrabold text-white leading-snug line-clamp-2 drop-shadow">
                          {reel.caption}
                        </p>

                        {/* Equalizer animation when playing unmuted */}
                        {isCurrent && isPlaying && !isMuted && (
                          <div className="flex items-center gap-1 pt-0.5">
                            <span className="w-1 h-3 bg-[#C5A059] rounded-full animate-[bounce_1s_infinite_100ms]" />
                            <span className="w-1 h-4 bg-[#F5E8C7] rounded-full animate-[bounce_1s_infinite_300ms]" />
                            <span className="w-1 h-2 bg-[#C5A059] rounded-full animate-[bounce_1s_infinite_200ms]" />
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

        {/* ════════════ COMPACT BOTTOM DOCK: SPOTLIGHT PRODUCT ════════════ */}
        <div className="w-full max-w-xl mx-auto shrink-0 z-20">
          <div className="relative glass rounded-2xl p-2.5 sm:p-3 border border-[#C5A059]/30 shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-[#1E1E26] to-[#2B2B36] border border-[#C5A059]/40 flex items-center justify-center shrink-0 shadow">
                  <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-[#C5A059] animate-pulse" />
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
                  className="gold-button px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[10px] sm:text-[11px] font-black uppercase tracking-wider flex items-center gap-1 shadow-md cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#0B0B0D]" />
                  <span>Shop</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Scroll Prompt */}
          <div className="flex items-center justify-center gap-1 pt-1.5 text-[9px] sm:text-[10px] text-muted-foreground/80 font-medium">
            <span>Scroll gently to reveal next reel</span>
            <ArrowDown className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#C5A059] animate-bounce" />
          </div>
        </div>
      </div>

      {/* ════════════ FULLSCREEN THEATRE MODAL ════════════ */}
      {fullscreenReel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/95 backdrop-blur-2xl animate-in fade-in duration-300"
          onClick={() => setFullscreenReel(null)}
        >
          <div
            className="relative bg-[#111116] rounded-3xl overflow-hidden border border-[#C5A059]/40 shadow-2xl max-w-4xl w-full flex flex-col md:flex-row h-[85vh] max-h-[740px]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setFullscreenReel(null)}
              aria-label="Close Modal"
              className="absolute top-3 right-3 z-40 p-2 rounded-full bg-black/70 text-foreground hover:text-[#C5A059] border border-foreground/10 hover:scale-105 transition-all cursor-pointer"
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
                className="absolute top-3 left-3 p-2.5 rounded-full bg-black/70 backdrop-blur-md text-foreground hover:text-[#C5A059] border border-[#C5A059]/40 cursor-pointer shadow z-20"
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#C5A059]" />
                )}
              </button>
            </div>

            {/* Details */}
            <div className="w-full md:w-80 lg:w-96 p-5 sm:p-7 flex flex-col justify-between border-t md:border-t-0 md:border-l border-foreground/10 bg-secondary overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-foreground/10">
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

                <div className="p-3 rounded-xl bg-foreground/[0.03] border border-foreground/10 space-y-1.5 text-[11px]">
                  <div className="flex justify-between text-[#D4CBBF]">
                    <span>Longevity:</span>
                    <span className="font-bold text-[#C5A059]">
                      14+ Hours (Beast Mode)
                    </span>
                  </div>
                  <div className="flex justify-between text-[#D4CBBF]">
                    <span>Authenticity:</span>
                    <span className="font-bold text-emerald-400">
                      100% Sealed Original
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-foreground/10 space-y-2">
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
    </div>
  )
}
