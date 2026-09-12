'use client'

import React from 'react'
import Link from 'next/link'
import { Sparkles, ArrowRight, Compass } from 'lucide-react'

export default function HeroSection() {
  return (
    <section className="relative w-full overflow-hidden px-4 sm:px-8 lg:px-14 bg-background py-8 sm:py-10 lg:py-0 lg:h-[calc(100vh-4.5rem)] lg:min-h-[580px] lg:max-h-[860px] flex items-center shadow-2xl">
      {/* 1. Desktop Background Video Layer (Shifted to right half with seamless left black fade) */}
      <div className="hidden lg:block absolute inset-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute inset-y-0 right-0 w-[68%] xl:w-[62%] h-full">
          <video
            src="/videos/hero.mp4"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="w-full h-full object-cover object-center filter brightness-105 contrast-105"
          />
          {/* Desktop Left-to-Right Seamless Blend */}
          <div className="absolute inset-y-0 left-0 w-48 lg:w-80 bg-gradient-to-r from-background via-background/80 to-transparent z-10" />
        </div>

        {/* Deep Black Fade for Left Column */}
        <div className="absolute inset-y-0 left-0 w-[52%] bg-gradient-to-r from-background via-background to-transparent z-10" />

        {/* Global Edge Blends */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background via-background/60 to-transparent z-10" />
        <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-background/80 to-transparent z-10" />
      </div>

      {/* 2. Main Content Layout */}
      <div className="relative z-20 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center h-full">
        {/* Left Column (Mobile: Full Width with Video Stage | Desktop: Left 6 Columns) */}
        <div className="lg:col-span-6 xl:col-span-6 flex flex-col justify-center items-start text-left space-y-4 sm:space-y-5 max-w-xl">
          {/* Collection Launch Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[10px] sm:text-[11px] uppercase tracking-[0.25em] font-bold bg-primary/15 border border-primary/40 text-primary">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>Dual Collection Launch · 2026 Edition</span>
          </div>

          {/* MOBILE ONLY: Dedicated Crystal-Clear Perfume Video Showcase */}
          <div className="lg:hidden w-full relative rounded-2xl overflow-hidden border border-primary/30 shadow-2xl aspect-[16/10] my-2 bg-background">
            <video
              src="/videos/hero.mp4"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              className="w-full h-full object-cover object-center filter brightness-105 contrast-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/50 via-transparent to-background/20 pointer-events-none" />
          </div>

          {/* Luxury Responsive Headline */}
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] xl:text-[3.1rem] font-extrabold tracking-tight leading-[1.12] text-foreground">
            Next-Gen Luxury: <br />
            <span className="font-display italic font-normal text-3xl sm:text-5xl lg:text-[3.4rem] xl:text-[3.7rem] text-primary">
              Middle Eastern Oud
            </span>{' '}
            <span className="text-foreground">meets French Elegance.</span>
          </h1>

          {/* Subtitle */}
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md font-medium leading-relaxed">
            100% full-size luxury bottles. No decants, no testers — just complete,
            sealed collectible fragrance masterpieces shipped express across India.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1 w-full sm:w-auto">
            <Link
              href="#catalog"
              className="px-6 py-3.5 sm:py-3.5 rounded-full gold-button flex items-center justify-center gap-2 text-xs font-bold tracking-wider uppercase group cursor-pointer shadow-lg shadow-primary/20 text-center"
            >
              <span>Explore Collection</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              href="#seasons"
              className="px-5 py-3.5 sm:py-3.5 rounded-full bg-card/80 hover:bg-card border border-[#C5A059]/40 hover:border-[#C5A059] text-foreground flex items-center justify-center gap-2 text-xs font-bold tracking-wider uppercase transition-all group text-center backdrop-blur-md shadow-sm"
            >
              <Compass className="w-4 h-4 text-primary group-hover:rotate-45 transition-transform" />
              <span>Find Signature Scent</span>
            </Link>
          </div>

          {/* Trust Stats Matrix */}
          <div className="pt-4 border-t border-[#C5A059]/20 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 w-full max-w-md">
            <div className="bg-foreground/[0.03] sm:bg-transparent p-2 sm:p-0 rounded-xl sm:rounded-none border border-[#C5A059]/15 sm:border-0">
              <p className="font-display text-sm sm:text-lg font-extrabold text-foreground leading-none">
                100%
              </p>
              <p className="text-[9px] uppercase tracking-wider text-muted-foreground mt-1 font-semibold">
                Full-Size Sealed
              </p>
            </div>

            <div className="bg-foreground/[0.03] sm:bg-transparent p-2 sm:p-0 rounded-xl sm:rounded-none border border-[#C5A059]/15 sm:border-0">
              <p className="font-display text-sm sm:text-lg font-extrabold text-[#8F6E28] dark:text-[#E8CD96] leading-none">
                4.9 ★
              </p>
              <p className="text-[9px] uppercase tracking-wider text-muted-foreground mt-1 font-semibold">
                2,140+ Reviews
              </p>
            </div>

            <div className="bg-foreground/[0.03] sm:bg-transparent p-2 sm:p-0 rounded-xl sm:rounded-none border border-[#C5A059]/15 sm:border-0">
              <p className="font-display text-sm sm:text-lg font-extrabold text-foreground leading-none">
                24-48h
              </p>
              <p className="text-[9px] uppercase tracking-wider text-muted-foreground mt-1 font-semibold">
                Express Air
              </p>
            </div>

            <div className="bg-foreground/[0.03] sm:bg-transparent p-2 sm:p-0 rounded-xl sm:rounded-none border border-[#C5A059]/15 sm:border-0">
              <p className="font-display text-sm sm:text-lg font-extrabold text-[#8F6E28] dark:text-[#E8CD96] leading-none">
                Direct Maisons
              </p>
              <p className="text-[9px] uppercase tracking-wider text-muted-foreground mt-1 font-semibold">
                Dubai & Paris
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Desktop Open Space for Clean Unobstructed Perfume Bottles Showcase */}
        <div className="hidden lg:block lg:col-span-6 xl:col-span-6 pointer-events-none" />
      </div>
    </section>
  )
}
