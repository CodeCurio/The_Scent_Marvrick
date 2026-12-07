'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import {
  OccasionCardItem,
  INITIAL_HOMEPAGE_SECTIONS,
  getStoredHomepageSections,
} from '@/lib/services/storeService'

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
    <section id="occasions" className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 scroll-mt-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5DFD3] dark:border-[#2D615C]">
        <div className="space-y-1.5 sm:space-y-2">
          <div className="inline-flex items-center px-3 py-1 rounded-full border border-[#C8AD77]/40 bg-[#C8AD77]/10 text-[9px] sm:text-[10px] uppercase font-bold tracking-[0.25em] text-[#C8AD77]">
            03 — SHOP BY OCCASION
          </div>
          <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight">
            Shop by Occasion
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl font-normal leading-relaxed">
            Find a fragrance for the moments that matter.
          </p>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-[#C8AD77] hover:text-[#9A7F48] dark:hover:text-[#F0E2C8] transition-colors py-1 group shrink-0"
        >
          <span>SHOP ALL</span>
          <ArrowUpRight className="w-4 h-4 text-[#C8AD77] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 mt-8 sm:mt-10">
        {occasions.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="group relative rounded-2xl sm:rounded-3xl bg-card border border-[#E5DFD3] dark:border-[#2D615C] hover:border-[#C8AD77] transition-all duration-300 overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-xl hover:-translate-y-1.5 cursor-pointer"
          >
            <div className="relative w-full aspect-[4/4] overflow-hidden rounded-t-2xl sm:rounded-t-3xl bg-[#EAE5D9] dark:bg-[#144644]">
              <Image
                src={item.image}
                alt={item.title}
                fill
                unoptimized={!item.image.startsWith('/') || item.image.startsWith('//')}
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
              />
            </div>

            <div className="p-5 sm:p-6 flex flex-col justify-between flex-1 space-y-4 bg-card">
              <div className="space-y-1.5">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground group-hover:text-[#C8AD77] transition-colors leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed font-normal">
                  {item.desc}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E5DFD3] dark:border-[#2D615C]/70 flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-widest text-[#C8AD77] group-hover:text-[#9A7F48] dark:group-hover:text-[#F0E2C8] flex items-center gap-1.5 transition-colors">
                  <span>EXPLORE</span>
                  <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
