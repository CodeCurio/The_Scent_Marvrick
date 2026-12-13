'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import {
  LifeStageItem,
  INITIAL_HOMEPAGE_SECTIONS,
  getStoredHomepageSections,
} from '@/lib/services/storeService'

export default function ShopByLifeStage() {
  const [stages, setStages] = useState<LifeStageItem[]>(INITIAL_HOMEPAGE_SECTIONS.lifeStages)

  useEffect(() => {
    const sync = () => {
      getStoredHomepageSections().then((res) => {
        if (res.lifeStages?.length) setStages(res.lifeStages)
      })
    }
    sync()
    window.addEventListener('tsm-cms-updated', sync)
    return () => window.removeEventListener('tsm-cms-updated', sync)
  }, [])

  return (
    <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 lg:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5DDD0] dark:border-[#36291E]">
        <div className="space-y-1.5">
          <p className="text-[10px] sm:text-[11px] uppercase font-semibold tracking-[0.26em] text-[#8C6D3F] dark:text-[#C8AD77]">
            FIND YOUR MATCH
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-semibold text-foreground tracking-tight">
            Shop by Life Stage
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl font-normal leading-relaxed">
            Easy-to-love fragrances picked for your daily routine and special moments.
          </p>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#1E150E]/25 dark:border-[#C8AD77]/45 hover:border-[#1E150E] dark:hover:border-[#DFCDA4] text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground transition-colors group shrink-0"
        >
          <span>EXPLORE ALL</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#8C6D3F] dark:text-[#C8AD77] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </div>

      {/* 4 Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 mt-8">
        {stages.map((stage) => (
          <Link
            key={stage.id}
            href={stage.href}
            className="group relative rounded-xl overflow-hidden bg-card border border-[#E5DDD0] dark:border-[#36291E] hover:border-[#C8AD77] shadow-xs hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#EAE1D3] dark:bg-[#1D150F]">
              <Image
                src={stage.image}
                alt={stage.title}
                fill
                unoptimized={!stage.image.startsWith('/') || stage.image.startsWith('//')}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#140E0A]/80 via-[#140E0A]/20 to-transparent" />

              <div className="absolute top-3.5 left-3.5">
                <span className="px-2.5 py-1 rounded-sm text-[9px] font-semibold uppercase tracking-[0.18em] bg-[#16100C]/75 backdrop-blur-md text-[#F0E2C8] border border-[#C8AD77]/40">
                  {stage.vibe}
                </span>
              </div>

              <div className="absolute bottom-4 left-4 right-4 text-white">
                <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#FAF7F2] drop-shadow-md">
                  {stage.title}
                </h3>
                <p className="text-xs text-white/80 line-clamp-1 mt-0.5 font-normal">
                  {stage.tagline}
                </p>
              </div>
            </div>

            <div className="p-4 bg-card flex items-center justify-between text-xs border-t border-[#E5DDD0] dark:border-[#36291E]">
              <span className="font-semibold text-foreground uppercase tracking-[0.18em] text-[10px] group-hover:text-[#8C6D3F] dark:group-hover:text-[#DFCDA4] transition-colors">
                Shop Now
              </span>
              <div className="w-7 h-7 rounded-full border border-[#E5DDD0] dark:border-[#36291E] flex items-center justify-center text-[#8C6D3F] dark:text-[#C8AD77] group-hover:bg-[#1E150E] dark:group-hover:bg-[#C8AD77] group-hover:text-[#FAF7F2] dark:group-hover:text-[#16100C] group-hover:border-transparent transition-all">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
