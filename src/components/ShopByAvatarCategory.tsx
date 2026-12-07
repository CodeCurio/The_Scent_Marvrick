'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  AvatarCategoryItem,
  INITIAL_HOMEPAGE_SECTIONS,
  getStoredHomepageSections,
} from '@/lib/services/storeService'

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
    <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="text-center space-y-2 mb-8">
        <p className="text-[10px] uppercase font-bold tracking-[0.25em] text-[#C8AD77]">
          EXPLORE THE VAULT
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
          Shop by category
        </h2>
      </div>

      {/* Circular Avatars Row */}
      <div className="flex items-center justify-center gap-6 sm:gap-10 lg:gap-14 overflow-x-auto no-scrollbar py-2 px-4">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={cat.href}
            className="flex flex-col items-center gap-2.5 group shrink-0 transition-transform duration-300 hover:-translate-y-1"
          >
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full p-1 border-2 border-[#C8AD77]/40 group-hover:border-[#C8AD77] group-hover:shadow-[0_0_20px_rgba(200,173,119,0.35)] transition-all bg-card">
              <div className="relative w-full h-full rounded-full overflow-hidden bg-secondary">
                <Image
                  src={cat.image}
                  alt={cat.label}
                  fill
                  unoptimized={!cat.image.startsWith('/') || cat.image.startsWith('//')}
                  sizes="120px"
                  className="object-cover object-center group-hover:scale-110 transition-transform duration-500"
                />
              </div>

              {cat.badge && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider bg-[#103D3C] text-[#C8AD77] border border-[#C8AD77] shadow-sm whitespace-nowrap">
                  {cat.badge}
                </span>
              )}
            </div>

            <span className="font-display text-xs sm:text-sm font-bold text-foreground group-hover:text-[#C8AD77] transition-colors">
              {cat.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
