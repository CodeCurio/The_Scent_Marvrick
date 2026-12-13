'use client'

import React from 'react'
import { Sparkles } from 'lucide-react'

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
    <div className="rounded-xl p-6 sm:p-8 bg-card border border-[#E5DDD0] dark:border-[#36291E] shadow-xs space-y-6">
      <div className="flex items-center justify-between gap-3 border-b border-[#E5DDD0] dark:border-[#36291E] pb-4">
        <div>
          <div className="flex items-center gap-1.5 text-[10px] uppercase font-semibold tracking-[0.24em] text-[#8C6D3F] dark:text-[#C8AD77]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Perfumer Evolution</span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-foreground mt-1">
            Olfactory Accord Pyramid
          </h3>
        </div>
        <span className="text-[11px] text-muted-foreground font-medium bg-secondary/80 px-3 py-1 rounded-sm border border-[#E5DDD0] dark:border-[#36291E] hidden sm:inline">
          {house}
        </span>
      </div>

      {/* 3-Tier Olfactive Pyramid */}
      <div className="space-y-3.5">
        {/* 1. TOP NOTES */}
        <div className="p-4 rounded-lg bg-secondary/70 border border-[#E5DDD0] dark:border-[#36291E] transition-colors hover:border-[#C8AD77]/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#C8AD77]/15 text-[#8C6D3F] dark:text-[#C8AD77] border border-[#C8AD77]/30 flex items-center justify-center text-[11px] font-bold">
                1
              </span>
              <h4 className="text-xs sm:text-sm font-semibold text-foreground">
                Top Notes{' '}
                <span className="text-[11px] text-muted-foreground font-normal">
                  (Opening · 0–30 mins)
                </span>
              </h4>
            </div>
            <span className="text-[10px] text-[#8C6D3F] dark:text-[#C8AD77] uppercase tracking-[0.16em] font-semibold">
              First Impression
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {topNotes.length > 0 ? (
              topNotes.map((note, i) => (
                <span
                  key={i}
                  className="text-xs px-3 py-1 rounded-sm bg-card text-foreground border border-[#E5DDD0] dark:border-[#36291E] font-medium"
                >
                  {note}
                </span>
              ))
            ) : (
              <span className="text-xs text-muted-foreground">Aromatic opening blend</span>
            )}
          </div>
        </div>

        {/* 2. HEART NOTES */}
        <div className="p-4 rounded-lg bg-secondary/70 border border-[#E5DDD0] dark:border-[#36291E] transition-colors hover:border-[#C8AD77]/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#C8AD77]/15 text-[#8C6D3F] dark:text-[#C8AD77] border border-[#C8AD77]/30 flex items-center justify-center text-[11px] font-bold">
                2
              </span>
              <h4 className="text-xs sm:text-sm font-semibold text-foreground">
                Heart Notes{' '}
                <span className="text-[11px] text-muted-foreground font-normal">
                  (Signature Core · 1–4 hrs)
                </span>
              </h4>
            </div>
            <span className="text-[10px] text-[#8C6D3F] dark:text-[#C8AD77] uppercase tracking-[0.16em] font-semibold">
              Macerated Heart
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {heartNotes.length > 0 ? (
              heartNotes.map((note, i) => (
                <span
                  key={i}
                  className="text-xs px-3 py-1 rounded-sm bg-card text-foreground border border-[#E5DDD0] dark:border-[#36291E] font-medium"
                >
                  {note}
                </span>
              ))
            ) : (
              <span className="text-xs text-muted-foreground">Rich spiced accord heart</span>
            )}
          </div>
        </div>

        {/* 3. BASE NOTES */}
        <div className="p-4 rounded-lg bg-secondary/90 border border-[#C8AD77]/40 transition-colors hover:border-[#C8AD77]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#1E150E] dark:bg-[#C8AD77] text-[#FAF7F2] dark:text-[#16100C] flex items-center justify-center text-[11px] font-bold">
                3
              </span>
              <h4 className="text-xs sm:text-sm font-semibold text-foreground">
                Base Notes{' '}
                <span className="text-[11px] text-muted-foreground font-normal">
                  (Drydown · 4–24+ hrs)
                </span>
              </h4>
            </div>
            <span className="text-[10px] text-[#8C6D3F] dark:text-[#C8AD77] uppercase tracking-[0.16em] font-semibold">
              Deep Fixatives
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {baseNotes.length > 0 ? (
              baseNotes.map((note, i) => (
                <span
                  key={i}
                  className="text-xs px-3 py-1 rounded-sm bg-card text-foreground border border-[#C8AD77]/35 font-medium"
                >
                  {note}
                </span>
              ))
            ) : (
              <span className="text-xs text-muted-foreground">Resinous woody drydown</span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
