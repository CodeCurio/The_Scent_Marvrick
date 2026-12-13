'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import {
  AvatarCategoryItem,
  INITIAL_HOMEPAGE_SECTIONS,
  getStoredHomepageSections,
} from '@/lib/services/storeService'

const COLLECTION_SUBTITLES: Record<string, string> = {
  men: 'Pour Homme',
  women: 'Pour Femme',
  unisex: 'Shared Signature',
  'new-arrival': '2026 Vault Drops',
  sale: 'Collector Offers',
}

// Per-card focal framing so both person & perfume bottle stay visible across screen sizes
function getCollectionImageConfig(id: string): {
  fitMode: 'cover' | 'contain-blur'
  objectPos: string
} {
  switch (id) {
    case 'men':
      // Vertical portrait: 38% Y shows both his profile face & the 540 bottle in hand
      return { fitMode: 'cover', objectPos: 'object-[50%_38%]' }
    case 'women':
      // Horizontal frame: 52% X keeps both the bottle in her hand (left) and her face (right) visible
      return { fitMode: 'cover', objectPos: 'object-[52%_50%]' }
    case 'unisex':
      return { fitMode: 'cover', objectPos: 'object-[50%_50%]' }
    case 'new-arrival':
    case 'sale':
      // Wide graphic signage: fit cleanly without clipping text edges on narrow viewports
      return { fitMode: 'contain-blur', objectPos: 'object-center' }
    default:
      return { fitMode: 'cover', objectPos: 'object-center' }
  }
}

export default function ShopByAvatarCategory() {
  const [categories, setCategories] = useState<AvatarCategoryItem[]>(
    INITIAL_HOMEPAGE_SECTIONS.avatarCategories
  )

  useEffect(() => {
    const sync = () => {
      getStoredHomepageSections().then((cfg) => {
        if (cfg.avatarCategories?.length) setCategories(cfg.avatarCategories)
      })
    }
    sync()
    window.addEventListener('tsm-cms-updated', sync)
    return () => window.removeEventListener('tsm-cms-updated', sync)
  }, [])

  return (
    <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-6 sm:py-8">
      {/* Sleek Editorial Section Header matching Hero & Logo Palette */}
      <div className="flex items-end justify-between gap-4 pb-3.5 mb-5 border-b border-[#D9D2C6] dark:border-[#36291E]">
        <div>
          <p className="text-[10px] sm:text-[11px] uppercase font-semibold tracking-[0.26em] text-[#8C6D3F] dark:text-[#C9A96B]">
            EXPLORE THE VAULT
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground tracking-tight mt-0.5">
            Shop by Collection
          </h2>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A7268] hover:text-[#111111] dark:text-[#B9AB99] dark:hover:text-[#DFCDA4] transition-colors shrink-0 pb-0.5 group"
        >
          <span>View Full Vault</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#8C6D3F] dark:text-[#C9A96B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </div>

      {/* Edge-to-Edge Balanced 5-Tile Sleek Strip — Clean Unobstructed Image + Bottom Footer */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {categories.map((cat, idx) => {
          const { fitMode, objectPos } = getCollectionImageConfig(cat.id)
          const subLabel = COLLECTION_SUBTITLES[cat.id] || 'Curated Selection'
          const isWideMobileBanner = categories.length === 5 && idx === 4

          return (
            <Link
              key={cat.id}
              href={cat.href}
              className={`group flex flex-col rounded-lg overflow-hidden border border-[#D9D2C6] dark:border-[#36291E] hover:border-[#C9A96B] bg-[#16100C] shadow-xs hover:shadow-md transition-all duration-300 ${
                isWideMobileBanner ? 'col-span-2 sm:col-span-1' : ''
              }`}
            >
              {/* Clean Unobstructed Photography Frame */}
              <div
                className={`relative w-full overflow-hidden bg-[#18120E] ${
                  isWideMobileBanner
                    ? 'aspect-[16/7] sm:aspect-[11/12]'
                    : 'aspect-[11/12]'
                }`}
              >
                {fitMode === 'contain-blur' ? (
                  <>
                    {/* Soft ambient blurred fill so signage fits edge-to-edge without black bars */}
                    <Image
                      src={cat.image}
                      alt=""
                      aria-hidden="true"
                      fill
                      unoptimized={!cat.image.startsWith('/') || cat.image.startsWith('//')}
                      sizes="(max-width: 640px) 100vw, 280px"
                      className="object-cover scale-115 blur-md opacity-50"
                    />
                    <Image
                      src={cat.image}
                      alt={cat.label}
                      fill
                      unoptimized={!cat.image.startsWith('/') || cat.image.startsWith('//')}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 280px"
                      className="object-contain transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </>
                ) : (
                  <Image
                    src={cat.image}
                    alt={cat.label}
                    fill
                    unoptimized={!cat.image.startsWith('/') || cat.image.startsWith('//')}
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px"
                    className={`object-cover ${objectPos} transition-transform duration-700 ease-out group-hover:scale-105`}
                  />
                )}

                {/* Subtle edge polish tint matching warm espresso tone */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#140E0A]/45 via-transparent to-transparent pointer-events-none" />

                {/* Optional Gold Corner Tag */}
                {cat.badge && (
                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-sm text-[9px] font-semibold uppercase tracking-[0.16em] bg-[#140E0A]/90 backdrop-blur-sm text-[#E7D4AE] border border-[#C9A96B]/60 z-10">
                    {cat.badge}
                  </span>
                )}
              </div>

              {/* Dedicated Sleek Editorial Footer Strip — Never Covers Hands or Bottles */}
              <div className="px-3.5 py-2.5 bg-[#16100C] border-t border-white/10 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="block text-[9px] uppercase tracking-[0.2em] font-semibold text-[#C9A96B]">
                    {subLabel}
                  </span>
                  <h3 className="font-display text-sm sm:text-base font-semibold text-[#FAF9F6] tracking-tight truncate group-hover:text-[#DFCDA4] transition-colors">
                    {cat.label}
                  </h3>
                </div>

                <span className="w-6 h-6 rounded-full border border-white/25 group-hover:border-[#C9A96B] bg-white/[0.04] group-hover:bg-[#C9A96B] text-[#FAF9F6] group-hover:text-[#111111] flex items-center justify-center shrink-0 transition-all duration-300">
                  <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
