'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Sparkles } from 'lucide-react'

export default function FragranceForYourDay() {
  return (
    <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      {/* Title & Subtitle (Matching Screenshot 1 Bottom) */}
      <div className="text-center space-y-2 mb-8 sm:mb-12">
        <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight">
          A fragrance for your kind of day
        </h2>
        <p className="text-[11px] sm:text-xs uppercase tracking-[0.25em] font-extrabold text-[#C8AD77]">
          DIFFERENT DAYS. A MORE YOU.
        </p>
      </div>

      {/* 2 Big Split Lifestyle Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* ── LEFT PANEL: DAY & PROFESSIONAL (Man) ── */}
        <div className="relative rounded-3xl overflow-hidden aspect-[16/11] sm:aspect-[16/10] bg-[#EAE5D9] dark:bg-[#123331] border border-[#E5DFD3] dark:border-[#C8AD77]/25 shadow-xl group">
          <Image
            src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1200&q=85"
            alt="Day and Work Fragrances"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

          {/* Floating Interactive Chips (Screenshot 1) */}
          <div className="absolute inset-x-5 bottom-5 sm:bottom-7 flex flex-col sm:flex-row gap-3">
            {/* Everyday Chip */}
            <Link
              href="/shop?q=fresh"
              className="flex-1 p-3.5 sm:p-4 rounded-2xl bg-white/95 dark:bg-[#0E3231]/95 backdrop-blur-md border border-[#C8AD77]/40 shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] group/chip"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    Everyday
                  </h3>
                  <p className="text-[10px] sm:text-[11px] text-[#C8AD77] font-bold uppercase tracking-wider mt-0.5">
                    EFFORTLESSLY YOU →
                  </p>
                </div>
                <div className="w-6 h-6 rounded-full bg-[#103D3C] dark:bg-[#C8AD77] text-white dark:text-[#103D3C] flex items-center justify-center shrink-0 group-hover/chip:translate-x-0.5 transition-transform">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>

            {/* Work & Meetings Chip */}
            <Link
              href="/shop?category=designer"
              className="flex-1 p-3.5 sm:p-4 rounded-2xl bg-white/95 dark:bg-[#0E3231]/95 backdrop-blur-md border border-[#C8AD77]/40 shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] group/chip"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    Work &amp; Meetings
                  </h3>
                  <p className="text-[10px] sm:text-[11px] text-[#C8AD77] font-bold uppercase tracking-wider mt-0.5">
                    CONFIDENCE IN CLASS →
                  </p>
                </div>
                <div className="w-6 h-6 rounded-full bg-[#103D3C] dark:bg-[#C8AD77] text-white dark:text-[#103D3C] flex items-center justify-center shrink-0 group-hover/chip:translate-x-0.5 transition-transform">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* ── RIGHT PANEL: EVENING & DATE NIGHT (Woman) ── */}
        <div className="relative rounded-3xl overflow-hidden aspect-[16/11] sm:aspect-[16/10] bg-[#EAE5D9] dark:bg-[#123331] border border-[#E5DFD3] dark:border-[#C8AD77]/25 shadow-xl group">
          <Image
            src="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=85"
            alt="Date Night and Evening Celebrations Fragrances"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

          {/* Floating Interactive Chips (Screenshot 1) */}
          <div className="absolute inset-x-5 bottom-5 sm:bottom-7 flex flex-col sm:flex-row gap-3">
            {/* Date Night Chip */}
            <Link
              href="/shop?q=vanilla"
              className="flex-1 p-3.5 sm:p-4 rounded-2xl bg-white/95 dark:bg-[#0E3231]/95 backdrop-blur-md border border-[#C8AD77]/40 shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] group/chip"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    Date Night
                  </h3>
                  <p className="text-[10px] sm:text-[11px] text-[#C8AD77] font-bold uppercase tracking-wider mt-0.5">
                    A LITTLE MORE YOU →
                  </p>
                </div>
                <div className="w-6 h-6 rounded-full bg-[#103D3C] dark:bg-[#C8AD77] text-white dark:text-[#103D3C] flex items-center justify-center shrink-0 group-hover/chip:translate-x-0.5 transition-transform">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>

            {/* Evenings & Celebrations Chip */}
            <Link
              href="/shop?category=middle-eastern"
              className="flex-1 p-3.5 sm:p-4 rounded-2xl bg-white/95 dark:bg-[#0E3231]/95 backdrop-blur-md border border-[#C8AD77]/40 shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] group/chip"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    Evenings &amp; Celebrations
                  </h3>
                  <p className="text-[10px] sm:text-[11px] text-[#C8AD77] font-bold uppercase tracking-wider mt-0.5">
                    MADE FOR MEMORIES →
                  </p>
                </div>
                <div className="w-6 h-6 rounded-full bg-[#103D3C] dark:bg-[#C8AD77] text-white dark:text-[#103D3C] flex items-center justify-center shrink-0 group-hover/chip:translate-x-0.5 transition-transform">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
