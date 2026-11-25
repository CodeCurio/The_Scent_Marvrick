'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Sparkles,
  Truck,
  ShieldCheck,
  Lock,
  Phone,
  Mail,
  Send,
  Check,
  MapPin,
  Clock,
  ArrowUpRight,
  Award,
} from 'lucide-react'
import { getStoredSettings, DEFAULT_STORE_SETTINGS, StoreSettings, createStoredInquiry } from '@/lib/services/storeService'

export default function Footer() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS)

  useEffect(() => {
    getStoredSettings().then(setSettings)

    const handleUpdate = (e: CustomEvent<StoreSettings>) => {
      if (e.detail) setSettings(e.detail)
    }

    window.addEventListener('tsm-settings-updated' as any, handleUpdate)
    return () => window.removeEventListener('tsm-settings-updated' as any, handleUpdate)
  }, [])

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    const timestamp = Date.now().toString(36).toUpperCase()
    try {
      await createStoredInquiry({
        id: `SUB-${timestamp}`,
        name: 'VIP Newsletter Subscriber',
        email: email.trim(),
        phone: '+91 00000 00000',
        topic: 'VIP Newsletter Subscription',
        message: `Customer subscribed to VIP allocation drop notices: ${email.trim()}`,
        date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        status: 'New',
      })
    } catch (err) {
      console.error('Newsletter subscribe error:', err)
    }
    setSubscribed(true)
    setEmail('')
    setTimeout(() => setSubscribed(false), 4000)
  }

  const hotline = settings.conciergeHotline || DEFAULT_STORE_SETTINGS.conciergeHotline
  const hotlineDigits = hotline.replace(/[^0-9+]/g, '')

  return (
    <footer className="border-t border-[#C5A059]/25 bg-[#08080A] text-[#FAF6ED] relative overflow-hidden">
      {/* Subtle Ambient Gold Glow in Footer Background */}
      <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full bg-[#C5A059]/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 rounded-full bg-[#C5A059]/5 blur-[120px] pointer-events-none" />

      {/* 1. Compact Luxury VIP Invitation Banner */}
      <div className="border-b border-[#C5A059]/20">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10">
          <div className="rounded-2xl sm:rounded-3xl p-4 sm:p-7 lg:p-8 bg-gradient-to-r from-[#121217] via-[#16161D] to-[#121217] border border-[#C5A059]/30 relative overflow-hidden shadow-xl flex flex-col lg:flex-row items-center justify-between gap-4 lg:gap-8">
            {/* Ambient gold glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#C5A059]/10 blur-3xl pointer-events-none" />

            <div className="text-center lg:text-left space-y-1 sm:space-y-1.5 z-10">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full gold-badge text-[9px] uppercase font-black tracking-widest">
                <Sparkles className="w-3 h-3 text-[#C5A059]" />
                <span>The Maverick Inner Circle</span>
              </div>
              <h3 className="font-display text-base sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                Unlock Private Fragrance Allocations
              </h3>
              <p className="text-[11px] sm:text-xs text-[#B8B2A7] font-normal leading-relaxed max-w-lg">
                Confidential drop notices before limited-run Middle Eastern batches and French niche imports sell out.
              </p>
            </div>

            {/* Newsletter Subscription Form */}
            <div className="w-full lg:w-auto z-10 shrink-0">
              <form onSubmit={handleSubscribe} className="w-full max-w-md mx-auto lg:mx-0">
                <div className="flex items-center rounded-xl sm:rounded-2xl overflow-hidden bg-[#09090C] border border-[#C5A059]/40 focus-within:border-[#C5A059] transition-colors p-1 gap-1.5 shadow-inner">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your VIP email"
                    required
                    className="w-full bg-transparent px-3 py-1.5 text-xs text-white placeholder-[#8F877B] focus:outline-none min-w-0"
                  />
                  <button
                    type="submit"
                    className="gold-button px-4 py-2 rounded-lg sm:rounded-xl flex items-center justify-center gap-1.5 text-[11px] font-black uppercase tracking-wider cursor-pointer shrink-0 shadow-sm"
                  >
                    <span>Join</span>
                    <Send className="w-3 h-3 text-[#0B0B0D]" />
                  </button>
                </div>
                {subscribed ? (
                  <p className="text-[10px] sm:text-xs text-[#C5A059] flex items-center justify-center lg:justify-start gap-1 font-bold mt-1.5 animate-in fade-in duration-200">
                    <Check className="w-3.5 h-3.5 text-[#C5A059]" /> Registered for VIP private allocations!
                  </p>
                ) : (
                  <div className="flex items-center justify-center lg:justify-start gap-3 text-[9px] text-[#A39C90] mt-1.5 font-medium">
                    <span>🔒 No spam</span>
                    <span>•</span>
                    <span>⚡ Early drop access</span>
                    <span>•</span>
                    <span>💎 Rare batches</span>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Footer Navigation Grid */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
        {/* Brand & Concierge Column (4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          <Link href="/" className="inline-block group cursor-pointer">
            <img
              src="/images/logo-dark.png"
              alt="The Scent Maverick"
              className="h-10 sm:h-12 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
            />
          </Link>

          <p className="text-xs text-[#C5A059] font-extrabold tracking-[0.25em] uppercase font-sans-brand">
            DROP JAWS. DROP PANTIES.
          </p>

          <p className="text-xs text-[#B8B2A7] leading-relaxed font-normal max-w-sm">
            Curating strictly 100% full-size collectible fragrance masterpieces.
            Beast-mode formulations crafted for the Indian climate.
          </p>

          {/* Concierge Contact Badges */}
          <div className="space-y-2.5 pt-2 text-xs font-semibold">
            <a
              href={`tel:${hotlineDigits}`}
              className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/10 hover:border-[#C5A059]/50 text-[#FAF6ED] hover:text-[#C5A059] transition-all group"
            >
              <div className="w-8 h-8 rounded-lg bg-[#C5A059]/15 flex items-center justify-center text-[#C5A059]">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-[#A39C90] uppercase tracking-wider block font-bold">
                  Direct Scent Concierge
                </span>
                <span>{hotline}</span>
              </div>
            </a>

            <a
              href="mailto:concierge@thescentmaverick.com"
              className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/10 hover:border-[#C5A059]/50 text-[#FAF6ED] hover:text-[#C5A059] transition-all group"
            >
              <div className="w-8 h-8 rounded-lg bg-[#C5A059]/15 flex items-center justify-center text-[#C5A059] group-hover:scale-105 transition-transform">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-[#A39C90] uppercase tracking-wider block font-bold">
                  Client Inquiries & Orders
                </span>
                <span className="text-xs font-semibold">concierge@thescentmaverick.com</span>
              </div>
            </a>
          </div>
        </div>

        {/* Collections Column (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          <h4 className="font-display text-xs font-extrabold uppercase tracking-[0.25em] text-white border-b border-white/10 pb-3">
            Olfactive Collections
          </h4>
          <ul className="space-y-2.5 text-xs text-[#B8B2A7] font-medium">
            <li>
              <Link href="/#catalog" className="hover:text-[#C5A059] transition-colors flex items-center justify-between group">
                <span>Middle Eastern Extrait & EDP</span>
                <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            </li>
            <li>
              <Link href="/#catalog" className="hover:text-[#C5A059] transition-colors flex items-center justify-between group">
                <span>French Niche Rare Drops</span>
                <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            </li>
            <li>
              <Link href="/#seasons" className="hover:text-[#C5A059] transition-colors flex items-center justify-between group">
                <span>Winter Royal Oud & Leather</span>
                <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            </li>
            <li>
              <Link href="/#seasons" className="hover:text-[#C5A059] transition-colors flex items-center justify-between group">
                <span>Summer Aquatic & Bergamot</span>
                <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#C5A059] transition-colors flex items-center justify-between group text-white">
                <span>The Maverick Manifesto (About)</span>
                <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            </li>
          </ul>
        </div>

        {/* Guarantees & Pillars Column (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          <h4 className="font-display text-xs font-extrabold uppercase tracking-[0.25em] text-white border-b border-white/10 pb-3">
            Maverick Assurance
          </h4>
          <ul className="space-y-3.5 text-xs text-[#B8B2A7] font-medium">
            <li className="flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-white block">100% Full-Size Sealed</span>
                <span className="text-[11px] text-[#A39C90]">Zero decants, zero testers, zero clones</span>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-white block">Express Temperature Air</span>
                <span className="text-[11px] text-[#A39C90]">24-48h dispatched across 28,000+ PIN codes</span>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Award className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-white block">Direct Scent Sourcing</span>
                <span className="text-[11px] text-[#A39C90]">Procured directly from Dubai & Paris</span>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-white block">256-Bit SSL Encrypted</span>
                <span className="text-[11px] text-[#A39C90]">Instant UPI, credit cards & Google OAuth</span>
              </div>
            </li>
          </ul>
        </div>

        {/* Editorial Notes Column (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <h4 className="font-display text-xs font-extrabold uppercase tracking-[0.25em] text-white border-b border-white/10 pb-3">
            Journal
          </h4>
          <ul className="space-y-2.5 text-xs text-[#B8B2A7] font-medium">
            <li>
              <Link href="/about" className="hover:text-[#C5A059] transition-colors block text-white">
                Our Brand Story
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#C5A059] transition-colors block">
                Oud Layering Secrets
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#C5A059] transition-colors block">
                Extrait vs. EDP Guide
              </Link>
            </li>
            <li>
              <Link href="/#reels" className="hover:text-[#C5A059] transition-colors block">
                Community Video Reviews
              </Link>
            </li>
            <li>
              <Link href="#top" className="hover:text-[#C5A059] transition-colors block">
                Back to Top ↑
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* 3. Express Shipping Coverage Ribbon */}
      <div className="border-t border-white/10 bg-[#060608] py-4 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-[#B8B2A7]">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#C5A059]" />
            <span className="text-neutral-300 font-semibold">Express Air Hubs:</span>
            <span>Mumbai · Delhi NCR · Bengaluru · Hyderabad · Dubai Logistics Center</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Average Dispatch Time: <strong className="text-white">Under 18 Hours</strong></span>
          </div>
        </div>
      </div>

      {/* 4. Bottom Legal, Payment Badges & Copyright */}
      <div className="border-t border-white/10 py-8 px-5 sm:px-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-xs text-[#B8B2A7]">
        <div>
          <p>© 2026 THE SCENT MAVERICK. All rights reserved.</p>
          <p className="text-[11px] text-[#A39C90] mt-0.5">
            Drop jaws. Drop panties.
          </p>
        </div>

        {/* Security & Verification Tags & Admin Portal */}
        <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          <span className="px-2.5 py-1 rounded-md bg-foreground/[0.04] border border-white/[0.08]">
            Instant UPI
          </span>
          <span className="px-2.5 py-1 rounded-md bg-foreground/[0.04] border border-white/[0.08]">
            RuPay & Visa
          </span>
          <span className="px-2.5 py-1 rounded-md bg-foreground/[0.04] border border-white/[0.08]">
            256-Bit SSL
          </span>
          <span className="px-2.5 py-1 rounded-md bg-foreground/[0.04] border border-white/[0.08]">
            100% Sealed
          </span>
          <Link
            href="/admin"
            className="px-2.5 py-1 rounded-md bg-[#C5A059]/15 text-[#C5A059] border border-[#C5A059]/40 hover:bg-[#C5A059] hover:text-[#0B0B0D] transition-colors"
          >
            🔒 Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  )
}
