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
    <footer className="border-t border-[#38605A] bg-[#103D3C] text-[#F7F2E7] relative overflow-hidden">
      {/* Subtle Ambient Glows */}
      <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full bg-[#1D8280]/15 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 rounded-full bg-[#C8AD77]/10 blur-[120px] pointer-events-none" />

      {/* 1. Compact Luxury VIP Invitation Banner */}
      <div className="border-b border-[#38605A]/80">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-9">
          <div className="rounded-2xl sm:rounded-3xl p-4 sm:p-7 lg:p-8 bg-gradient-to-r from-[#174947] via-[#1A5351] to-[#174947] border border-[#38605A] relative overflow-hidden shadow-xl flex flex-col lg:flex-row items-center justify-between gap-4 lg:gap-8">
            {/* Ambient brass glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#C8AD77]/10 blur-3xl pointer-events-none" />

            <div className="text-center lg:text-left space-y-1 sm:space-y-1.5 z-10">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#103D3C]/90 text-[#F0E2C8] border border-[#C8AD77]/50 text-[9px] uppercase font-black tracking-widest">
                <Sparkles className="w-3 h-3 text-[#C8AD77]" />
                <span>The Maverick Inner Circle</span>
              </div>
              <h3 className="font-display text-base sm:text-2xl lg:text-3xl font-extrabold text-[#F7F2E7] tracking-tight">
                Unlock Private Fragrance Allocations
              </h3>
              <p className="text-[11px] sm:text-xs text-[#CAD8D5] font-normal leading-relaxed max-w-lg">
                Confidential drop notices before limited-run Middle Eastern batches and French niche imports sell out.
              </p>
            </div>

            {/* Newsletter Subscription Form */}
            <div className="w-full lg:w-auto z-10 shrink-0">
              <form onSubmit={handleSubscribe} className="w-full max-w-md mx-auto lg:mx-0">
                <div className="flex items-center rounded-xl sm:rounded-2xl overflow-hidden bg-[#103D3C] border border-[#38605A] focus-within:border-[#C8AD77] transition-colors p-1 gap-1.5 shadow-inner">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your VIP email"
                    required
                    className="w-full bg-transparent px-3 py-1.5 text-xs text-[#F7F2E7] placeholder-[#CAD8D5]/60 focus:outline-none min-w-0"
                  />
                  <button
                    type="submit"
                    className="gold-button px-4 py-2 rounded-lg sm:rounded-xl flex items-center justify-center gap-1.5 text-[11px] font-black uppercase tracking-wider cursor-pointer shrink-0 shadow-sm"
                  >
                    <span>Join</span>
                    <Send className="w-3 h-3 text-[#103D3C]" />
                  </button>
                </div>
                {subscribed ? (
                  <p className="text-[10px] sm:text-xs text-[#C8AD77] flex items-center justify-center lg:justify-start gap-1 font-bold mt-1.5 animate-in fade-in duration-200">
                    <Check className="w-3.5 h-3.5 text-[#C8AD77]" /> Registered for VIP private allocations!
                  </p>
                ) : (
                  <div className="flex items-center justify-center lg:justify-start gap-3 text-[9px] text-[#CAD8D5]/80 mt-1.5 font-medium">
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

      {/* 2. Main Footer Navigation Grid (Matches User Deep Teal & Brass Design) */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
        {/* Brand & Concierge Column (4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          <Link href="/" className="inline-block group cursor-pointer">
            <img
              src={settings.logoDarkUrl || '/images/logo-dark.png'}
              alt="The Scent Maverick"
              className="h-10 sm:h-12 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
            />
          </Link>

          <p className="text-xs text-[#C8AD77] font-extrabold tracking-[0.25em] uppercase font-sans-brand">
            DROP JAWS. DROP PANTIES.
          </p>

          <p className="text-xs text-[#CAD8D5] leading-relaxed font-normal max-w-sm">
            Curating strictly 100% full-size collectible fragrance masterpieces.
            Beast-mode formulations crafted for the Indian climate.
          </p>

          {/* Concierge Contact Badges in Brand Teal #1D8280 */}
          <div className="space-y-2.5 pt-2 text-xs font-semibold">
            <a
              href={`tel:${hotlineDigits}`}
              className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#1D8280] border border-[#1D8280] text-[#F7F2E7] hover:brightness-110 active:scale-[0.98] transition-all shadow-md group"
            >
              <div className="w-8 h-8 rounded-xl bg-black/20 flex items-center justify-center text-[#C8AD77] shrink-0">
                <Phone className="w-4 h-4 text-[#C8AD77]" />
              </div>
              <div>
                <span className="text-[10px] text-[#CAD8D5] uppercase tracking-wider block font-bold">
                  Direct Scent Concierge
                </span>
                <span className="text-xs font-bold text-[#F7F2E7]">{hotline}</span>
              </div>
            </a>

            <a
              href="mailto:concierge@thescentmaverick.com"
              className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#1D8280] border border-[#1D8280] text-[#F7F2E7] hover:brightness-110 active:scale-[0.98] transition-all shadow-md group"
            >
              <div className="w-8 h-8 rounded-xl bg-black/20 flex items-center justify-center text-[#C8AD77] shrink-0">
                <Mail className="w-4 h-4 text-[#C8AD77]" />
              </div>
              <div>
                <span className="text-[10px] text-[#CAD8D5] uppercase tracking-wider block font-bold">
                  Client Inquiries & Orders
                </span>
                <span className="text-xs font-bold text-[#F7F2E7]">Private VIP Concierge Desk</span>
              </div>
            </a>
          </div>
        </div>

        {/* Collections Column (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          <h4 className="font-display text-xs font-extrabold uppercase tracking-[0.25em] text-[#C8AD77] border-b border-[#38605A] pb-3">
            Olfactive Collections
          </h4>
          <ul className="space-y-2.5 text-xs text-[#CAD8D5] font-medium">
            <li>
              <Link href="/shop?category=middle-eastern" className="hover:text-[#C8AD77] transition-colors flex items-center justify-between group">
                <span>Middle Eastern Extrait & EDP</span>
                <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-[#C8AD77]" />
              </Link>
            </li>
            <li>
              <Link href="/shop?category=french-niche" className="hover:text-[#C8AD77] transition-colors flex items-center justify-between group">
                <span>French Niche Rare Drops</span>
                <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-[#C8AD77]" />
              </Link>
            </li>
            <li>
              <Link href="/shop?q=leather" className="hover:text-[#C8AD77] transition-colors flex items-center justify-between group">
                <span>Winter Royal Oud & Leather</span>
                <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-[#C8AD77]" />
              </Link>
            </li>
            <li>
              <Link href="/shop?q=aquatic" className="hover:text-[#C8AD77] transition-colors flex items-center justify-between group">
                <span>Summer Aquatic & Bergamot</span>
                <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-[#C8AD77]" />
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#C8AD77] transition-colors flex items-center justify-between group text-[#F7F2E7]">
                <span>The Maverick Manifesto (About)</span>
                <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-[#C8AD77]" />
              </Link>
            </li>
          </ul>
        </div>

        {/* Guarantees & Pillars Column (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          <h4 className="font-display text-xs font-extrabold uppercase tracking-[0.25em] text-[#C8AD77] border-b border-[#38605A] pb-3">
            Maverick Assurance
          </h4>
          <ul className="space-y-3.5 text-xs text-[#CAD8D5] font-medium">
            <li className="flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[#C8AD77] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#F7F2E7] block">100% Full-Size Sealed</span>
                <span className="text-[11px] text-[#CAD8D5]/80">Zero decants, zero testers, zero clones</span>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-[#C8AD77] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#F7F2E7] block">Express Temperature Air</span>
                <span className="text-[11px] text-[#CAD8D5]/80">24-48h dispatched across 28,000+ PIN codes</span>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Award className="w-4 h-4 text-[#C8AD77] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#F7F2E7] block">Direct Scent Sourcing</span>
                <span className="text-[11px] text-[#CAD8D5]/80">Procured directly from Dubai & Paris</span>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-[#C8AD77] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#F7F2E7] block">256-Bit SSL Encrypted</span>
                <span className="text-[11px] text-[#CAD8D5]/80">Instant UPI, credit cards & Google OAuth</span>
              </div>
            </li>
          </ul>
        </div>

        {/* Journal Column (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <h4 className="font-display text-xs font-extrabold uppercase tracking-[0.25em] text-[#C8AD77] border-b border-[#38605A] pb-3">
            Journal
          </h4>
          <ul className="space-y-2.5 text-xs text-[#CAD8D5] font-medium">
            <li>
              <Link href="/about" className="hover:text-[#C8AD77] transition-colors block text-[#F7F2E7]">
                Our Brand Story
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#C8AD77] transition-colors block">
                Oud Layering Secrets
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#C8AD77] transition-colors block">
                Extrait vs. EDP Guide
              </Link>
            </li>
            <li>
              <Link href="/#reels" className="hover:text-[#C8AD77] transition-colors block">
                Community Video Reviews
              </Link>
            </li>
            <li>
              <Link href="#top" className="hover:text-[#C8AD77] transition-colors block">
                Back to Top ↑
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* 3. Express Shipping Coverage Ribbon */}
      <div className="border-t border-[#38605A] bg-[#0C2E2D] py-4 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-[#CAD8D5]">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#C8AD77]" />
            <span className="text-[#F7F2E7] font-semibold">Express Air Hubs:</span>
            <span>Mumbai · Delhi NCR · Bengaluru · Hyderabad · Dubai Logistics Center</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-[#C8AD77]" />
            <span>Average Dispatch Time: <strong className="text-[#F7F2E7]">Under 18 Hours</strong></span>
          </div>
        </div>
      </div>

      {/* 4. Bottom Legal, Payment Badges & Copyright */}
      <div className="border-t border-[#38605A] py-8 px-5 sm:px-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-xs text-[#CAD8D5]">
        <div>
          <p>© 2026 THE SCENT MAVERICK. All rights reserved.</p>
          <p className="text-[11px] text-[#CAD8D5]/70 mt-0.5">
            Drop jaws. Drop panties.
          </p>
        </div>

        {/* Security & Verification Tags, Policy Pages & Admin Portal */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 text-[10px] font-bold uppercase tracking-wider text-[#CAD8D5]">
          <Link href="/policies/privacy" className="hover:text-[#C8AD77] transition-colors px-1.5">
            Privacy
          </Link>
          <Link href="/policies/terms" className="hover:text-[#C8AD77] transition-colors px-1.5">
            Terms
          </Link>
          <Link href="/policies/returns" className="hover:text-[#C8AD77] transition-colors px-1.5">
            Returns
          </Link>
          <Link href="/policies/shipping" className="hover:text-[#C8AD77] transition-colors px-1.5">
            Shipping
          </Link>
          <span className="px-2.5 py-1 rounded-md bg-[#174947] border border-[#38605A]">
            Instant UPI
          </span>
          <span className="px-2.5 py-1 rounded-md bg-[#174947] border border-[#38605A]">
            256-Bit SSL
          </span>
          <Link
            href="/admin"
            className="px-2.5 py-1 rounded-md bg-[#C8AD77]/15 text-[#C8AD77] border border-[#C8AD77]/40 hover:bg-[#C8AD77] hover:text-[#103D3C] transition-colors"
          >
            🔒 Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  )
}
