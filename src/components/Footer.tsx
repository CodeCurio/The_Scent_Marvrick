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
  MessageCircle,
  Globe,
} from 'lucide-react'
import {
  getStoredSettings,
  DEFAULT_STORE_SETTINGS,
  StoreSettings,
  createStoredInquiry,
  normalizeSocialUrl,
} from '@/lib/services/storeService'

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
    <footer className="border-t border-[#36291E] bg-[#140E0A] text-[#F6F0E6] relative overflow-hidden">
      {/* Subtle Ambient Glows */}
      <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full bg-[#C8AD77]/8 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 rounded-full bg-[#8C6D3F]/10 blur-[120px] pointer-events-none" />

      {/* 1. Compact Luxury VIP Invitation Banner */}
      <div className="border-b border-[#36291E]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-6 sm:py-9">
          <div className="rounded-xl p-5 sm:p-7 lg:p-8 bg-gradient-to-r from-[#1D150F] via-[#241A12] to-[#1D150F] border border-[#36291E] relative overflow-hidden shadow-xl flex flex-col lg:flex-row items-center justify-between gap-4 lg:gap-8">
            {/* Ambient brass glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#C8AD77]/8 blur-3xl pointer-events-none" />

            <div className="text-center lg:text-left space-y-1 sm:space-y-1.5 z-10">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-[#140E0A]/90 text-[#F0E2C8] border border-[#C8AD77]/45 text-[9px] uppercase font-semibold tracking-[0.2em]">
                <Sparkles className="w-3 h-3 text-[#C8AD77]" />
                <span>The Maverick Inner Circle</span>
              </div>
              <h3 className="font-display text-lg sm:text-2xl lg:text-3xl font-semibold text-[#F6F0E6] tracking-tight">
                Unlock Private Fragrance Allocations
              </h3>
              <p className="text-[11px] sm:text-xs text-[#B9AB99] font-normal leading-relaxed max-w-lg">
                Confidential drop notices before limited-run Middle Eastern batches and French niche imports sell out.
              </p>
            </div>

            {/* Newsletter Subscription Form */}
            <div className="w-full lg:w-auto z-10 shrink-0">
              <form onSubmit={handleSubscribe} className="w-full max-w-md mx-auto lg:mx-0">
                <div className="flex items-center rounded-lg overflow-hidden bg-[#140E0A] border border-[#36291E] focus-within:border-[#C8AD77] transition-colors p-1 gap-1.5 shadow-inner">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your VIP email"
                    required
                    className="w-full bg-transparent px-3 py-1.5 text-xs text-[#F6F0E6] placeholder-[#B9AB99]/60 focus:outline-none min-w-0"
                  />
                  <button
                    type="submit"
                    className="gold-button px-4 py-2 rounded-sm flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] cursor-pointer shrink-0"
                  >
                    <span>Join</span>
                    <Send className="w-3 h-3 text-[#16100C]" />
                  </button>
                </div>
                {subscribed ? (
                  <p className="text-[10px] sm:text-xs text-[#C8AD77] flex items-center justify-center lg:justify-start gap-1 font-bold mt-1.5 animate-in fade-in duration-200">
                    <Check className="w-3.5 h-3.5 text-[#C8AD77]" /> Registered for VIP private allocations!
                  </p>
                ) : (
                  <div className="flex items-center justify-center lg:justify-start gap-3 text-[9px] text-[#B9AB99]/80 mt-1.5 font-medium">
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
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 lg:py-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
        {/* Brand & Concierge Column (4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          <Link href="/" className="inline-block group cursor-pointer">
            <img
              src={settings.logoDarkUrl || '/images/logo-dark.png'}
              alt="The Scent Maverick"
              className="h-10 sm:h-12 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
            />
          </Link>

          <p className="text-xs text-[#C8AD77] font-semibold tracking-[0.24em] uppercase font-sans-brand">
            SMELL DIFFERENT. BE UNFORGETTABLE.
          </p>

          <p className="text-xs text-[#B9AB99] leading-relaxed font-normal max-w-sm">
            Curating strictly 100% full-size collectible fragrance masterpieces.
            High-performance formulations crafted for the Indian climate.
          </p>

          {/* Concierge Contact Cards */}
          <div className="space-y-2.5 pt-2 text-xs font-semibold">
            <a
              href={`tel:${hotlineDigits}`}
              className="flex items-center gap-3 p-3.5 rounded-xl bg-[#1D150F] border border-[#36291E] hover:border-[#C8AD77]/60 text-[#F6F0E6] transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-[#2A1E15] flex items-center justify-center text-[#C8AD77] shrink-0">
                <Phone className="w-4 h-4 text-[#C8AD77]" />
              </div>
              <div>
                <span className="text-[10px] text-[#B9AB99] uppercase tracking-wider block font-semibold">
                  Direct Scent Concierge
                </span>
                <span className="text-xs font-bold text-[#F6F0E6]">{hotline}</span>
              </div>
            </a>

            <a
              href={`mailto:${settings.conciergeEmail || DEFAULT_STORE_SETTINGS.conciergeEmail}`}
              className="flex items-center gap-3 p-3.5 rounded-xl bg-[#1D150F] border border-[#36291E] hover:border-[#C8AD77]/60 text-[#F6F0E6] transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-[#2A1E15] flex items-center justify-center text-[#C8AD77] shrink-0">
                <Mail className="w-4 h-4 text-[#C8AD77]" />
              </div>
              <div>
                <span className="text-[10px] text-[#B9AB99] uppercase tracking-wider block font-semibold">
                  Client Inquiries & Orders
                </span>
                <span className="text-xs font-bold text-[#F6F0E6]">
                  {settings.conciergeEmail || 'Private VIP Concierge Desk'}
                </span>
              </div>
            </a>
          </div>

          {/* Live Social Media Handles from Admin Settings */}
          {(() => {
            const socialItems = [
              {
                label: 'Instagram',
                href: normalizeSocialUrl(settings.socialInstagram, 'instagram'),
                handle: settings.socialInstagram,
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                ),
              },
              {
                label: 'YouTube',
                href: normalizeSocialUrl(settings.socialYouTube, 'youtube'),
                handle: settings.socialYouTube,
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
                  </svg>
                ),
              },
              {
                label: 'Facebook',
                href: normalizeSocialUrl(settings.socialFacebook, 'facebook'),
                handle: settings.socialFacebook,
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                ),
              },
              {
                label: 'WhatsApp',
                href: normalizeSocialUrl(settings.socialWhatsapp, 'whatsapp'),
                handle: settings.socialWhatsapp,
                icon: <MessageCircle className="w-3.5 h-3.5" />,
              },
              {
                label: 'X',
                href: normalizeSocialUrl(settings.socialTwitter, 'twitter'),
                handle: settings.socialTwitter,
                icon: <Globe className="w-3.5 h-3.5" />,
              },
            ].filter((s) => !!s.href)

            if (socialItems.length === 0) return null

            return (
              <div className="pt-2 space-y-2">
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#C8AD77] font-extrabold block">
                  Follow Our Fragrance Vault
                </span>
                <div className="flex flex-wrap gap-2">
                  {socialItems.map((s) => (
                    <a
                      key={s.label}
                      href={s.href!}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={s.handle || s.label}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#1D150F] border border-[#36291E] hover:border-[#C8AD77] text-[#F6F0E6] hover:text-[#C8AD77] text-[11px] font-semibold transition-colors"
                    >
                      {s.icon}
                      <span>{s.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            )
          })()}
        </div>

        {/* Collections Column (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          <h4 className="font-display text-xs font-semibold uppercase tracking-[0.25em] text-[#C8AD77] border-b border-[#36291E] pb-3">
            Olfactive Collections
          </h4>
          <ul className="space-y-2.5 text-xs text-[#B9AB99] font-medium">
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
              <Link href="/about" className="hover:text-[#C8AD77] transition-colors flex items-center justify-between group text-[#F6F0E6]">
                <span>The Maverick Manifesto (About)</span>
                <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-[#C8AD77]" />
              </Link>
            </li>
          </ul>
        </div>

        {/* Guarantees & Pillars Column (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          <h4 className="font-display text-xs font-semibold uppercase tracking-[0.25em] text-[#C8AD77] border-b border-[#36291E] pb-3">
            Maverick Assurance
          </h4>
          <ul className="space-y-3.5 text-xs text-[#B9AB99] font-medium">
            <li className="flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[#C8AD77] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#F6F0E6] block">100% Full-Size Sealed</span>
                <span className="text-[11px] text-[#B9AB99]/80">Zero decants, zero testers, zero clones</span>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-[#C8AD77] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#F6F0E6] block">Express Temperature Air</span>
                <span className="text-[11px] text-[#B9AB99]/80">24-48h dispatched across 28,000+ PIN codes</span>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Award className="w-4 h-4 text-[#C8AD77] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#F6F0E6] block">Direct Scent Sourcing</span>
                <span className="text-[11px] text-[#B9AB99]/80">Procured directly from Dubai & Paris</span>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-[#C8AD77] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#F6F0E6] block">256-Bit SSL Encrypted</span>
                <span className="text-[11px] text-[#B9AB99]/80">Instant UPI, credit cards & Google OAuth</span>
              </div>
            </li>
          </ul>
        </div>

        {/* Journal Column (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <h4 className="font-display text-xs font-semibold uppercase tracking-[0.25em] text-[#C8AD77] border-b border-[#36291E] pb-3">
            Journal
          </h4>
          <ul className="space-y-2.5 text-xs text-[#B9AB99] font-medium">
            <li>
              <Link href="/about" className="hover:text-[#C8AD77] transition-colors block text-[#F6F0E6]">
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
      <div className="border-t border-[#36291E] bg-[#0F0A07] py-4 px-5 sm:px-8">
        <div className="max-w-[1440px] mx-auto px-0 lg:px-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[#B9AB99]">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#C8AD77]" />
            <span className="text-[#F6F0E6] font-semibold">Express Air Hubs:</span>
            <span>Mumbai · Delhi NCR · Bengaluru · Hyderabad · Dubai Logistics Center</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-[#C8AD77]" />
            <span>Average Dispatch Time: <strong className="text-[#F6F0E6]">Under 18 Hours</strong></span>
          </div>
        </div>
      </div>

      {/* 4. Bottom Legal, Payment Badges & Copyright */}
      <div className="border-t border-[#36291E] py-8 px-5 sm:px-8 max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-xs text-[#B9AB99]">
        <div>
          <p>© 2026 THE SCENT MAVERICK. All rights reserved.</p>
          <p className="text-[11px] text-[#B9AB99]/70 mt-0.5">
            Smell different. Be unforgettable.
          </p>
        </div>

        {/* Security & Verification Tags, Policy Pages & Admin Portal */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#B9AB99]">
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
          <span className="px-2.5 py-1 rounded-sm bg-[#1D150F] border border-[#36291E]">
            Instant UPI
          </span>
          <span className="px-2.5 py-1 rounded-sm bg-[#1D150F] border border-[#36291E]">
            256-Bit SSL
          </span>
          <Link
            href="/admin"
            className="px-2.5 py-1 rounded-sm bg-[#C8AD77]/15 text-[#C8AD77] border border-[#C8AD77]/40 hover:bg-[#C8AD77] hover:text-[#16100C] transition-colors"
          >
            🔒 Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  )
}
