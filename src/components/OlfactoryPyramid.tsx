'use client'

import React from 'react'
import { Sparkles, Clock, Flame, Wind } from 'lucide-react'

interface OlfactoryPyramidProps {
  topNotes: string[]
  heartNotes: string[]
  baseNotes: string[]
  house: string
}

export default function OlfactoryPyramid({
  topNotes,
  heartNotes,
  baseNotes,
  house,
}: OlfactoryPyramidProps) {
  return (
    <div className="rounded-3xl p-6 sm:p-8 bg-card border border-[#C5A059]/25 shadow-xl space-y-6">
      <div className="flex items-center justify-between border-b border-[#C5A059]/20 pb-4">
        <div>
          <div className="flex items-center gap-1.5 text-[10px] uppercase font-extrabold tracking-[0.25em] text-[#C5A059]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Master Perfumer Evolution</span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground mt-1">
            Olfactory Accord Pyramid
          </h3>
        </div>
        <span className="text-[11px] text-muted-foreground font-medium bg-foreground/[0.04] px-3 py-1 rounded-full border border-[#C5A059]/20 hidden sm:inline">
          {house} Formula
        </span>
      </div>

      {/* 3-Tier Olfactive Pyramid */}
      <div className="space-y-4">
        {/* 1. TOP NOTES (Opening 0-30 mins) */}
        <div className="relative p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-secondary to-secondary dark:via-[#181820] dark:to-[#141419] border border-[#C5A059]/30 transition-all hover:border-[#C5A059]/60 group">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#C5A059]/20 text-[#C5A059] flex items-center justify-center text-xs font-black">
                1
              </span>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-2">
                  <span>Top Notes</span>
                  <span className="text-[10px] text-[#C5A059] font-normal tracking-wide">
                    (Initial Impact · 0–30 Mins)
                  </span>
                </h4>
              </div>
            </div>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
              Flash Projection
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {topNotes.map((note, i) => (
              <span
                key={i}
                className="text-xs px-3 py-1 rounded-xl bg-foreground/[0.05] text-foreground border border-[#C5A059]/30 font-medium shadow-sm"
              >
                ✦ {note}
              </span>
            ))}
          </div>
        </div>

        {/* 2. HEART NOTES (Core Character 1-4 hours) */}
        <div className="relative p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-purple-500/10 via-secondary to-secondary dark:via-[#181820] dark:to-[#141419] border border-[#C5A059]/30 transition-all hover:border-[#C5A059]/60 group">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#C5A059]/20 text-[#C5A059] flex items-center justify-center text-xs font-black">
                2
              </span>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-2">
                  <span>Heart &amp; Mid Notes</span>
                  <span className="text-[10px] text-[#C5A059] font-normal tracking-wide">
                    (Signature Character · 1–4 Hours)
                  </span>
                </h4>
              </div>
            </div>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
              Macerated Core
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {heartNotes.map((note, i) => (
              <span
                key={i}
                className="text-xs px-3 py-1 rounded-xl bg-foreground/[0.05] text-foreground border border-[#C5A059]/30 font-medium shadow-sm"
              >
                ✦ {note}
              </span>
            ))}
          </div>
        </div>

        {/* 3. BASE NOTES (Drydown 4-24+ hours) */}
        <div className="relative p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#C5A059]/15 via-secondary to-secondary dark:via-[#181820] dark:to-[#141419] border border-[#C5A059]/40 transition-all hover:border-[#C5A059] group">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#C5A059] text-[#0B0B0D] flex items-center justify-center text-xs font-black shadow">
                3
              </span>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-2">
                  <span>Base &amp; Fixative Notes</span>
                  <span className="text-[10px] text-muted-foreground font-normal tracking-wide">
                    (Eternal Sillage · 4–24+ Hours)
                  </span>
                </h4>
              </div>
            </div>
            <span className="text-[10px] text-[#C5A059] uppercase tracking-wider font-bold">
              Heavy Fixatives
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {baseNotes.map((note, i) => (
              <span
                key={i}
                className="text-xs px-3 py-1 rounded-xl bg-[#C5A059]/20 text-foreground border border-[#C5A059]/50 font-bold shadow-sm"
              >
                ✦ {note}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
