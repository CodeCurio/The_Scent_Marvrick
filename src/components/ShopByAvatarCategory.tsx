'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Sparkles, Flame, Percent } from 'lucide-react'

interface AvatarCategory {
  id: string
  label: string
  href: string
  image: string
  badge?: string
}

// Client specified: "remove attar n gifts" -> Kept only Men, Women, Unisex, New Arrival, Sale
const CATEGORIES: AvatarCategory[] = [
  {
    id: 'men',
    label: 'Men',
    href: '/shop?q=men',
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=85',
  },
  {
    id: 'women',
    label: 'Women',
    href: '/shop?q=women',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=85',
  },
  {
    id: 'unisex',
    label: 'Unisex',
    href: '/shop?category=extraits',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=85',
  },
  {
    id: 'new-arrival',
    label: 'New Arrival',
    href: '/shop?category=middle-eastern',
    image: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=400&q=85',
    badge: '2026 Drops',
  },
  {
    id: 'sale',
    label: 'Special Sale',
    href: '/shop?q=elixir',
    image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400&q=85',
    badge: 'Limited',
  },
]

export default function ShopByAvatarCategory() {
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
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.id}
            href={cat.href}
            className="flex flex-col items-center gap-2.5 group shrink-0 transition-transform duration-300 hover:-translate-y-1"
          >
            {/* Circular Avatar Ring */}
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full p-1 border-2 border-[#C8AD77]/40 group-hover:border-[#C8AD77] group-hover:shadow-[0_0_20px_rgba(200,173,119,0.35)] transition-all bg-card">
              <div className="relative w-full h-full rounded-full overflow-hidden bg-secondary">
                <Image
                  src={cat.image}
                  alt={cat.label}
                  fill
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

            {/* Label */}
            <span className="font-display text-xs sm:text-sm font-bold text-foreground group-hover:text-[#C8AD77] transition-colors">
              {cat.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
