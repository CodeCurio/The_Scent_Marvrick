'use client'

import React from 'react'
import { PackageCheck, PlaneTakeoff, Award, ShieldCheck } from 'lucide-react'

const PILLARS = [
  {
    icon: PackageCheck,
    title: '100% Full-Size Only',
    shortTitle: 'Full-Size Sealed',
    description:
      'Every bottle is complete, sealed in original maison packaging. No decants or samples.',
    shortDesc: 'Original sealed maison bottles only. No decants.',
  },
  {
    icon: PlaneTakeoff,
    title: 'Express India Delivery',
    shortTitle: 'Express Delivery',
    description:
      'Air courier dispatched within 24 hours with real-time temperature-regulated transit.',
    shortDesc: 'Air dispatched in 24H with tracking.',
  },
  {
    icon: Award,
    title: 'Direct Scent Sourcing',
    shortTitle: 'Direct Sourced',
    description:
      'Procured directly from prestigious fragrance houses in Dubai, Ras Al Khaimah, and Paris.',
    shortDesc: 'From official houses in Dubai & Paris.',
  },
  {
    icon: ShieldCheck,
    title: 'OAuth & SSL Verified',
    shortTitle: '100% Secure Checkout',
    description:
      '100% encrypted transactions with trusted instant UPI, cards, and secure member auth.',
    shortDesc: 'Encrypted UPI & Card payment security.',
  },
]

export default function TrustPillars() {
  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-14 select-none">
      {/* ── MOBILE COMPACT 2x2 GRID (< 640px) ── */}
      <div className="grid grid-cols-2 sm:hidden gap-2.5">
        {PILLARS.map((pillar, idx) => {
          const Icon = pillar.icon
          return (
            <div
              key={idx}
              className="bg-card p-3.5 rounded-2xl border border-[#C5A059]/25 shadow-md flex flex-col justify-between min-h-[110px]"
            >
              <div className="w-8 h-8 rounded-xl bg-[#C5A059]/15 border border-[#C5A059]/30 flex items-center justify-center text-[#C5A059]">
                <Icon className="w-4 h-4" />
              </div>
              <div className="mt-2 space-y-0.5">
                <h3 className="font-display font-bold text-xs text-foreground leading-tight line-clamp-1">
                  {pillar.shortTitle}
                </h3>
                <p className="text-[10px] text-muted-foreground leading-tight line-clamp-2">
                  {pillar.shortDesc}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      {/* ── DESKTOP / TABLET EXPANSIVE GRID (>= 640px) ── */}
      <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {PILLARS.map((pillar, idx) => {
          const Icon = pillar.icon
          return (
            <div
              key={idx}
              className="bg-card p-6 sm:p-7 rounded-3xl flex flex-col items-start gap-4 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C5A059]/60 border border-[#C5A059]/20 shadow-lg group cursor-default"
            >
              <div className="w-12 h-12 rounded-2xl bg-foreground/[0.04] border border-[#C5A059]/30 flex items-center justify-center group-hover:scale-110 transition-transform text-[#C5A059]">
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-foreground tracking-wide group-hover:text-[#C5A059] transition-colors">
                  {pillar.title}
                </h3>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed font-normal">
                  {pillar.description}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
