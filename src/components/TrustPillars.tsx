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
} from 'lucide-react'

export default function TrustPillars() {
  return (
    <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-10 sm:py-14 select-none space-y-5">
      {/* ── 1. VALUE PROPOSITIONS STRIP ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {/* Payment / Partial COD */}
        <div className="p-5 sm:p-6 rounded-xl bg-card border border-[#E5DDD0] dark:border-[#36291E] shadow-xs flex items-start gap-4 transition-colors hover:border-[#C8AD77]/65">
          <div className="w-10 h-10 rounded-lg bg-[#C8AD77]/12 border border-[#C8AD77]/30 flex items-center justify-center text-[#8C6D3F] dark:text-[#C8AD77] shrink-0">
            <Wallet className="w-[18px] h-[18px] stroke-[1.6]" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-semibold tracking-[0.22em] text-[#8C6D3F] dark:text-[#C8AD77] block">
              PAYMENT
            </span>
            <h3 className="font-display font-semibold text-base text-foreground mt-0.5">
              Partial COD Facility
            </h3>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              Small advance token, balance comfortably paid upon courier doorstep delivery.
            </p>
          </div>
        </div>

        {/* Delivery / Fast Dispatch */}
        <div className="p-5 sm:p-6 rounded-xl bg-card border border-[#E5DDD0] dark:border-[#36291E] shadow-xs flex items-start gap-4 transition-colors hover:border-[#C8AD77]/65">
          <div className="w-10 h-10 rounded-lg bg-[#C8AD77]/12 border border-[#C8AD77]/30 flex items-center justify-center text-[#8C6D3F] dark:text-[#C8AD77] shrink-0">
            <Truck className="w-[18px] h-[18px] stroke-[1.6]" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-semibold tracking-[0.22em] text-[#8C6D3F] dark:text-[#C8AD77] block">
              DELIVERY
            </span>
            <h3 className="font-display font-semibold text-base text-foreground mt-0.5">
              Fast Air Dispatch
            </h3>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              Dispatched in 24 hours via Bluedart Express Air &amp; Porter Local across India.
            </p>
          </div>
        </div>

        {/* Assurance / 100% Authentic */}
        <div className="p-5 sm:p-6 rounded-xl bg-card border border-[#E5DDD0] dark:border-[#36291E] shadow-xs flex items-start gap-4 transition-colors hover:border-[#C8AD77]/65">
          <div className="w-10 h-10 rounded-lg bg-[#C8AD77]/12 border border-[#C8AD77]/30 flex items-center justify-center text-[#8C6D3F] dark:text-[#C8AD77] shrink-0">
            <ShieldCheck className="w-[18px] h-[18px] stroke-[1.6]" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-semibold tracking-[0.22em] text-[#8C6D3F] dark:text-[#C8AD77] block">
              ASSURANCE
            </span>
            <h3 className="font-display font-semibold text-base text-foreground mt-0.5">
              100% Authentic Guaranteed
            </h3>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              Trusted by 50,000+ luxury perfume connoisseurs across India. Zero decants.
            </p>
          </div>
        </div>
      </div>

      {/* ── 2. OFFICIAL AUTHORIZED BRAND DISTRIBUTORS BANNER ── */}
      <div className="rounded-xl p-4 sm:p-5 bg-secondary/75 border border-[#C8AD77]/35 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#1E150E] dark:bg-[#C8AD77] text-[#F6F0E6] dark:text-[#16100C] flex items-center justify-center shrink-0">
            <Award className="w-4 h-4 stroke-[1.75]" />
          </div>
          <div>
            <h4 className="font-display text-xs sm:text-sm font-semibold text-foreground tracking-wide">
              &ldquo;100% Sourced from Official Authorized Brand Distributors&rdquo;
            </h4>
            <p className="text-[11px] text-muted-foreground">
              Direct sealed batch procurement from Dubai, Sharjah, Ras Al Khaimah, and Paris.
            </p>
          </div>
        </div>

        {/* 5 Compact Trust Badges */}
        <div className="flex items-center gap-4 sm:gap-6 flex-wrap justify-center text-[11px] font-semibold text-foreground">
          <span className="inline-flex items-center gap-1.5 text-[#8C6D3F] dark:text-[#DFCDA4]">
            <Truck className="w-3.5 h-3.5" />
            <span>Free Shipping</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#8C6D3F] dark:text-[#DFCDA4]">
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Easy 3-Day Return</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#8C6D3F] dark:text-[#DFCDA4]">
            <Wallet className="w-3.5 h-3.5" />
            <span>COD Available</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#8C6D3F] dark:text-[#DFCDA4]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Genuine Sealed</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#8C6D3F] dark:text-[#DFCDA4]">
            <Star className="w-3.5 h-3.5 fill-[#C8AD77] text-[#C8AD77]" />
            <span>4.8★ Rated</span>
          </span>
        </div>
      </div>
    </section>
  )
}
