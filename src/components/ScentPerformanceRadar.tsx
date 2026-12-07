'use client'

import React from 'react'
import { Clock, Wind, Star, Zap, ShieldCheck, Flame } from 'lucide-react'

interface ScentPerformanceRadarProps {
  longevity: string
  sillage: string
  occasion: string
  concentration: string
  origin: string
  rating: number
  reviewsCount: number
  complimentScore?: string
}

export default function ScentPerformanceRadar({
  longevity,
  sillage,
  occasion,
  concentration,
  origin,
  rating,
  reviewsCount,
  complimentScore,
}: ScentPerformanceRadarProps) {
  return (
    <div className="rounded-3xl p-6 sm:p-8 bg-card border border-[#C8AD77]/25 shadow-xl space-y-6">
      <div className="flex items-center justify-between border-b border-[#C8AD77]/20 pb-4">
        <div>
          <div className="flex items-center gap-1.5 text-[10px] uppercase font-extrabold tracking-[0.25em] text-[#C8AD77]">
            <Zap className="w-3.5 h-3.5" />
            <span>High-Heat &amp; Longevity Benchmark</span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground mt-1">
            Performance &amp; Sillage Metrics
          </h3>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-foreground font-bold bg-[#C8AD77]/15 px-3 py-1 rounded-full border border-[#C8AD77]/40">
          <Star className="w-3.5 h-3.5 text-[#C8AD77] fill-current" />
          <span>{rating} / 5</span>
          <span className="text-muted-foreground font-normal">({reviewsCount})</span>
        </div>
      </div>

      {/* Benchmark Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* 1. Longevity Gauge */}
        <div className="p-4 rounded-2xl bg-secondary border border-[#C8AD77]/20 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#C8AD77] text-xs font-bold">
              <Clock className="w-4 h-4" />
              <span>Skin &amp; Fabric Longevity</span>
            </div>
            <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
              Beast Mode
            </span>
          </div>
          <p className="text-sm font-extrabold text-foreground">{longevity}</p>
          <div className="w-full h-1.5 rounded-full bg-foreground/[0.08] overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#C8AD77] to-emerald-400 w-[95%] rounded-full shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
          </div>
        </div>

        {/* 2. Sillage & Projection Radius */}
        <div className="p-4 rounded-2xl bg-secondary border border-[#C8AD77]/20 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#C8AD77] text-xs font-bold">
              <Wind className="w-4 h-4" />
              <span>Sillage &amp; Projection Trail</span>
            </div>
            <span className="text-[10px] font-black text-foreground bg-[#C8AD77]/20 px-2 py-0.5 rounded">
              Heavy Trail
            </span>
          </div>
          <p className="text-sm font-extrabold text-foreground">{sillage}</p>
          <div className="w-full h-1.5 rounded-full bg-foreground/[0.08] overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#C8AD77] to-[#DFCDA4] w-[90%] rounded-full shadow-[0_0_8px_rgba(200,173,119,0.5)]" />
          </div>
        </div>

        {/* 3. Concentration & Oil Purity */}
        <div className="p-4 rounded-2xl bg-secondary border border-[#C8AD77]/20 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#C8AD77] text-xs font-bold">
              <Flame className="w-4 h-4" />
              <span>Oil Concentration</span>
            </div>
            <span className="text-[10px] font-black text-foreground bg-foreground/[0.08] px-2 py-0.5 rounded">
              High Maceration
            </span>
          </div>
          <p className="text-sm font-extrabold text-foreground">{concentration}</p>
          <p className="text-[11px] text-muted-foreground">Directly distilled in {origin}</p>
        </div>

        {/* 4. Ideal Occasion & Compliment Score */}
        <div className="p-4 rounded-2xl bg-secondary border border-[#C8AD77]/20 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#C8AD77] text-xs font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Ideal Occasion &amp; Compliments</span>
            </div>
            {complimentScore && (
              <span className="text-[10px] font-black text-[#C8AD77] bg-[#C8AD77]/10 px-2 py-0.5 rounded border border-[#C8AD77]/20">
                {complimentScore}
              </span>
            )}
          </div>
          <p className="text-sm font-extrabold text-foreground">{occasion}</p>
          <p className="text-[11px] text-muted-foreground">
            {complimentScore
              ? `Rated ${complimentScore} for compliments & presence`
              : 'Tailored for compliments and presence'}
          </p>
        </div>
      </div>
    </div>
  )
}
