'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Sparkles,
  Flame,
  ShieldCheck,
  Phone,
  ArrowRight,
  Crown,
  Zap,
  CheckCircle2,
  Globe2,
  Check,
  Compass,
} from 'lucide-react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import CartDrawer from '@/components/CartDrawer'
import AuthModal from '@/components/AuthModal'

export default function AboutPage() {
  const [isAuthOpen, setIsAuthOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans-brand selection:bg-[#C8AD77]/30 selection:text-foreground">
      {/* Navigation Header */}
      <Navbar onOpenAuth={() => setIsAuthOpen(true)} />

      <main className="flex-1">
        
        {/* ── 1. CINEMATIC HERO SECTION (SPLIT EDITORIAL WITH PROMINENT IMAGE) ── */}
        <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            {/* Left Content (Left-Aligned, Punchy & Editorial) */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full gold-badge text-[11px] uppercase font-bold tracking-[0.3em]">
                <Crown className="w-3.5 h-3.5 text-[#C8AD77]" />
                <span>The Maverick Manifesto</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold text-foreground tracking-tight leading-[1.12]">
                Most people wear perfume to blend into a room.{' '}
                <span className="gold-text italic block mt-2 font-normal">
                  We curate for the ones who enter it to own it.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-muted-foreground max-w-2xl leading-relaxed font-normal">
                Born out of pure defiance against generic, watered-down designer clones and overpriced plastic decants. The Scent Maverick bridges Dubai&apos;s ancient oud mastery with French haute parfumerie to deliver beast-mode formulations crafted strictly for the Indian climate.
              </p>

              {/* Stats Bar */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#E5DFD3] dark:border-white/[0.08] max-w-lg">
                <div>
                  <span className="font-display text-2xl sm:text-3xl font-extrabold text-foreground block">
                    100%
                  </span>
                  <span className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#C8AD77] font-bold">
                    Sealed Full-Size
                  </span>
                </div>
                <div>
                  <span className="font-display text-2xl sm:text-3xl font-extrabold text-foreground block">
                    24H+
                  </span>
                  <span className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#C8AD77] font-bold">
                    Beast Sillage
                  </span>
                </div>
                <div>
                  <span className="font-display text-2xl sm:text-3xl font-extrabold text-foreground block">
                    0%
                  </span>
                  <span className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#C8AD77] font-bold">
                    Gatekeeping
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href="/#catalog"
                  className="gold-button inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider shadow-lg shadow-[#C8AD77]/25 hover:scale-105 transition-transform"
                >
                  <span>Explore The Vault Masterpieces</span>
                  <ArrowRight className="w-4 h-4 text-[#103D3C]" />
                </Link>
              </div>
            </div>

            {/* Right Visual Image Showcase */}
            <div className="lg:col-span-5 relative">
              <div className="relative h-[420px] sm:h-[500px] w-full rounded-3xl overflow-hidden border border-primary/35 shadow-2xl shadow-black/80 group">
                <Image
                  src="https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1000&q=85"
                  alt="The Scent Maverick Flacon Showcase"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#103D3C] via-transparent to-transparent opacity-80" />
                
                {/* Floating Badge in Photo */}
                <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-background/85 backdrop-blur-md border border-[#C8AD77]/40 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#C8AD77] tracking-widest block">
                      Direct Import
                    </span>
                    <h4 className="font-display text-sm font-bold text-foreground">
                      100% Sealed Collectibles
                    </h4>
                  </div>
                  <span className="text-[10px] font-extrabold text-foreground bg-foreground/[0.08] px-3 py-1 rounded-full border border-white/[0.1]">
                    Dubai & Paris
                  </span>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ── 2. CHAPTER 1: THE DESIGNER ILLUSION (LEFT TEXT + RIGHT VISUAL) ── */}
        <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 border-t border-[#E5DFD3] dark:border-white/[0.06]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            {/* Left Story Column */}
            <div className="lg:col-span-6 space-y-4 text-left">
              <div className="flex items-center gap-3">
                <span className="text-[11px] uppercase tracking-[0.3em] font-extrabold text-[#C8AD77] bg-[#C8AD77]/10 px-3 py-1 rounded-md border border-[#C8AD77]/30">
                  Chapter 01
                </span>
                <span className="text-xs text-[#7A746B] uppercase font-bold tracking-wider">
                  The Problem
                </span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground leading-tight">
                The Designer Illusion & The 2-Hour Evaporation Trap
              </h2>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                For years, the Indian fragrance market felt trapped in a loop of polite, watered-down designer EDTs that evaporated before the night even started. Fragrance was treated as a quiet afterthought—safe, clean, and entirely forgettable.
              </p>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                In a country built on rich spices, ancient resins, and royal ittar heritage, modern scent enthusiasts were forced to settle for overpriced alcohol sprays with zero longevity in 35°C Indian humidity.
              </p>

              <div className="p-4 rounded-2xl bg-foreground/[0.03] border border-[#E5DFD3] dark:border-white/[0.08] text-xs text-foreground font-medium leading-relaxed">
                💡 <strong className="text-[#C8AD77]">The Truth:</strong> Most commercial designer fragrances contain only 8–12% perfume oils, diluting within 90 minutes. We refuse to stock anything below true Eau de Parfum and high-potency Extrait concentrations.
              </div>
            </div>

            {/* Right Visual Image */}
            <div className="lg:col-span-6">
              <div className="relative h-[360px] sm:h-[440px] w-full rounded-3xl overflow-hidden border border-[#C8AD77]/30 shadow-2xl group">
                <Image
                  src="https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=1000&q=85"
                  alt="Amber Perfumery Flame & Flacon"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#103D3C] via-transparent to-transparent opacity-60" />
                <div className="absolute bottom-4 left-4 text-xs font-bold text-[#F7F2E7] bg-black/70 backdrop-blur-md px-4 py-1.5 rounded-full border border-[#C8AD77]/30">
                  ⚡ Heavy Amber & Resin Formulations
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ── 3. CHAPTER 2: ALCHEMY IN THE GULF (LEFT VISUAL + RIGHT TEXT) ── */}
        <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 border-t border-[#E5DFD3] dark:border-white/[0.06]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            {/* Left Visual Image */}
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="relative h-[360px] sm:h-[440px] w-full rounded-3xl overflow-hidden border border-[#C8AD77]/30 shadow-2xl group">
                <Image
                  src="https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1000&q=85"
                  alt="Arabian Oud and Resin Alchemy"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#103D3C] via-transparent to-transparent opacity-60" />
                <div className="absolute bottom-4 left-4 text-xs font-bold text-[#F7F2E7] bg-black/70 backdrop-blur-md px-4 py-1.5 rounded-full border border-[#C8AD77]/30">
                  🌿 Aged Cambodian Oud & Persian Saffron
                </div>
              </div>
            </div>

            {/* Right Story Column */}
            <div className="lg:col-span-6 space-y-4 text-left order-1 lg:order-2">
              <div className="flex items-center gap-3">
                <span className="text-[11px] uppercase tracking-[0.3em] font-extrabold text-[#C8AD77] bg-[#C8AD77]/10 px-3 py-1 rounded-md border border-[#C8AD77]/30">
                  Chapter 02
                </span>
                <span className="text-xs text-[#7A746B] uppercase font-bold tracking-wider">
                  The Discovery
                </span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground leading-tight">
                Alchemy in the Gulf & The Fusion of Grasse
              </h2>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                The revolution began in the smoke-draped souks of Dubai. Here, perfumery isn&apos;t a cosmetic accessory—it is pure sacred alchemy. Distillers work with thick, resinous aged Cambodian ouds, Persian saffron, velvety Taif rose, and dark molten amber that command the atmosphere.
              </p>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                When fused with the precision and crystalline beauty of French niche houses (Grasse lavender, Bourbon vanilla, and Italian citrus), a whole new genre of beast-mode luxury was born.
              </p>

              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#17161E] to-[#174947] border border-[#C8AD77]/30 text-xs text-[#F7F2E7] font-semibold leading-relaxed">
                👑 <strong className="text-[#C8AD77]">The Result:</strong> Scents that don&apos;t just linger on your collar, but fill entire rooms and leave unforgettable impressions long after you leave.
              </div>
            </div>

          </div>
        </section>

        {/* ── 4. CHAPTER 3: WEAR IT LIKE A WEAPON (LEFT TEXT + RIGHT VISUAL) ── */}
        <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 border-t border-[#E5DFD3] dark:border-white/[0.06]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            {/* Left Story Column */}
            <div className="lg:col-span-6 space-y-4 text-left">
              <div className="flex items-center gap-3">
                <span className="text-[11px] uppercase tracking-[0.3em] font-extrabold text-[#C8AD77] bg-[#C8AD77]/10 px-3 py-1 rounded-md border border-[#C8AD77]/30">
                  Chapter 03
                </span>
                <span className="text-xs text-[#7A746B] uppercase font-bold tracking-wider">
                  The Creed
                </span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground leading-tight">
                Wear It Like a Weapon: Zero Decants, Pure Sealed Power
              </h2>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                The Scent Maverick was built to provide complete transparency. We cut out middlemen, reject decanted plastic bottles, and ship factory-sealed, collector edition flagships directly from verified perfume maisons to your door.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#C8AD77]/20 text-[#C8AD77] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    <strong className="text-foreground">Original Factory Seals:</strong> Every flacon arrives in intact cellophane with manufacturer batch codes.
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#C8AD77]/20 text-[#C8AD77] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    <strong className="text-foreground">Climate-Controlled Storage:</strong> Maceration oils preserved in temperature-regulated vaults at 18°C.
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#C8AD77]/20 text-[#C8AD77] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    <strong className="text-foreground">Direct Express Air Courier:</strong> Fast air freight across India avoiding ground heat damage.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Visual Image */}
            <div className="lg:col-span-6">
              <div className="relative h-[360px] sm:h-[440px] w-full rounded-3xl overflow-hidden border border-[#C8AD77]/30 shadow-2xl group">
                <Image
                  src="https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=1000&q=85"
                  alt="Luxury Perfume Flacon in Dark Studio"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#103D3C] via-transparent to-transparent opacity-60" />
                <div className="absolute bottom-4 left-4 text-xs font-bold text-[#F7F2E7] bg-black/70 backdrop-blur-md px-4 py-1.5 rounded-full border border-[#C8AD77]/30">
                  💎 100% Sealed Factory Bottles Only
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ── 5. THE 3 MAVERICK PILLARS (LARGE PHOTO CARDS) ── */}
        <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 border-t border-[#E5DFD3] dark:border-white/[0.06]">
          <div className="text-left max-w-2xl mb-12 space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full gold-badge text-[10px] uppercase font-bold tracking-widest">
              <Zap className="w-3 h-3 text-[#C8AD77]" /> Non-Negotiable Standards
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground">
              How We Break The Industry Rules
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            
            {/* Card 1 */}
            <div className="group rounded-3xl bg-secondary border border-[#C8AD77]/20 hover:border-[#C8AD77] p-7 transition-all duration-500 flex flex-col justify-between shadow-xl relative overflow-hidden">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#C8AD77]/15 border border-primary/35 flex items-center justify-center text-[#C8AD77] group-hover:scale-110 transition-transform">
                  <Flame className="w-6 h-6" />
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                  Relentless Beast-Mode Sillage
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  High oil concentration formulations (Extrait de Parfum & EDP) engineered to withstand 40°C Indian heat, monsoon humidity, and active evenings.
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-[#E5DFD3] dark:border-white/[0.06] text-[11px] font-bold text-[#C8AD77] uppercase tracking-wider">
                14H+ Active Longevity
              </div>
            </div>

            {/* Card 2 */}
            <div className="group rounded-3xl bg-secondary border border-[#C8AD77]/20 hover:border-[#C8AD77] p-7 transition-all duration-500 flex flex-col justify-between shadow-xl relative overflow-hidden">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#C8AD77]/15 border border-primary/35 flex items-center justify-center text-[#C8AD77] group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                  Zero Decants or Clones
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Never buy 5ml plastic decants that oxidize and spoil. Every single piece is a factory-sealed, heavy-glass collector bottle direct from Dubai and Paris.
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-[#E5DFD3] dark:border-white/[0.06] text-[11px] font-bold text-[#C8AD77] uppercase tracking-wider">
                Authentic Maison Seal
              </div>
            </div>

            {/* Card 3 */}
            <div className="group rounded-3xl bg-secondary border border-[#C8AD77]/20 hover:border-[#C8AD77] p-7 transition-all duration-500 flex flex-col justify-between shadow-xl relative overflow-hidden">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#C8AD77]/15 border border-primary/35 flex items-center justify-center text-[#C8AD77] group-hover:scale-110 transition-transform">
                  <Crown className="w-6 h-6" />
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                  Unapologetic Dominance
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Curated exclusively for individuals who demand to be remembered. Seductive, dark, magnetic profiles that turn heads across any room you enter.
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-[#E5DFD3] dark:border-white/[0.06] text-[11px] font-bold text-[#C8AD77] uppercase tracking-wider">
                Unforgettable Scent Trail
              </div>
            </div>

          </div>
        </section>

        {/* ── 6. CONCIERGE & FINAL ACTION CTA ── */}
        <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="rounded-3xl p-8 sm:p-14 bg-gradient-to-r from-[#181822] via-[#174947] to-[#181822] border border-[#C8AD77]/40 shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-8 text-left">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#103D3C]/90 text-[#F0E2C8] border border-[#C8AD77]/50 text-[10px] uppercase font-bold tracking-widest">
                <Sparkles className="w-3 h-3 text-[#C8AD77]" /> VIP Concierge
              </div>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#F7F2E7]">
                Ready to Claim Your Signature Weapon?
              </h2>
              <p className="text-xs sm:text-sm text-[#CAD8D5] leading-relaxed">
                Explore our curated inventory of sealed Extrait masterpieces or speak directly with our private fragrance concierge for custom layering advice.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0 w-full lg:w-auto">
              <Link
                href="/#catalog"
                className="gold-button w-full sm:w-auto px-8 py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer"
              >
                <span>Explore Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/contact"
                className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-[#C8AD77]/40 hover:border-[#C8AD77] text-xs font-bold text-[#F7F2E7] flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Phone className="w-4 h-4 text-[#C8AD77]" />
                <span>Contact Concierge</span>
              </Link>
            </div>
          </div>
        </section>

      </main>

      {/* Global Footer */}
      <Footer />

      {/* Slide-over Shopping Bag */}
      <CartDrawer />

      {/* Member Authentication Modal */}
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </div>
  )
}
