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

function parseLongevityMetrics(longevityStr: string): { percent: number; tier: string } {
  const lower = (longevityStr || '').toLowerCase()
  const hourMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:\+|to|-)?\s*(\d+(?:\.\d+)?)?\s*(?:h|hr|hour)/)
  const hrs = hourMatch ? Number(hourMatch[2] || hourMatch[1]) : 0

  if (hrs >= 16 || lower.includes('extreme') || lower.includes('eternal') || lower.includes('24')) {
    return { percent: 94, tier: 'Extrait Endurance' }
  }
  if (hrs >= 12 || lower.includes('beast') || lower.includes('high heat') || lower.includes('all day')) {
    return { percent: 84, tier: 'All-Day Performance' }
  }
  if (hrs >= 8 || lower.includes('long') || lower.includes('strong')) {
    return { percent: 72, tier: 'Extended Wear' }
  }
  if (hrs > 0) {
    return { percent: Math.min(90, Math.max(40, Math.round((hrs / 16) * 100))), tier: `${hrs}h Profile` }
  }
  return { percent: 75, tier: 'Verified Endurance' }
}

function parseSillageMetrics(sillageStr: string): { percent: number; tier: string } {
  const lower = (sillageStr || '').toLowerCase()
  const ftMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:-|to)?\s*(\d+(?:\.\d+)?)?\s*(?:ft|feet)/)
  const feet = ftMatch ? Number(ftMatch[2] || ftMatch[1]) : 0

  if (feet >= 8 || lower.includes('room') || lower.includes('nuclear') || lower.includes('massive') || lower.includes('seductive')) {
    return { percent: 90, tier: 'Commanding Trail' }
  }
  if (feet >= 6 || lower.includes('strong') || lower.includes('radiant') || lower.includes('heavy')) {
    return { percent: 78, tier: 'Strong Aura' }
  }
  if (feet > 0 || lower.includes('moderate') || lower.includes('intimate') || lower.includes('skin')) {
    return { percent: feet >= 4 ? 64 : 52, tier: 'Balanced Aura' }
  }
  return { percent: 72, tier: 'Refined Projection' }
}

function parseConcentrationTier(concentrationStr: string): { percent: number; tier: string } {
  const lower = (concentrationStr || '').toLowerCase()
  const pctMatch = lower.match(/(\d+)\s*%/)
  const oilPct = pctMatch ? Number(pctMatch[1]) : 0

  if (oilPct >= 28 || lower.includes('extrait') || lower.includes('elixir') || lower.includes('pure parfum')) {
    return { percent: 92, tier: oilPct > 0 ? `${oilPct}% Extrait Oil` : 'Extrait Concentration' }
  }
  if (oilPct >= 18 || lower.includes('parfum') || lower.includes('edp')) {
    return { percent: 78, tier: oilPct > 0 ? `${oilPct}% EDP Oil` : 'Eau de Parfum' }
  }
  if (oilPct > 0 || lower.includes('edt') || lower.includes('toilette')) {
    return { percent: 60, tier: oilPct > 0 ? `${oilPct}% Refreshing Oil` : 'Eau de Toilette' }
  }
  return { percent: 74, tier: 'Verified Formula' }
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
  const longevityMetric = parseLongevityMetrics(longevity)
  const sillageMetric = parseSillageMetrics(sillage)
  const concentrationMetric = parseConcentrationTier(concentration)

  return (
    <div className="rounded-xl p-6 sm:p-8 bg-card border border-[#E5DDD0] dark:border-[#36291E] shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DDD0] dark:border-[#36291E] pb-4">
        <div>
          <div className="flex items-center gap-1.5 text-[10px] uppercase font-semibold tracking-[0.24em] text-[#8C6D3F] dark:text-[#C8AD77]">
            <Zap className="w-3.5 h-3.5" />
            <span>Scent Benchmark Profile</span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-foreground mt-1">
            Performance &amp; Sillage Metrics
          </h3>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-foreground font-semibold bg-[#C8AD77]/12 px-3 py-1.5 rounded-sm border border-[#C8AD77]/35">
          <Star className="w-3.5 h-3.5 text-[#C8AD77] fill-current" />
          {reviewsCount > 0 || rating > 0 ? (
            <>
              <span>{rating.toFixed(1)} / 5</span>
              <span className="text-muted-foreground font-normal">({reviewsCount})</span>
            </>
          ) : (
            <span className="text-[11px] uppercase tracking-wider">New Drop</span>
          )}
        </div>
      </div>

      {/* Benchmark Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* 1. Longevity Gauge */}
        <div className="p-4 rounded-lg bg-secondary/70 border border-[#E5DDD0] dark:border-[#36291E] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#8C6D3F] dark:text-[#C8AD77] text-xs font-semibold">
              <Clock className="w-3.5 h-3.5" />
              <span>Longevity</span>
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6E562E] dark:text-[#DFCDA4] bg-[#C8AD77]/15 px-2 py-0.5 rounded-sm">
              {longevityMetric.tier}
            </span>
          </div>
          <p className="text-sm font-semibold text-foreground">{longevity}</p>
          <div className="w-full h-1.5 rounded-full bg-foreground/[0.08] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#8C6D3F] to-[#C8AD77] rounded-full transition-all duration-500"
              style={{ width: `${longevityMetric.percent}%` }}
            />
          </div>
        </div>

        {/* 2. Sillage & Projection Radius */}
        <div className="p-4 rounded-lg bg-secondary/70 border border-[#E5DDD0] dark:border-[#36291E] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#8C6D3F] dark:text-[#C8AD77] text-xs font-semibold">
              <Wind className="w-3.5 h-3.5" />
              <span>Projection Trail</span>
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-foreground bg-foreground/[0.06] px-2 py-0.5 rounded-sm">
              {sillageMetric.tier}
            </span>
          </div>
          <p className="text-sm font-semibold text-foreground">{sillage}</p>
          <div className="w-full h-1.5 rounded-full bg-foreground/[0.08] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#9A7F48] to-[#DFCDA4] rounded-full transition-all duration-500"
              style={{ width: `${sillageMetric.percent}%` }}
            />
          </div>
        </div>

        {/* 3. Concentration & Oil Purity */}
        <div className="p-4 rounded-lg bg-secondary/70 border border-[#E5DDD0] dark:border-[#36291E] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#8C6D3F] dark:text-[#C8AD77] text-xs font-semibold">
              <Flame className="w-3.5 h-3.5" />
              <span>Concentration</span>
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-foreground bg-foreground/[0.06] px-2 py-0.5 rounded-sm">
              {concentrationMetric.tier}
            </span>
          </div>
          <p className="text-sm font-semibold text-foreground">{concentration}</p>
          <p className="text-[11px] text-muted-foreground">Sourced directly · {origin}</p>
        </div>

        {/* 4. Ideal Occasion & Compliment Score */}
        <div className="p-4 rounded-lg bg-secondary/70 border border-[#E5DDD0] dark:border-[#36291E] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#8C6D3F] dark:text-[#C8AD77] text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Ideal Occasion</span>
            </div>
            {complimentScore && (
              <span className="text-[10px] font-semibold text-[#8C6D3F] dark:text-[#DFCDA4] bg-[#C8AD77]/12 px-2 py-0.5 rounded-sm border border-[#C8AD77]/25">
                {complimentScore}
              </span>
            )}
          </div>
          <p className="text-sm font-semibold text-foreground">{occasion}</p>
          <p className="text-[11px] text-muted-foreground">
            {complimentScore
              ? `Compliment Index: ${complimentScore}`
              : 'Curated for lasting presence'}
          </p>
        </div>
      </div>
    </div>
  )
}
