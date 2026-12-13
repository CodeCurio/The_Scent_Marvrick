'use client'

import React, { useState, useRef, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { ArrowRight, Pause, Play } from 'lucide-react'
import {
  getStoredHeroConfig,
  INITIAL_HERO_CONFIG,
  HeroBannerConfig,
} from '@/lib/services/storeService'

interface HeroScene {
  id: string
  desktopSrc: string
  mobileSrc: string
  alt: string
}

const DEFAULT_HERO_SCENES: HeroScene[] = [
  {
    id: 'scene-1',
    desktopSrc: '/images/hero/desktop/scene-1.png',
    mobileSrc: '/images/hero/mobile/scene-1.png',
    alt: 'The Scent Maverick luxury Middle Eastern and designer fragrance bottles',
  },
  {
    id: 'scene-2',
    desktopSrc: '/images/hero/desktop/scene-2.png',
    mobileSrc: '/images/hero/mobile/scene-2.png',
    alt: 'Signature amber and oud collector editions on travertine stone',
  },
  {
    id: 'scene-3',
    desktopSrc: '/images/hero/desktop/scene-3.png',
    mobileSrc: '/images/hero/mobile/scene-3.png',
    alt: 'Middle Eastern extraits alongside French haute perfumery',
  },
  {
    id: 'scene-4',
    desktopSrc: '/images/hero/desktop/scene-4.png',
    mobileSrc: '/images/hero/mobile/scene-4.png',
    alt: 'Fine fragrance mist atomized from sculpted crystal flacon',
  },
  {
    id: 'scene-5',
    desktopSrc: '/images/hero/desktop/scene-5.png',
    mobileSrc: '/images/hero/mobile/scene-5.png',
    alt: 'Smouldering aged Cambodian agarwood resin on warm travertine',
  },
  {
    id: 'scene-6',
    desktopSrc: '/images/hero/desktop/scene-6.png',
    mobileSrc: '/images/hero/mobile/scene-6.png',
    alt: 'Liquid gold extrait concentration droplet',
  },
  {
    id: 'scene-7',
    desktopSrc: '/images/hero/desktop/scene-7.png',
    mobileSrc: '/images/hero/mobile/scene-7.png',
    alt: 'Velvet Taif rose petals and white jasmine blossoms',
  },
]

export default function HeroSection() {
  const [heroCfg, setHeroCfg] = useState<HeroBannerConfig>(INITIAL_HERO_CONFIG)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const load = () => {
      getStoredHeroConfig().then(setHeroCfg)
    }
    load()
    window.addEventListener('tsm-cms-updated', load)
    return () => window.removeEventListener('tsm-cms-updated', load)
  }, [])

  // Build effective scene list, prepending any Admin-uploaded custom desktop/mobile poster
  const scenes = useMemo<HeroScene[]>(() => {
    if (heroCfg.desktopPosterUrl || heroCfg.mobilePosterUrl) {
      const customScene: HeroScene = {
        id: 'custom-cms',
        desktopSrc: heroCfg.desktopPosterUrl || DEFAULT_HERO_SCENES[0].desktopSrc,
        mobileSrc: heroCfg.mobilePosterUrl || heroCfg.desktopPosterUrl || DEFAULT_HERO_SCENES[0].mobileSrc,
        alt: 'Featured Collector Fragrance Showcase',
      }
      return [customScene, ...DEFAULT_HERO_SCENES]
    }
    return DEFAULT_HERO_SCENES
  }, [heroCfg.desktopPosterUrl, heroCfg.mobilePosterUrl])

  const hasCustomVideo = Boolean(
    heroCfg.videoUrl &&
      heroCfg.videoUrl.trim() !== '' &&
      heroCfg.videoUrl.trim() !== '/videos/hero.mp4'
  )

  // Reset active slide if scene list changes
  useEffect(() => {
    setActiveIndex(0)
  }, [scenes.length])

  // Auto-cycle hero scenes when playing
  useEffect(() => {
    if (!isPlaying || hasCustomVideo || scenes.length <= 1) return
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % scenes.length)
    }, 5500)
    return () => clearInterval(timer)
  }, [isPlaying, hasCustomVideo, scenes.length])

  const handleTogglePlayback = () => {
    if (hasCustomVideo && videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
        setIsPlaying(false)
      } else {
        videoRef.current.play().catch(() => {})
        setIsPlaying(true)
      }
      return
    }
    setIsPlaying((prev) => !prev)
  }

  return (
    <section
      aria-label="Hero Showcase"
      className="relative w-full -mt-[70px] lg:-mt-[80px] pt-[70px] lg:pt-[80px] h-[calc(100svh-28px)] min-h-[600px] md:h-[calc(100vh-30px)] md:min-h-[640px] bg-[#22170F] overflow-hidden flex flex-col justify-start md:justify-center select-none"
    >
      {/* ── 1. FULL-BLEED RESPONSIVE VISUAL CANVAS ── */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {hasCustomVideo ? (
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            poster={scenes[0]?.desktopSrc}
            className="w-full h-full object-cover"
          >
            <source src={heroCfg.videoUrl} type="video/mp4" />
          </video>
        ) : (
          scenes.map((scene, idx) => {
            const isActive = idx === activeIndex
            return (
              <div
                key={scene.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  isActive ? 'opacity-100' : 'opacity-0'
                }`}
              >
                {/* Desktop & Tablet Landscape Artwork */}
                <img
                  src={scene.desktopSrc}
                  alt={scene.alt}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  className="hidden md:block w-full h-full object-cover object-right lg:object-center"
                />
                {/* Mobile Portrait Artwork */}
                <img
                  src={scene.mobileSrc}
                  alt={scene.alt}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  className="block md:hidden w-full h-full object-cover object-bottom"
                />
              </div>
            )
          })
        )}

        {/* Warm espresso top scrim for crisp transparent header legibility */}
        <div className="absolute inset-x-0 top-0 h-32 sm:h-36 bg-gradient-to-b from-[#16100C]/65 via-[#16100C]/25 to-transparent" />

        {/* Desktop directional left scrim for crisp serif typography legibility */}
        <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#1A120B]/70 via-[#1A120B]/28 to-transparent" />

        {/* Mobile upper scrim keeping top copy luminous above the lower bottle composition */}
        <div className="block md:hidden absolute inset-x-0 top-0 h-[58%] bg-gradient-to-b from-[#1A120B]/70 via-[#1A120B]/30 to-transparent" />
      </div>

      {/* ── 2. CLEAN LUXURY EDITORIAL CONTENT OVERLAY ── */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12 pt-8 sm:pt-12 md:pt-0 pb-16 md:pb-8">
        <div className="max-w-lg lg:max-w-2xl text-left">
          <h1 className="font-display font-normal text-white tracking-[-0.015em] leading-[1.08] text-[34px] sm:text-[46px] lg:text-[56px] xl:text-[64px] drop-shadow-[0_2px_18px_rgba(0,0,0,0.35)]">
            <span className="block">{heroCfg.headlinePrefix || 'Smell Different.'}</span>
            <span className="block italic font-normal mt-0.5 sm:mt-1">
              {heroCfg.headlineHighlight || 'Be Unforgettable.'}
              {heroCfg.headlineSuffix ? ` ${heroCfg.headlineSuffix}` : ''}
            </span>
          </h1>

          {heroCfg.subtitle && (
            <p className="mt-3.5 sm:mt-5 text-[13px] sm:text-[15px] lg:text-base text-white/90 font-normal leading-relaxed max-w-md drop-shadow-[0_1px_10px_rgba(0,0,0,0.35)]">
              {heroCfg.subtitle}
            </p>
          )}

          <div className="mt-6 sm:mt-8">
            <Link
              href={heroCfg.primaryCtaLink || '#catalog'}
              className="inline-flex items-center gap-4 px-6 sm:px-7 py-3 sm:py-3.5 border border-white/65 hover:border-white bg-black/15 hover:bg-white/15 backdrop-blur-[2px] text-white text-[11px] sm:text-xs font-medium uppercase tracking-[0.22em] transition-all duration-300 group"
            >
              <span>{heroCfg.primaryCtaText || 'EXPLORE COLLECTION'}</span>
              <ArrowRight className="w-4 h-4 stroke-[1.25] transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>

      {/* ── 3. BOTTOM-RIGHT CIRCULAR PLAY / PAUSE CONTROL ── */}
      <button
        type="button"
        onClick={handleTogglePlayback}
        aria-label={isPlaying ? 'Pause hero scenes' : 'Play hero scenes'}
        title={isPlaying ? 'Pause hero scenes' : 'Play hero scenes'}
        className="absolute bottom-5 right-5 sm:bottom-8 sm:right-10 lg:right-12 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-white/55 hover:border-white bg-black/25 hover:bg-black/45 backdrop-blur-sm flex items-center justify-center text-white transition-all duration-200 cursor-pointer"
      >
        {isPlaying ? (
          <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[1.75]" />
        ) : (
          <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[1.75] translate-x-[1px]" />
        )}
      </button>
    </section>
  )
}
