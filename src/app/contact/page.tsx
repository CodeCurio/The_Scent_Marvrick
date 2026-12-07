'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  Sparkles,
  Send,
  Check,
  MessageSquare,
  ArrowRight,
} from 'lucide-react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import CartDrawer from '@/components/CartDrawer'
import AuthModal from '@/components/AuthModal'
import { createStoredInquiry } from '@/lib/services/storeService'

export default function ContactPage() {
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    interest: 'General Concierge Inquiry',
    message: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.email || !formData.message) return

    const timestamp = Date.now().toString(36).toUpperCase()
    const random = Math.random().toString(36).slice(2, 6).toUpperCase()
    const inqId = `INQ-${timestamp}-${random}`
    const now = new Date()
    const dateFormatted = now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

    try {
      await createStoredInquiry({
        id: inqId,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        topic: formData.interest,
        message: formData.message.trim(),
        date: dateFormatted,
        status: 'New',
      })
    } catch (err) {
      console.error('Error submitting inquiry:', err)
    }

    setSubmitted(true)
    setTimeout(() => {
      setSubmitted(false)
      setFormData({
        name: '',
        email: '',
        phone: '',
        interest: 'General Concierge Inquiry',
        message: '',
      })
    }, 4000)
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans-brand selection:bg-[#C8AD77]/30 selection:text-foreground">
      {/* Navigation */}
      <Navbar onOpenAuth={() => setIsAuthOpen(true)} />

      <main className="flex-1">
        {/* ── 1. CINEMATIC CONTACT HERO ── */}
        <section className="relative py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto text-center">
          {/* Ambient Gold Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[#C8AD77]/10 blur-[130px] pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full gold-badge text-[11px] uppercase font-bold tracking-[0.3em]">
              <Sparkles className="w-3.5 h-3.5 text-[#C8AD77]" />
              <span>Direct Scent Concierge</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold text-foreground tracking-tight">
              Connect With Our Fragrance Curators
            </h1>

            <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto font-normal leading-relaxed">
              Have questions about batch formulations, scent longevity in your climate, or tracking your express shipment? Our private concierge is at your command.
            </p>
          </div>
        </section>

        {/* ── 2. MAIN CONTACT SECTION: INFO TILES + FORM ── */}
        <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pb-20 lg:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            {/* LEFT 5 COLS: Direct Concierge Touchpoints */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Direct Phone Concierge */}
              <a
                href="tel:+918858984994"
                className="group block p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-[#16151C] via-[#131217] to-[#0E0E12] border border-[#C8AD77]/25 hover:border-[#C8AD77] shadow-xl hover:shadow-[0_20px_45px_rgba(0,0,0,0.8),0_0_25px_rgba(200, 173, 119,0.15)] transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#C8AD77]/15 border border-primary/35 flex items-center justify-center text-[#C8AD77] group-hover:scale-110 group-hover:bg-[#C8AD77] group-hover:text-[#103D3C] transition-all shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-[0.25em] text-[#C8AD77] font-extrabold block">
                      Direct Voice & WhatsApp Line
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                      +91 8858984994
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Instant consultation on scent notes, batch availability, and express orders.
                    </p>
                  </div>
                </div>
              </a>

              {/* Email Support Tile */}
              <a
                href="mailto:concierge@thescentmaverick.com"
                className="group block p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-[#16151C] via-[#131217] to-[#0E0E12] border border-[#C8AD77]/25 hover:border-[#C8AD77] shadow-xl hover:shadow-[0_20px_45px_rgba(0,0,0,0.8),0_0_25px_rgba(200, 173, 119,0.15)] transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#C8AD77]/15 border border-primary/35 flex items-center justify-center text-[#C8AD77] group-hover:scale-110 group-hover:bg-[#C8AD77] group-hover:text-[#103D3C] transition-all shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-[0.25em] text-[#C8AD77] font-extrabold block">
                      VIP Allocations & Support
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                      concierge@thescentmaverick.com
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Dedicated priority response guaranteed within 2 business hours.
                    </p>
                  </div>
                </div>
              </a>

              {/* Dispatch & Authenticity Assurance */}
              <div className="p-6 sm:p-7 rounded-3xl bg-card border border-[#E5DFD3] dark:bg-[#111116] dark:border-white/[0.08] space-y-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-foreground/[0.04] border border-[#C8AD77]/30 flex items-center justify-center text-[#C8AD77]">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-foreground">
                      100% Sealed Vault Guarantee
                    </h4>
                    <p className="text-[11px] text-muted-foreground">
                      Every bottle ships directly in authentic sealed cellophane with batch codes.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2 border-t border-[#E5DFD3] dark:border-white/[0.06]">
                  <div className="w-10 h-10 rounded-xl bg-foreground/[0.04] border border-[#C8AD77]/30 flex items-center justify-center text-[#C8AD77]">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-foreground">
                      Hours of Operation
                    </h4>
                    <p className="text-[11px] text-muted-foreground">
                      Monday – Saturday: 10:00 AM – 9:00 PM IST
                    </p>
                  </div>
                </div>
              </div>

            </div>

            {/* RIGHT 7 COLS: Interactive Consultation & Message Form */}
            <div className="lg:col-span-7 bg-gradient-to-b from-[#15151B] to-[#101014] rounded-3xl p-6 sm:p-10 border border-[#C8AD77]/30 shadow-2xl relative overflow-hidden">
              <div className="space-y-2 mb-8">
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#C8AD77] font-extrabold block">
                  Confidential Message
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
                  Send a Concierge Inquiry
                </h2>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Fill in your details below and our master fragrance advisor will get back to you promptly.
                </p>
              </div>

              {submitted ? (
                <div className="p-8 rounded-2xl bg-[#C8AD77]/10 border border-[#C8AD77]/40 text-center space-y-3 animate-in fade-in zoom-in duration-300">
                  <div className="w-14 h-14 rounded-full bg-[#C8AD77] text-[#103D3C] flex items-center justify-center mx-auto shadow-lg shadow-[#C8AD77]/30">
                    <Check className="w-7 h-7" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-foreground">
                    Inquiry Received
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
                    Thank you, <span className="text-[#C8AD77] font-bold">{formData.name}</span>. A luxury scent advisor will connect with you shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Full Name */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] uppercase tracking-wider font-bold text-[#C8AD77] block">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Rahul Sharma"
                        className="w-full bg-secondary/70 border border-[#E5DFD3] dark:border-white/[0.1] focus:border-[#C8AD77] rounded-xl px-4 py-3 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-colors"
                      />
                    </div>

                    {/* Email */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] uppercase tracking-wider font-bold text-[#C8AD77] block">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="rahul@example.com"
                        className="w-full bg-secondary/70 border border-[#E5DFD3] dark:border-white/[0.1] focus:border-[#C8AD77] rounded-xl px-4 py-3 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Phone Number */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] uppercase tracking-wider font-bold text-[#C8AD77] block">
                        Phone Number (WhatsApp) *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full bg-secondary/70 border border-[#E5DFD3] dark:border-white/[0.1] focus:border-[#C8AD77] rounded-xl px-4 py-3 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-colors"
                      />
                    </div>

                    {/* Area of Interest */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] uppercase tracking-wider font-bold text-[#C8AD77] block">
                        Inquiry Topic
                      </label>
                      <select
                        value={formData.interest}
                        onChange={(e) => setFormData({ ...formData, interest: e.target.value })}
                        className="w-full bg-secondary/70 border border-[#E5DFD3] dark:border-white/[0.1] focus:border-[#C8AD77] rounded-xl px-4 py-3 text-xs text-foreground focus:outline-none transition-colors cursor-pointer"
                      >
                        <option value="General Concierge Inquiry" className="bg-card text-foreground">General Concierge Inquiry</option>
                        <option value="Scent Recommendation / Note Advice" className="bg-card text-foreground">Scent Recommendation / Note Advice</option>
                        <option value="Order & Express Dispatch Status" className="bg-card text-foreground">Order &amp; Express Dispatch Status</option>
                        <option value="Private Rare Batch Allocation" className="bg-card text-foreground">Private Rare Batch Allocation</option>
                      </select>
                    </div>
                  </div>

                  {/* Message */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] uppercase tracking-wider font-bold text-[#C8AD77] block">
                      Your Message or Fragrance Preferences *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Tell us what you're looking for, favorite notes (e.g. oud, vanilla, bergamot), or ask a question..."
                      className="w-full bg-secondary/70 border border-[#E5DFD3] dark:border-white/[0.1] focus:border-[#C8AD77] rounded-xl px-4 py-3 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-colors resize-none"
                    />
                  </div>

                  {/* Submit CTA */}
                  <button
                    type="submit"
                    className="gold-button w-full py-3.5 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#C8AD77]/25 hover:scale-[1.01] transition-transform"
                  >
                    <span>Submit Inquiry to Concierge</span>
                    <Send className="w-4 h-4 text-[#103D3C]" />
                  </button>
                </form>
              )}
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
