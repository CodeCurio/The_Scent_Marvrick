'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Sparkles,
  Crown,
  Flame,
  Zap,
  Sun,
  ArrowUpRight,
  type LucideIcon,
} from 'lucide-react'
import { PRODUCTS } from '@/data/fragrances'
import { getStoredCategories, FragranceCategory } from '@/lib/services/storeService'

interface CategoryItem {
  id: string
  categoryKey: string
  href: string
  title: string
  shortTitle: string
  badge: string
  icon: LucideIcon
  desc: string
  notes: string[]
  bgImage: string
  primaryBottle?: string
  secondaryBottle?: string
  accentColor: string
  count?: string
}

const BASE_CATEGORIES: CategoryItem[] = [
  {
    id: 'middle-eastern-oud',
    categoryKey: 'middle-eastern',
    href: '/shop?category=middle-eastern',
    title: 'Middle Eastern Oud',
    shortTitle: 'Middle Eastern Oud',
    badge: 'Arabian Royalty',
    icon: Crown,
    desc: 'Rare aged Cambodian agarwood, Persian saffron, and taif rose formulated for unyielding evening sillage.',
    notes: ['Aged Oud', 'Persian Saffron', 'Royal Amber', 'Taif Rose'],
    bgImage: '/images/middle-east-cat-img.jpg',
    primaryBottle: '/images/products/laathani.webp',
    secondaryBottle: '/images/products/nocturno.webp',
    accentColor: '#C8AD77',
  },
  {
    id: 'french-niche',
    categoryKey: 'french-niche',
    href: '/shop?category=french-niche',
    title: 'French Niche',
    shortTitle: 'French Niche',
    badge: 'Haute Parfumerie',
    icon: Sparkles,
    desc: 'Royal essences, noble blue lavender, bourbon vanilla, and sparkling citrus from master Parisian houses.',
    notes: ['Bourbon Vanilla', 'Calabrian Bergamot', 'Guaiac Wood'],
    bgImage: '/images/frence-niche-cat-img.jpg',
    primaryBottle: '/images/products/layton.webp',
    secondaryBottle: '/images/products/sauvage-elixir.webp',
    accentColor: '#C8AD77',
  },
  {
    id: 'beast-mode-extraits',
    categoryKey: 'extraits',
    href: '/shop?category=extraits',
    title: 'Beast-Mode Extraits',
    shortTitle: 'Beast Extraits',
    badge: '30%+ Oil',
    icon: Zap,
    desc: 'High-concentration pure parfum elixirs engineered for non-stop projection in heat and cold.',
    notes: ['Pure Elixir', '24H Projection', 'Beast Mode'],
    bgImage: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=800&q=85',
    primaryBottle: '/images/products/supremacy.webp',
    accentColor: '#C8AD77',
  },
  {
    id: 'designer-haute',
    categoryKey: 'designer',
    href: '/shop?category=designer',
    title: 'Designer Haute Parfumerie',
    shortTitle: 'Designer Haute',
    badge: 'Paris & Milan',
    icon: Flame,
    desc: 'Iconic crowd-pleasing masterpieces from Christian Dior, Giorgio Armani, and Paco Rabanne with legendary projection.',
    notes: ['Ambroxan', 'Glazed Chestnut', 'Lavender'],
    bgImage: 'https://images.unsplash.com/photo-1506368249639-73a05d6f6488?auto=format&fit=crop&w=800&q=85',
    primaryBottle: '/images/products/stronger-with-you.webp',
    secondaryBottle: '/images/products/sauvage-edt.webp',
    accentColor: '#C8AD77',
  },
  {
    id: 'date-night-gourmand',
    categoryKey: 'gourmand',
    href: '/shop?q=vanilla',
    title: 'Date Night Gourmand',
    shortTitle: 'Date Night',
    badge: 'Addictive',
    icon: Flame,
    desc: 'Warm cinnamon, glazed chestnut toffee, and sensual bourbon vanilla that leave an intoxicating trail.',
    notes: ['Ceylon Cinnamon', 'Toffee', 'Bourbon Vanilla'],
    bgImage: 'https://images.unsplash.com/photo-1506368249639-73a05d6f6488?auto=format&fit=crop&w=800&q=85',
    primaryBottle: '/images/products/9pm.webp',
    accentColor: '#ea580c',
  },
  {
    id: 'fresh-citrus-aquatic',
    categoryKey: 'fresh',
    href: '/shop?q=bergamot',
    title: 'Fresh Citrus & Aquatic',
    shortTitle: 'High-Heat Fresh',
    badge: 'High Heat',
    icon: Sun,
    desc: 'Sparkling Calabrian bergamot, ocean breeze, and mineral ambergris tailored for tropical heat.',
    notes: ['Bergamot', 'Marine Accord', 'Ambergris'],
    bgImage: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=800&q=85',
    primaryBottle: '/images/products/sauvage-edt.webp',
    accentColor: '#38bdf8',
  },
]

