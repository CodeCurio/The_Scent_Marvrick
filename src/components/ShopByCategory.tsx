'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Sparkles,
  Crown,
  Flame,
  Zap,
  Sun,
  ArrowUpRight,
} from 'lucide-react'

const CATEGORIES = [
  {
    id: 'middle-eastern-oud',
    title: 'Middle Eastern Oud',
    shortTitle: 'Middle Eastern Oud',
    badge: 'Arabian Royalty',
    count: '5 Bottles',
    icon: Crown,
    desc: 'Rare aged Cambodian agarwood, Persian saffron, and taif rose formulated for unyielding evening sillage.',
    notes: ['Aged Oud', 'Persian Saffron', 'Royal Amber', 'Taif Rose'],
    bgImage: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1200&q=85',
    primaryBottle: '/images/products/laathani.webp',
    secondaryBottle: '/images/products/nocturno.webp',
    accentColor: '#C5A059',
  },
  {
    id: 'french-niche',
    title: 'French Niche',
    shortTitle: 'French Niche',
    badge: 'Haute Parfumerie',
    count: '5 Bottles',
    icon: Sparkles,
    desc: 'Royal essences, noble blue lavender, bourbon vanilla, and sparkling citrus from master Parisian houses.',
    notes: ['Bourbon Vanilla', 'Calabrian Bergamot', 'Guaiac Wood'],
    bgImage: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1000&q=85',
    primaryBottle: '/images/products/layton.webp',
    secondaryBottle: '/images/products/sauvage-elixir.webp',
    accentColor: '#C5A059',
  },
  {
    id: 'beast-mode-extraits',
    title: 'Beast-Mode Extraits',
    shortTitle: 'Beast Extraits',
    badge: '30%+ Oil',
    count: '24H Sillage',
    icon: Zap,
    desc: 'High-concentration pure parfum elixirs engineered for non-stop projection in heat and cold.',
    notes: ['Pure Elixir', '24H Projection', 'Beast Mode'],
    bgImage: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=800&q=85',
    primaryBottle: '/images/products/supremacy.webp',
    accentColor: '#C5A059',
  },
  {
    id: 'date-night-gourmand',
    title: 'Date Night Gourmand',
    shortTitle: 'Date Night',
    badge: 'Addictive',
    count: 'Top Compliments',
    icon: Flame,
    desc: 'Warm cinnamon, glazed chestnut toffee, and sensual bourbon vanilla that leave an intoxicating trail.',
    notes: ['Ceylon Cinnamon', 'Toffee', 'Bourbon Vanilla'],
    bgImage: 'https://images.unsplash.com/photo-1506368249639-73a05d6f6488?auto=format&fit=crop&w=800&q=85',
    primaryBottle: '/images/products/9pm.webp',
    accentColor: '#ea580c',
  },
  {
    id: 'fresh-citrus-aquatic',
    title: 'Fresh Citrus & Aquatic',
    shortTitle: 'High-Heat Fresh',
    badge: 'High Heat',
    count: 'Crisp & Clean',
    icon: Sun,
    desc: 'Sparkling Calabrian bergamot, ocean breeze, and mineral ambergris tailored for tropical heat.',
    notes: ['Bergamot', 'Marine Accord', 'Ambergris'],
    bgImage: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=800&q=85',
    primaryBottle: '/images/products/sauvage-edt.webp',
    accentColor: '#38bdf8',
  },
]

