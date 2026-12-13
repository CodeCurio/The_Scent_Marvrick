'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Sun, Briefcase, Sparkles, Wine } from 'lucide-react'
import {
  OccasionCardItem,
  INITIAL_HOMEPAGE_SECTIONS,
  getStoredHomepageSections,
} from '@/lib/services/storeService'

const OCCASION_META: Record<string, { tag: string; icon: React.ComponentType<{ className?: string }> }> = {
  everyday: { tag: 'All-Day Fresh', icon: Sun },
  'work-meetings': { tag: 'Office Ready', icon: Briefcase },
  'date-night': { tag: 'Romantic Evening', icon: Sparkles },
  'evenings-celebrations': { tag: 'Festive & Party', icon: Wine },
}

export default function ShopByOccasion() {
  const [occasions, setOccasions] = useState<OccasionCardItem[]>(
    INITIAL_HOMEPAGE_SECTIONS.occasions
  )

  useEffect(() => {
    const sync = () => {
      getStoredHomepageSections().then((res) => {
        if (res.occasions?.length) setOccasions(res.occasions)
      })
    }
    sync()
    window.addEventListener('tsm-cms-updated', sync)
    return () => window.removeEventListener('tsm-cms-updated', sync)
  }, [])

  return (
    <section id="occasions" className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 lg:py-16 scroll-mt-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5DDD0] dark:border-[#36291E]">
        <div className="space-y-1.5">
          <p className="text-[10px] sm:text-[11px] uppercase font-semibold tracking-[0.26em] text-[#8C6D3F] dark:text-[#C8AD77]">
            PICK BY MOMENT
          </p>
          <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-semibold text-foreground tracking-tight">
            Shop by Occasion
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl font-normal leading-relaxed">
            Find the right perfume for every part of your day.
          </p>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#1E150E]/25 dark:border-[#C8AD77]/45 hover:border-[#1E150E] dark:hover:border-[#DFCDA4] text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground transition-colors group shrink-0 self-start sm:self-auto"
        >
          <span>SHOP ALL</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#8C6D3F] dark:text-[#C8AD77] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </div>

      {/* 2x2 Editorial Horizontal Split Cards (Distinct from 4-col portrait grids) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 mt-8 sm:mt-10">
        {occasions.map((item, idx) => {
          const meta = OCCASION_META[item.id] || { tag: 'Curated Pick', icon: Sparkles }
          const Icon = meta.icon
          const indexLabel = String(idx + 1).padStart(2, '0')

          return (
            <Link
              key={item.id}
              href={item.href}
              className="group relative rounded-2xl bg-card border border-[#E5DDD0] dark:border-[#36291E] hover:border-[#C8AD77] transition-all duration-300 overflow-hidden flex flex-col sm:flex-row shadow-xs hover:shadow-lg cursor-pointer min-h-[210px] sm:min-h-[230px]"
            >
              {/* Left / Top Editorial Image */}
              <div className="relative w-full sm:w-52 lg:w-60 h-52 sm:h-auto shrink-0 overflow-hidden bg-[#EAE1D3] dark:bg-[#1D150F]">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  unoptimized={!item.image.startsWith('/') || item.image.startsWith('//')}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, 240px"
                />
                <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-[#140E0A]/45 via-transparent to-transparent" />

                {/* Subtle Index Pill */}
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#16100C]/80 text-[#F0E2C8] border border-[#C8AD77]/40 text-[10px] font-bold tracking-[0.16em]">
                  {indexLabel}
                </span>
              </div>

              {/* Right Content Pane */}
              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4 bg-card">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-[0.18em] text-[#8C6D3F] dark:text-[#C8AD77]">
                    <Icon className="w-3.5 h-3.5" />
                    <span>{meta.tag}</span>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-foreground group-hover:text-[#8C6D3F] dark:group-hover:text-[#DFCDA4] transition-colors leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed font-normal">
                    {item.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E5DDD0] dark:border-[#36291E] flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground group-hover:text-[#8C6D3F] dark:group-hover:text-[#C8AD77] transition-colors">
                    Explore Scents
                  </span>
                  <span className="w-8 h-8 rounded-full border border-[#E5DDD0] dark:border-[#36291E] flex items-center justify-center text-[#8C6D3F] dark:text-[#C8AD77] group-hover:bg-[#1E150E] dark:group-hover:bg-[#C8AD77] group-hover:text-[#FAF7F2] dark:group-hover:text-[#16100C] group-hover:border-transparent transition-colors">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