export default function ShopByCategory() {
  const [storedCats, setStoredCats] = useState<FragranceCategory[]>([])

  // Sync with Admin Panel stored categories if configured
  useEffect(() => {
    let isMounted = true

    getStoredCategories()
      .then((cats) => {
        if (isMounted && cats && cats.length > 0) {
          setStoredCats(cats)
        }
      })
      .catch((err) => {
        console.error('Failed to load stored categories:', err)
      })

    const handleUpdate = () => {
      getStoredCategories().then((cats) => {
        if (isMounted && cats && cats.length > 0) {
          setStoredCats(cats)
        }
      })
    }

    window.addEventListener('tsm-categories-updated', handleUpdate)
    return () => {
      isMounted = false
      window.removeEventListener('tsm-categories-updated', handleUpdate)
    }
  }, [])

  // Memoized dynamic count calculations from live PRODUCTS catalog data
  const counts = useMemo(() => {
    const meCount = PRODUCTS.filter((p) => p.category === 'middle-eastern').length
    const fnCount = PRODUCTS.filter((p) => p.category === 'french-niche').length
    const beastCount = PRODUCTS.filter(
      (p) =>
        (p.size && (p.size.toLowerCase().includes('extrait') || p.size.toLowerCase().includes('elixir'))) ||
        (p.longevity && p.longevity.toLowerCase().includes('14'))
    ).length
    const gourmandCount = PRODUCTS.filter((p) =>
      p.notes?.some((n) =>
        ['vanilla', 'cinnamon', 'cardamom', 'amber', 'tonka', 'caramel'].some((k) =>
          n.toLowerCase().includes(k)
        )
      )
    ).length
    const freshCount = PRODUCTS.filter(
      (p) =>
        p.season === 'summer' ||
        p.notes?.some((n) =>
          ['bergamot', 'citrus', 'lavender', 'marine', 'aquatic', 'mint'].some((k) =>
            n.toLowerCase().includes(k)
          )
        )
    ).length

    return {
      'middle-eastern-oud': `${meCount} Bottles`,
      'french-niche': `${fnCount} Bottles`,
      'beast-mode-extraits': `${beastCount} Masterpieces`,
      'date-night-gourmand': `${gourmandCount} Fragrances`,
      'fresh-citrus-aquatic': `${freshCount} Blends`,
    }
  }, [])

  // Memoized categories merging with Admin Panel updates
  const categories = useMemo(() => {
    return BASE_CATEGORIES.map((base) => {
      const adminMatch = storedCats.find((sc) => sc.id === base.id)
      const count = counts[base.id as keyof typeof counts] || `${PRODUCTS.length} Bottles`

      return {
        ...base,
        title: adminMatch?.title || base.title,
        badge: adminMatch?.badge || base.badge,
        desc: adminMatch?.desc || base.desc,
        notes: adminMatch?.notes && adminMatch.notes.length > 0 ? adminMatch.notes : base.notes,
        bgImage: adminMatch?.bgImage || base.bgImage,
        count,
      }
    })
  }, [storedCats, counts])

  const oudCat = categories[0]
  const frenchCat = categories[1]
  const otherCats = useMemo(() => categories.slice(2), [categories])

  if (!oudCat || !frenchCat) return null

  return (
    <section id="categories" className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 py-14 lg:py-22 scroll-mt-20">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#C8AD77]/15">
        <div className="space-y-1.5 sm:space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full gold-badge text-[9px] sm:text-[10px] uppercase font-bold tracking-[0.25em]">
            <Sparkles className="w-3 h-3 text-[#C8AD77]" />
            <span>Curated Houses</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight">
            Shop by Category
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl font-normal leading-relaxed">
            Discover fragrances tailored for your signature vibe, climate, and occasions.
          </p>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-[#C8AD77] hover:text-foreground transition-colors py-1 group shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8AD77] rounded-lg"
          aria-label={`View all ${PRODUCTS.length} fragrance masterpieces in the vault`}
        >
          <span>View All {PRODUCTS.length} Masterpieces</span>
          <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C8AD77] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </div>

      {/* ── MOBILE COMPACT SINGLE-VIEWPORT BENTO (Rich Imagery + Bottle Focus) ── */}
      <div className="grid md:hidden grid-cols-2 gap-2.5 mt-5">
        {/* Category 1: Top Hero Banner with Bottle & Atmospheric Background */}
        <Link
          href={oudCat.href}
          className="col-span-2 relative rounded-2xl p-4 border border-[#C8AD77]/30 active:scale-[0.98] transition-all flex items-center justify-between overflow-hidden shadow-xl group h-[140px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8AD77]"
          aria-label={`Explore ${oudCat.title} collection`}
        >
          {/* Atmospheric Background Photo */}
          <Image
            src={oudCat.bgImage}
            alt={oudCat.title}
            fill
            unoptimized={!oudCat.bgImage.startsWith('/') || oudCat.bgImage.startsWith('//')}
            className="object-cover transition-transform duration-700 group-hover:scale-110"
            sizes="(max-width: 768px) 100vw, 500px"
            priority={false}
          />
          {/* Dark Glass Vignette */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0E3231] via-[#0E3231]/80 to-[#0E3231]/50" />

          {/* Left Text */}
          <div className="space-y-1 z-10 min-w-0 pr-3">
            <div className="flex items-center gap-1">
              <Crown className="w-3 h-3 text-[#C8AD77]" />
              <span className="text-[9px] font-black uppercase tracking-wider text-[#C8AD77]">
                {oudCat.badge}
              </span>
            </div>
            <h3 className="font-display text-base font-bold text-white leading-tight truncate">
              {oudCat.title}
            </h3>
            <span className="text-[10px] text-[#D4CBBF] font-medium block">
              {oudCat.count} · Aged Agarwood
            </span>
          </div>

          {/* Right Floating Bottle Preview */}
          {oudCat.primaryBottle && (
            <div className="relative z-10 w-20 h-24 shrink-0 flex items-center justify-center">
              <Image
                src={oudCat.primaryBottle}
                alt={`${oudCat.title} flacon`}
                fill
                className="object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.9)]"
                sizes="(max-width: 768px) 80px, 96px"
              />
            </div>
          )}
        </Link>

        {/* Categories 2, 3, 4, 5 in a clean 2x2 Grid with Real Bottle Images */}
        {categories.slice(1).map((cat) => {
          const Icon = cat.icon
          return (
            <Link
              key={cat.id}
              href={cat.href}
              className="relative rounded-2xl p-3 border border-[#C8AD77]/25 active:scale-[0.98] transition-all flex flex-col justify-between h-[135px] overflow-hidden shadow-lg group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8AD77]"
              aria-label={`Explore ${cat.title} collection`}
            >
              {/* Background Photo */}
              <Image
                src={cat.bgImage}
                alt={cat.title}
                fill
                unoptimized={!cat.bgImage.startsWith('/') || cat.bgImage.startsWith('//')}
                className="object-cover transition-transform duration-700 group-hover:scale-110"
                sizes="(max-width: 768px) 50vw, 250px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E3231] via-[#0E3231]/75 to-[#0E3231]/40" />

              {/* Top Row: Icon badge & Bottle */}
              <div className="relative z-10 flex items-start justify-between">
                <div className="w-6 h-6 rounded-lg bg-[#185553]/75 backdrop-blur-md border border-[#C8AD77]/30 flex items-center justify-center text-[#C8AD77]">
                  <Icon className="w-3 h-3" />
                </div>

                {/* Floating mini bottle */}
                {cat.primaryBottle && (
                  <div className="relative w-10 h-14 shrink-0 -mt-1 -mr-1">
                    <Image
                      src={cat.primaryBottle}
                      alt={`${cat.title} thumbnail`}
                      fill
                      className="object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.9)]"
                      sizes="(max-width: 768px) 40px, 48px"
                    />
                  </div>
                )}
              </div>

              {/* Bottom Label */}
              <div className="relative z-10 space-y-0.5">
                <h4 className="font-display text-[11px] font-bold text-white leading-tight line-clamp-1">
                  {cat.shortTitle}
                </h4>
                <span className="text-[9px] text-[#C8AD77] font-bold block truncate">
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
          href={oudCat.href}
          className="lg:col-span-7 group relative rounded-3xl p-6 sm:p-8 border border-[#C8AD77]/30 hover:border-[#C8AD77] hover:shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_35px_rgba(200, 173, 119,0.22)] transition-all duration-500 flex flex-col justify-between overflow-hidden cursor-pointer min-h-[340px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8AD77]"
          aria-label={`Explore ${oudCat.title} collection`}
        >
          {/* Background Atmospheric Photography */}
          <Image
            src={oudCat.bgImage}
            alt={oudCat.title}
            fill
            unoptimized={!oudCat.bgImage.startsWith('/') || oudCat.bgImage.startsWith('//')}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 1200px) 60vw, 700px"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0E3231] via-[#0E3231]/85 to-[#0E3231]/40 group-hover:via-[#0E3231]/75 transition-colors" />

          <div>
            <div className="flex items-center justify-between gap-3 relative z-10">
              <span className="text-[10px] uppercase font-extrabold tracking-wider px-3 py-1 rounded-full bg-[#103D3C]/85 border border-[#C8AD77]/50 text-[#F0E2C8] flex items-center gap-1.5 shadow-sm">
                <Crown className="w-3 h-3 text-[#C8AD77]" />
                <span>{oudCat.badge}</span>
              </span>
              <span className="text-[11px] font-bold text-white bg-[#185553]/65 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                {oudCat.count}
              </span>
            </div>

            <div className="mt-5 max-w-md relative z-10">
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white group-hover:text-[#DFCDA4] transition-colors leading-tight">
                {oudCat.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#D4CBBF] mt-2 leading-relaxed font-normal">
                {oudCat.desc}
              </p>
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-white/10 flex items-center justify-between gap-4 relative z-10">
            {/* Note Chips */}
            <div className="flex flex-wrap gap-1.5">
              {oudCat.notes.map((note, i) => (
                <span
                  key={i}
                  className="text-[10px] sm:text-[11px] px-2.5 py-0.5 rounded-md bg-white/10 border border-[#C8AD77]/30 text-[#F7F2E7] font-medium backdrop-blur-sm"
                >
                  {note}
                </span>
              ))}
            </div>

            {/* Showcase Bottles */}
            <div className="flex items-center gap-3 shrink-0">
              {oudCat.primaryBottle && (
                <div className="relative w-14 h-20 group-hover:scale-105 transition-transform drop-shadow-[0_10px_20px_rgba(0,0,0,0.9)]">
                  <Image
                    src={oudCat.primaryBottle}
                    alt={`${oudCat.title} primary`}
                    fill
                    className="object-contain"
                    sizes="56px"
                  />
                </div>
              )}
              {oudCat.secondaryBottle && (
                <div className="relative w-14 h-20 group-hover:scale-105 transition-transform drop-shadow-[0_10px_20px_rgba(0,0,0,0.9)]">
                  <Image
                    src={oudCat.secondaryBottle}
                    alt={`${oudCat.title} secondary`}
                    fill
                    className="object-contain"
                    sizes="56px"
                  />
                </div>
              )}
            </div>
          </div>
        </Link>

        {/* HERO TILE 2: French Niche (5 cols) */}
        <Link
          href={frenchCat.href}
          className="lg:col-span-5 group relative rounded-3xl p-6 sm:p-8 border border-[#C8AD77]/30 hover:border-[#C8AD77] hover:shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_35px_rgba(200, 173, 119,0.22)] transition-all duration-500 flex flex-col justify-between overflow-hidden cursor-pointer min-h-[340px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8AD77]"
          aria-label={`Explore ${frenchCat.title} collection`}
        >
          {/* Background Atmospheric Photography */}
          <Image
            src={frenchCat.bgImage}
            alt={frenchCat.title}
            fill
            unoptimized={!frenchCat.bgImage.startsWith('/') || frenchCat.bgImage.startsWith('//')}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 1200px) 40vw, 500px"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0E3231] via-[#0E3231]/85 to-[#0E3231]/40 group-hover:via-[#0E3231]/75 transition-colors" />

          <div>
            <div className="flex items-center justify-between gap-3 relative z-10">
              <span className="text-[10px] uppercase font-extrabold tracking-wider px-3 py-1 rounded-full bg-[#103D3C]/85 border border-[#C8AD77]/50 text-[#F0E2C8] flex items-center gap-1.5 shadow-sm">
                <Sparkles className="w-3 h-3 text-[#C8AD77]" />
                <span>{frenchCat.badge}</span>
              </span>
              <span className="text-[11px] font-bold text-white bg-[#185553]/65 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                {frenchCat.count}
              </span>
            </div>

            <div className="mt-5 max-w-sm relative z-10">
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white group-hover:text-[#DFCDA4] transition-colors leading-tight">
                {frenchCat.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#D4CBBF] mt-2 leading-relaxed font-normal">
                {frenchCat.desc}
              </p>
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-white/10 flex items-center justify-between gap-4 relative z-10">
            <div className="flex flex-wrap gap-1.5">
              {frenchCat.notes.map((note, i) => (
                <span
                  key={i}
                  className="text-[10px] sm:text-[11px] px-2.5 py-0.5 rounded-md bg-white/10 border border-[#C8AD77]/30 text-[#F7F2E7] font-medium backdrop-blur-sm"
                >
                  {note}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {frenchCat.primaryBottle && (
                <div className="relative w-14 h-20 group-hover:scale-105 transition-transform drop-shadow-[0_10px_20px_rgba(0,0,0,0.9)]">
                  <Image
                    src={frenchCat.primaryBottle}
                    alt={`${frenchCat.title} primary`}
                    fill
                    className="object-contain"
                    sizes="56px"
                  />
                </div>
              )}
              {frenchCat.secondaryBottle && (
                <div className="relative w-14 h-20 group-hover:scale-105 transition-transform drop-shadow-[0_10px_20px_rgba(0,0,0,0.9)]">
                  <Image
                    src={frenchCat.secondaryBottle}
                    alt={`${frenchCat.title} secondary`}
                    fill
                    className="object-contain"
                    sizes="56px"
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
              href={cat.href}
              className="lg:col-span-4 group relative rounded-3xl p-6 border border-[#C8AD77]/20 hover:border-[#C8AD77]/70 hover:shadow-[0_20px_45px_rgba(0,0,0,0.8),0_0_25px_rgba(200, 173, 119,0.15)] transition-all duration-500 flex flex-col justify-between overflow-hidden cursor-pointer min-h-[260px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8AD77]"
              aria-label={`Explore ${cat.title} collection`}
            >
              {/* Background Photo */}
              <Image
                src={cat.bgImage}
                alt={cat.title}
                fill
                unoptimized={!cat.bgImage.startsWith('/') || cat.bgImage.startsWith('//')}
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 1200px) 33vw, 400px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E3231] via-[#0E3231]/80 to-[#0E3231]/40 group-hover:via-[#0E3231]/80/75 transition-colors" />

              <div>
                <div className="flex items-center justify-between gap-2 z-10 relative">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider bg-[#103D3C]/85 border border-[#C8AD77]/50 text-[#F0E2C8] px-3 py-1 rounded-full flex items-center gap-1.5">
                    <Icon className="w-3 h-3 text-[#C8AD77]" />
                    <span>{cat.badge}</span>
                  </span>
                  <span className="text-[10px] font-bold text-[#D4CBBF]">{cat.count}</span>
                </div>

                <h3 className="font-display text-xl font-bold text-white group-hover:text-[#DFCDA4] transition-colors leading-snug mt-4 z-10 relative">
                  {cat.title}
                </h3>
                <p className="text-xs text-[#D4CBBF] mt-1.5 leading-relaxed font-normal z-10 relative line-clamp-2">
                  {cat.desc}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between z-10 relative">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#C8AD77] flex items-center gap-1">
                  <span>Explore</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#C8AD77] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </span>

                {/* Floating Bottle */}
                {cat.primaryBottle && (
                  <div className="relative w-12 h-16 group-hover:scale-110 transition-transform drop-shadow-[0_8px_16px_rgba(0,0,0,0.9)]">
                    <Image
                      src={cat.primaryBottle}
                      alt={`${cat.title} bottle`}
                      fill
                      className="object-contain"
                      sizes="48px"
                    />
                  </div>
                )}
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
