'use client'

import React from 'react'
import {
  Wallet,
  Truck,
  ShieldCheck,
  CheckCircle2,
  RotateCcw,
  Star,
  Award,
  Sparkles,
} from 'lucide-react'

export default function TrustPillars() {
  return (
    <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 select-none space-y-6">
      {/* ── 1. VALUE PROPOSITIONS STRIP (Client PDF Screenshot 1) ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
        {/* Payment / Partial COD */}
        <div className="p-4 sm:p-5 rounded-2xl bg-card border border-[#E5DFD3] dark:border-[#C8AD77]/25 shadow-sm flex items-start gap-3.5 transition-all hover:border-[#C8AD77]">
          <div className="w-10 h-10 rounded-xl bg-[#C8AD77]/15 border border-[#C8AD77]/30 flex items-center justify-center text-[#C8AD77] shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] uppercase font-bold tracking-widest text-[#C8AD77] block">
              PAYMENT
            </span>
            <h3 className="font-display font-bold text-sm sm:text-base text-foreground">
              Partial COD Facility
            </h3>
            <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
              Small advance token, balance comfortably paid upon courier doorstep delivery.
            </p>
          </div>
        </div>

        {/* Delivery / Fast Dispatch */}
        <div className="p-4 sm:p-5 rounded-2xl bg-card border border-[#E5DFD3] dark:border-[#C8AD77]/25 shadow-sm flex items-start gap-3.5 transition-all hover:border-[#C8AD77]">
          <div className="w-10 h-10 rounded-xl bg-[#C8AD77]/15 border border-[#C8AD77]/30 flex items-center justify-center text-[#C8AD77] shrink-0">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] uppercase font-bold tracking-widest text-[#C8AD77] block">
              DELIVERY
            </span>
            <h3 className="font-display font-bold text-sm sm:text-base text-foreground">
              Fast Air Dispatch
            </h3>
            <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
              Dispatched in 24 hours via Bluedart Express Air &amp; Porter Local across India.
            </p>
          </div>
        </div>

        {/* Assurance / 100% Authentic */}
        <div className="p-4 sm:p-5 rounded-2xl bg-card border border-[#E5DFD3] dark:border-[#C8AD77]/25 shadow-sm flex items-start gap-3.5 transition-all hover:border-[#C8AD77]">
          <div className="w-10 h-10 rounded-xl bg-[#C8AD77]/15 border border-[#C8AD77]/30 flex items-center justify-center text-[#C8AD77] shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] uppercase font-bold tracking-widest text-[#C8AD77] block">
              ASSURANCE
            </span>
            <h3 className="font-display font-bold text-sm sm:text-base text-foreground">
              100% Authentic Guaranteed
            </h3>
            <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
              Trusted by 50,000+ luxury perfume connoisseurs across India. Zero decants.
            </p>
          </div>
        </div>
      </div>

      {/* ── 2. OFFICIAL AUTHORIZED BRAND DISTRIBUTORS BANNER (Client PDF Screenshot 2 explicit note) ── */}
      <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-secondary/80 via-card to-secondary/80 border border-[#C8AD77]/40 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#103D3C] dark:bg-[#C8AD77] text-white dark:text-[#103D3C] flex items-center justify-center shrink-0">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-display text-xs sm:text-sm font-extrabold text-foreground tracking-wide">
              &ldquo;100% Sourced from Official Authorized Brand Distributors&rdquo;
            </h4>
            <p className="text-[10px] sm:text-[11px] text-muted-foreground">
              Direct sealed batch procurement from Dubai, Sharjah, Ras Al Khaimah, and Paris.
            </p>
          </div>
        </div>

        {/* 5 Compact Trust Badges (Client PDF Screenshot 2 Bottom) */}
        <div className="flex items-center gap-4 sm:gap-6 flex-wrap justify-center text-[10px] font-bold text-foreground">
          <span className="inline-flex items-center gap-1 text-[#C8AD77]">
            <Truck className="w-3.5 h-3.5" />
            <span>Free Shipping</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[#C8AD77]">
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Easy 3-Day Return</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[#C8AD77]">
            <Wallet className="w-3.5 h-3.5" />
            <span>COD Available</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[#C8AD77]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Genuine Sealed</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[#C8AD77]">
            <Star className="w-3.5 h-3.5 fill-[#C8AD77] text-[#C8AD77]" />
            <span>4.8★ Rated</span>
          </span>
        </div>
      </div>
    </section>
  )
}
