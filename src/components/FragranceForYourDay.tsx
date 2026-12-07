'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import {
  KindOfDayConfig,
  INITIAL_HOMEPAGE_SECTIONS,
  getStoredHomepageSections,
} from '@/lib/services/storeService'

export default function FragranceForYourDay() {
  const [cfg, setCfg] = useState<KindOfDayConfig>(INITIAL_HOMEPAGE_SECTIONS.kindOfDay)

  useEffect(() => {
    const sync = () => {
      getStoredHomepageSections().then((res) => {
        if (res.kindOfDay) setCfg(res.kindOfDay)
      })
    }
    sync()
    window.addEventListener('tsm-cms-updated', sync)
    return () => window.removeEventListener('tsm-cms-updated', sync)
  }, [])

  const dayChips = cfg.chips.filter((c) => c.panel === 'day')
  const nightChips = cfg.chips.filter((c) => c.panel === 'night')

  return (
    <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="text-center space-y-2 mb-8 sm:mb-12">
        <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight">
          {cfg.heading}
        </h2>
        <p className="text-[11px] sm:text-xs uppercase tracking-[0.25em] font-extrabold text-[#C8AD77]">
          {cfg.subheading}
        </p>
      </div>

      {/* 2 Big Split Lifestyle Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* LEFT PANEL: DAY & PROFESSIONAL */}
        <div className="relative rounded-3xl overflow-hidden aspect-[16/11] sm:aspect-[16/10] bg-[#EAE5D9] dark:bg-[#123331] border border-[#E5DFD3] dark:border-[#C8AD77]/25 shadow-xl group">
          <Image
            src={cfg.dayImage}
            alt="Day and Work Fragrances"
            fill
            unoptimized={!cfg.dayImage.startsWith('/') || cfg.dayImage.startsWith('//')}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

          <div className="absolute inset-x-5 bottom-5 sm:bottom-7 flex flex-col sm:flex-row gap-3">
            {dayChips.map((chip) => (
              <Link
                key={chip.id}
                href={chip.href}
                className="flex-1 p-3.5 sm:p-4 rounded-2xl bg-white/95 dark:bg-[#0E3231]/95 backdrop-blur-md border border-[#C8AD77]/40 shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] group/chip"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {chip.title}
                    </h3>
                    <p className="text-[10px] sm:text-[11px] text-[#C8AD77] font-bold uppercase tracking-wider mt-0.5">
                      {chip.subtitle}
                    </p>
                  </div>
                  <div className="w-6 h-6 rounded-full bg-[#103D3C] dark:bg-[#C8AD77] text-white dark:text-[#103D3C] flex items-center justify-center shrink-0 group-hover/chip:translate-x-0.5 transition-transform">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* RIGHT PANEL: EVENING & DATE NIGHT */}
        <div className="relative rounded-3xl overflow-hidden aspect-[16/11] sm:aspect-[16/10] bg-[#EAE5D9] dark:bg-[#123331] border border-[#E5DFD3] dark:border-[#C8AD77]/25 shadow-xl group">
          <Image
            src={cfg.nightImage}
            alt="Date Night and Evening Celebrations Fragrances"
            fill
            unoptimized={!cfg.nightImage.startsWith('/') || cfg.nightImage.startsWith('//')}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

          <div className="absolute inset-x-5 bottom-5 sm:bottom-7 flex flex-col sm:flex-row gap-3">
            {nightChips.map((chip) => (
              <Link
                key={chip.id}
                href={chip.href}
                className="flex-1 p-3.5 sm:p-4 rounded-2xl bg-white/95 dark:bg-[#0E3231]/95 backdrop-blur-md border border-[#C8AD77]/40 shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] group/chip"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {chip.title}
                    </h3>
                    <p className="text-[10px] sm:text-[11px] text-[#C8AD77] font-bold uppercase tracking-wider mt-0.5">
                      {chip.subtitle}
                    </p>
                  </div>
                  <div className="w-6 h-6 rounded-full bg-[#103D3C] dark:bg-[#C8AD77] text-white dark:text-[#103D3C] flex items-center justify-center shrink-0 group-hover/chip:translate-x-0.5 transition-transform">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