export default function ShopByCategory() {
  const oudCat = CATEGORIES[0]
  const frenchCat = CATEGORIES[1]
  const otherCats = CATEGORIES.slice(2)

  return (
    <section id="categories" className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 py-14 lg:py-22 scroll-mt-20 select-none">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#C5A059]/15">
        <div className="space-y-1.5 sm:space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full gold-badge text-[9px] sm:text-[10px] uppercase font-bold tracking-[0.25em]">
            <Sparkles className="w-3 h-3 text-[#C5A059]" />
            <span>Curated Houses</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold text-[#FAF6ED] tracking-tight">
            Shop by Category
          </h2>
          <p className="text-xs sm:text-sm text-[#B8B2A7] max-w-xl font-normal leading-relaxed">
            Discover fragrances tailored for your signature vibe, climate, and occasions.
          </p>
        </div>

        <Link
          href="#catalog"
          className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-[#C5A059] hover:text-[#FAF6ED] transition-colors py-1 group shrink-0"
        >
          <span>View All 10 Masterpieces</span>
          <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C5A059] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </div>

      {/* ── MOBILE COMPACT SINGLE-VIEWPORT BENTO (Rich Imagery + Bottle Focus) ── */}
      <div className="grid md:hidden grid-cols-2 gap-2.5 mt-5">
        {/* Category 1: Top Hero Banner with Bottle & Atmospheric Background */}
        <Link
          href="#catalog"
          className="col-span-2 relative rounded-2xl p-4 border border-[#C5A059]/30 active:scale-[0.98] transition-all flex items-center justify-between overflow-hidden shadow-xl group h-[140px]"
        >
          {/* Atmospheric Background Photo */}
          <Image
            src={oudCat.bgImage}
            alt={oudCat.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-110"
            sizes="(max-width: 768px) 100vw, 500px"
          />
          {/* Dark Glass Vignette */}
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-black/50" />

          {/* Left Text */}
          <div className="space-y-1 z-10 min-w-0 pr-3">
            <div className="flex items-center gap-1">
              <Crown className="w-3 h-3 text-[#C5A059]" />
              <span className="text-[9px] font-black uppercase tracking-wider text-[#C5A059]">
                {oudCat.badge}
              </span>
            </div>
            <h3 className="font-display text-base font-bold text-[#FAF6ED] leading-tight truncate">
              {oudCat.title}
            </h3>
            <span className="text-[10px] text-[#D4CBBF] font-medium block">
              {oudCat.count} · Aged Agarwood
            </span>
          </div>

          {/* Right Floating Bottle Preview */}
          <div className="relative z-10 w-20 h-24 shrink-0 flex items-center justify-center">
            <Image
              src={oudCat.primaryBottle}
              alt="Oud Bottle"
              fill
              className="object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.9)]"
            />
          </div>
        </Link>

        {/* Categories 2, 3, 4, 5 in a clean 2x2 Grid with Real Bottle Images */}
        {CATEGORIES.slice(1).map((cat) => {
          const Icon = cat.icon
          return (
            <Link
              key={cat.id}
              href="#catalog"
              className="relative rounded-2xl p-3 border border-[#C5A059]/25 active:scale-[0.98] transition-all flex flex-col justify-between h-[135px] overflow-hidden shadow-lg group"
            >
              {/* Background Photo */}
              <Image
                src={cat.bgImage}
                alt={cat.title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-110"
                sizes="(max-width: 768px) 50vw, 250px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/40" />

              {/* Top Row: Icon badge & Bottle */}
              <div className="relative z-10 flex items-start justify-between">
                <div className="w-6 h-6 rounded-lg bg-black/70 backdrop-blur-md border border-[#C5A059]/30 flex items-center justify-center text-[#C5A059]">
                  <Icon className="w-3 h-3" />
                </div>

                {/* Floating mini bottle */}
                <div className="relative w-10 h-14 shrink-0 -mt-1 -mr-1">
                  <Image
                    src={cat.primaryBottle}
                    alt={cat.title}
                    fill
                    className="object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.9)]"
                  />
                </div>
              </div>

              {/* Bottom Label */}
              <div className="relative z-10 space-y-0.5">
                <h4 className="font-display text-[11px] font-bold text-[#FAF6ED] leading-tight line-clamp-1">
                  {cat.shortTitle}
                </h4>
                <span className="text-[9px] text-[#C5A059] font-bold block truncate">
                  {cat.count}
                </span>
              </div>
            </Link>
          )
        })}
      </div>

      {/* ── DESKTOP EXPANSIVE BENTO GRID (>= 768px with Atmospheric Imagery & Bottles) ── */}
      <div className="hidden md:grid grid-cols-2 lg:grid-cols-12 gap-5 sm:gap-6 mt-8">
        {/* HERO TILE 1: Middle Eastern Oud (7 cols) */}
        <Link
          href="#catalog"
          className="lg:col-span-7 group relative rounded-3xl p-6 sm:p-8 border border-[#C5A059]/30 hover:border-[#C5A059] hover:shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_35px_rgba(197,160,89,0.22)] transition-all duration-500 flex flex-col justify-between overflow-hidden cursor-pointer min-h-[340px]"
        >
          {/* Background Atmospheric Photography */}
          <Image
            src={oudCat.bgImage}
            alt={oudCat.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 1200px) 60vw, 700px"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/90 to-black/40 group-hover:via-black/80 transition-colors" />

          <div>
            <div className="flex items-center justify-between gap-3 relative z-10">
              <span className="gold-badge text-[10px] uppercase font-extrabold tracking-wider px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
                <Crown className="w-3 h-3 text-[#C5A059]" />
                <span>{oudCat.badge}</span>
              </span>
              <span className="text-[11px] font-bold text-[#FAF6ED] bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/[0.08]">
                {oudCat.count}
              </span>
            </div>

            <div className="mt-5 max-w-md relative z-10">
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#FAF6ED] group-hover:text-[#F5E8C7] transition-colors leading-tight">
                {oudCat.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#B8B2A7] mt-2 leading-relaxed font-normal">
                {oudCat.desc}
              </p>
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-white/[0.08] flex items-center justify-between gap-4 relative z-10">
            {/* Note Chips */}
            <div className="flex flex-wrap gap-1.5">
              {oudCat.notes.map((note, i) => (
                <span
                  key={i}
                  className="text-[10px] sm:text-[11px] px-2.5 py-0.5 rounded-md bg-white/[0.04] border border-[#C5A059]/20 text-[#E8E2D5] font-medium"
                >
                  {note}
                </span>
              ))}
            </div>

            {/* Showcase Bottles */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="relative w-14 h-20 group-hover:scale-105 transition-transform drop-shadow-[0_10px_20px_rgba(0,0,0,0.9)]">
                <Image
                  src={oudCat.primaryBottle}
                  alt="Laathani"
                  fill
                  className="object-contain"
                />
              </div>
              {oudCat.secondaryBottle && (
                <div className="relative w-14 h-20 group-hover:scale-105 transition-transform drop-shadow-[0_10px_20px_rgba(0,0,0,0.9)]">
                  <Image
                    src={oudCat.secondaryBottle}
                    alt="Nocturno"
                    fill
                    className="object-contain"
                  />
                </div>
              )}
            </div>
          </div>
        </Link>

        {/* HERO TILE 2: French Niche (5 cols) */}
        <Link
          href="#catalog"
          className="lg:col-span-5 group relative rounded-3xl p-6 sm:p-8 border border-[#C5A059]/30 hover:border-[#C5A059] hover:shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_35px_rgba(197,160,89,0.22)] transition-all duration-500 flex flex-col justify-between overflow-hidden cursor-pointer min-h-[340px]"
        >
          {/* Background Atmospheric Photography */}
          <Image
            src={frenchCat.bgImage}
            alt={frenchCat.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 1200px) 40vw, 500px"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/90 to-black/40 group-hover:via-black/80 transition-colors" />

          <div>
            <div className="flex items-center justify-between gap-3 relative z-10">
              <span className="gold-badge text-[10px] uppercase font-extrabold tracking-wider px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
                <Sparkles className="w-3 h-3 text-[#C5A059]" />
                <span>{frenchCat.badge}</span>
              </span>
              <span className="text-[11px] font-bold text-[#FAF6ED] bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/[0.08]">
                {frenchCat.count}
              </span>
            </div>

            <div className="mt-5 max-w-sm relative z-10">
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#FAF6ED] group-hover:text-[#F5E8C7] transition-colors leading-tight">
                {frenchCat.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#B8B2A7] mt-2 leading-relaxed font-normal">
                {frenchCat.desc}
              </p>
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-white/[0.08] flex items-center justify-between gap-4 relative z-10">
            <div className="flex flex-wrap gap-1.5">
              {frenchCat.notes.map((note, i) => (
                <span
                  key={i}
                  className="text-[10px] sm:text-[11px] px-2.5 py-0.5 rounded-md bg-white/[0.04] border border-[#C5A059]/20 text-[#E8E2D5] font-medium"
                >
                  {note}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="relative w-14 h-20 group-hover:scale-105 transition-transform drop-shadow-[0_10px_20px_rgba(0,0,0,0.9)]">
                <Image
                  src={frenchCat.primaryBottle}
                  alt="Layton"
                  fill
                  className="object-contain"
                />
              </div>
              {frenchCat.secondaryBottle && (
                <div className="relative w-14 h-20 group-hover:scale-105 transition-transform drop-shadow-[0_10px_20px_rgba(0,0,0,0.9)]">
                  <Image
                    src={frenchCat.secondaryBottle}
                    alt="Sauvage"
                    fill
                    className="object-contain"
                  />
                </div>
              )}
            </div>
          </div>
        </Link>

        {/* COMPACT TILES 3, 4, 5 (4 cols each with Image & Bottles) */}
        {otherCats.map((cat) => {
          const Icon = cat.icon
          return (
            <Link
              key={cat.id}
              href="#catalog"
              className="lg:col-span-4 group relative rounded-3xl p-6 border border-[#C5A059]/20 hover:border-[#C5A059]/70 hover:shadow-[0_20px_45px_rgba(0,0,0,0.8),0_0_25px_rgba(197,160,89,0.15)] transition-all duration-500 flex flex-col justify-between overflow-hidden cursor-pointer min-h-[260px]"
            >
              {/* Background Photo */}
              <Image
                src={cat.bgImage}
                alt={cat.title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 1200px) 33vw, 400px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/85 to-black/40 group-hover:via-black/75 transition-colors" />

              <div>
                <div className="flex items-center justify-between gap-2 z-10 relative">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider gold-badge px-3 py-1 rounded-full flex items-center gap-1.5">
                    <Icon className="w-3 h-3 text-[#C5A059]" />
                    <span>{cat.badge}</span>
                  </span>
                  <span className="text-[10px] font-bold text-[#A8A196]">{cat.count}</span>
                </div>

                <h3 className="font-display text-xl font-bold text-[#FAF6ED] group-hover:text-[#F5E8C7] transition-colors leading-snug mt-4 z-10 relative">
                  {cat.title}
                </h3>
                <p className="text-xs text-[#B8B2A7] mt-1.5 leading-relaxed font-normal z-10 relative line-clamp-2">
                  {cat.desc}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-white/[0.08] flex items-center justify-between z-10 relative">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#C5A059] flex items-center gap-1">
                  <span>Explore</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#C5A059] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </span>

                {/* Floating Bottle */}
                <div className="relative w-12 h-16 group-hover:scale-110 transition-transform drop-shadow-[0_8px_16px_rgba(0,0,0,0.9)]">
                  <Image
                    src={cat.primaryBottle}
                    alt={cat.title}
                    fill
                    className="object-contain"
                  />
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
