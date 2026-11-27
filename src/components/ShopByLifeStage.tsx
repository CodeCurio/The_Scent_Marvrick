'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

interface LifeStage {
  id: string
  title: string
  tagline: string
  vibe: string
  href: string
  image: string
}

const LIFE_STAGES: LifeStage[] = [
  {
    id: 'teens',
    title: 'Teens',
    tagline: 'Fresh, vibrant signature starters',
    vibe: 'Crisp Apple · Sparkling Bergamot',
    href: '/shop?q=fresh',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
  },
  {
    id: 'young-professionals',
    title: 'Young Professionals',
    tagline: 'Executive boardroom confidence',
    vibe: 'Noble Lavender · Haitian Vetiver',
    href: '/shop?category=designer',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
  },
  {
    id: 'gen-z',
    title: 'Gen-Z',
    tagline: 'Viral beast-mode compliments',
    vibe: 'Bourbon Vanilla · Tonka Bean',
    href: '/shop?category=extraits',
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=85',
  },
  {
    id: 'newlyweds',
    title: 'Newlyweds',
    tagline: 'Intimate luxury romantic aura',
    vibe: 'Persian Saffron · Taif Rose · Aged Oud',
    href: '/shop?category=middle-eastern',
    image: 'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?auto=format&fit=crop&w=800&q=85',
  },
]

export default function ShopByLifeStage() {
  return (
    <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5DFD3] dark:border-[#2D615C]">
        <div className="space-y-1.5">
          <div className="inline-flex items-center px-3 py-1 rounded-full border border-[#C8AD77]/40 bg-[#C8AD77]/10 text-[9px] sm:text-[10px] uppercase font-bold tracking-[0.25em] text-[#C8AD77]">
            01 — CURATED IDENTITIES
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            Shop by Life Stage
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl font-normal leading-relaxed">
            Signature fragrance profiles tailored for the pivotal chapters of your life.
          </p>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-[#C8AD77] hover:text-[#9A7F48] dark:hover:text-[#F0E2C8] transition-colors py-1 group shrink-0"
        >
          <span>EXPLORE ALL</span>
          <ArrowUpRight className="w-4 h-4 text-[#C8AD77] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </div>

      {/* 4 Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 mt-8">
        {LIFE_STAGES.map((stage) => (
          <Link
            key={stage.id}
            href={stage.href}
            className="group relative rounded-3xl overflow-hidden bg-card border border-[#E5DFD3] dark:border-[#C8AD77]/25 shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col"
          >
            {/* Image Aspect Box */}
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#EAE5D9] dark:bg-[#153836]">
              <Image
                src={stage.image}
                alt={stage.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

              {/* Top Vibe Chip */}
              <div className="absolute top-3.5 left-3.5">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-black/60 backdrop-blur-md text-[#F0E2C8] border border-[#C8AD77]/40 shadow-sm">
                  {stage.vibe}
                </span>
              </div>

              {/* Bottom Card Title Overlay */}
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#FAF8F5] drop-shadow-md">
                  {stage.title}
                </h3>
                <p className="text-xs text-white/80 line-clamp-1 mt-0.5 font-medium">
                  {stage.tagline}
                </p>
              </div>
            </div>

            {/* Bottom Accent Footer */}
            <div className="p-4 bg-card flex items-center justify-between text-xs border-t border-[#E5DFD3] dark:border-[#C8AD77]/15">
              <span className="font-bold text-foreground uppercase tracking-wider text-[11px] group-hover:text-[#C8AD77] transition-colors">
                Discover Blends
              </span>
              <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center text-[#C8AD77] group-hover:bg-[#C8AD77] group-hover:text-white transition-all">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
