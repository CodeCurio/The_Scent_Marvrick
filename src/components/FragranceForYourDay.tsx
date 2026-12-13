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
    <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 lg:py-16">
      <div className="text-center space-y-2 mb-8 sm:mb-12">
        <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.26em] font-semibold text-[#8C6D3F] dark:text-[#C8AD77]">
          {cfg.subheading}
        </p>
        <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-semibold text-foreground tracking-tight">
          {cfg.heading}
        </h2>
      </div>

      {/* 2 Big Split Lifestyle Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* LEFT PANEL: DAY & PROFESSIONAL */}
        <div className="relative rounded-xl overflow-hidden aspect-[16/11] sm:aspect-[16/10] bg-[#EAE1D3] dark:bg-[#1D150F] border border-[#E5DDD0] dark:border-[#36291E] shadow-md group">
          <Image
            src={cfg.dayImage}
            alt="Day and Work Fragrances"
            fill
            unoptimized={!cfg.dayImage.startsWith('/') || cfg.dayImage.startsWith('//')}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#140E0A]/85 via-[#140E0A]/30 to-transparent" />

          <div className="absolute inset-x-5 bottom-5 sm:bottom-6 flex flex-col sm:flex-row gap-3">
            {dayChips.map((chip) => (
              <Link
                key={chip.id}
                href={chip.href}
                className="flex-1 p-3.5 sm:p-4 rounded-lg bg-[#FAF7F2]/95 dark:bg-[#16100C]/95 backdrop-blur-md border border-[#C8AD77]/40 shadow-md hover:border-[#C8AD77] transition-all duration-300 group/chip"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-semibold text-[#1E1610] dark:text-[#F6F0E6]">
                      {chip.title}
                    </h3>
                    <p className="text-[10px] text-[#8C6D3F] dark:text-[#C8AD77] font-semibold uppercase tracking-[0.18em] mt-0.5">
                      {chip.subtitle}
                    </p>
                  </div>
                  <div className="w-7 h-7 rounded-full border border-[#1E150E]/20 dark:border-[#C8AD77]/45 bg-[#1E150E] dark:bg-[#C8AD77] text-[#FAF7F2] dark:text-[#16100C] flex items-center justify-center shrink-0 group-hover/chip:translate-x-0.5 transition-transform">
                    <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* RIGHT PANEL: EVENING & DATE NIGHT */}
        <div className="relative rounded-xl overflow-hidden aspect-[16/11] sm:aspect-[16/10] bg-[#EAE1D3] dark:bg-[#1D150F] border border-[#E5DDD0] dark:border-[#36291E] shadow-md group">
          <Image
            src={cfg.nightImage}
            alt="Date Night and Evening Celebrations Fragrances"
            fill
            unoptimized={!cfg.nightImage.startsWith('/') || cfg.nightImage.startsWith('//')}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#140E0A]/85 via-[#140E0A]/30 to-transparent" />

          <div className="absolute inset-x-5 bottom-5 sm:bottom-6 flex flex-col sm:flex-row gap-3">
            {nightChips.map((chip) => (
              <Link
                key={chip.id}
                href={chip.href}
                className="flex-1 p-3.5 sm:p-4 rounded-lg bg-[#FAF7F2]/95 dark:bg-[#16100C]/95 backdrop-blur-md border border-[#C8AD77]/40 shadow-md hover:border-[#C8AD77] transition-all duration-300 group/chip"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-semibold text-[#1E1610] dark:text-[#F6F0E6]">
                      {chip.title}
                    </h3>
                    <p className="text-[10px] text-[#8C6D3F] dark:text-[#C8AD77] font-semibold uppercase tracking-[0.18em] mt-0.5">
                      {chip.subtitle}
                    </p>
                  </div>
                  <div className="w-7 h-7 rounded-full border border-[#1E150E]/20 dark:border-[#C8AD77]/45 bg-[#1E150E] dark:bg-[#C8AD77] text-[#FAF7F2] dark:text-[#16100C] flex items-center justify-center shrink-0 group-hover/chip:translate-x-0.5 transition-transform">
                    <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" />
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
