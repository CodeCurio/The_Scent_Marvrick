'use client'

import React, { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ShieldCheck, FileText, Truck, RotateCcw, Lock } from 'lucide-react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import CartDrawer from '@/components/CartDrawer'
import AuthModal from '@/components/AuthModal'
import {
  PolicyPageConfig,
  INITIAL_POLICY_PAGES,
  getStoredPolicies,
} from '@/lib/services/storeService'

const ICON_MAP = {
  privacy: Lock,
  terms: FileText,
  returns: RotateCcw,
  shipping: Truck,
}

export default function PolicyPage() {
  const params = useParams()
  const slugParam = (params?.slug as string) || 'privacy'
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [policies, setPolicies] = useState<PolicyPageConfig[]>(INITIAL_POLICY_PAGES)

  useEffect(() => {
    const load = () => getStoredPolicies().then(setPolicies)
    load()
    window.addEventListener('tsm-cms-updated', load)
    return () => window.removeEventListener('tsm-cms-updated', load)
  }, [])

  const policy =
    policies.find((p) => p.slug === slugParam) || policies[0] || INITIAL_POLICY_PAGES[0]
  const Icon = ICON_MAP[policy.slug] || ShieldCheck

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar onOpenAuth={() => setIsAuthOpen(true)} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DFD3] dark:border-[#2D615C] pb-6">
          <div className="space-y-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A88846] dark:text-[#C8AD77] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Storefront</span>
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#103D3C] text-[#C8AD77] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-foreground">
                  {policy.title}
                </h1>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Last Updated: {policy.lastUpdated} · Luxsiva Scentura LLP
                </p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl pt-1">
              {policy.subtitle}
            </p>
          </div>
        </div>

        {/* Policy Navigation Pills */}
        <div className="flex flex-wrap gap-2">
          {policies.map((p) => (
            <Link
              key={p.slug}
              href={`/policies/${p.slug}`}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                p.slug === policy.slug
                  ? 'bg-[#103D3C] text-[#F7F2E7] shadow-xs'
                  : 'bg-card border border-[#E5DFD3] dark:border-[#2D615C] text-foreground hover:border-[#C8AD77]'
              }`}
            >
              {p.title}
            </Link>
          ))}
        </div>

        {/* Rendered Policy Content */}
        <div className="p-6 sm:p-10 rounded-3xl bg-card border border-[#E5DFD3] dark:border-[#2D615C] shadow-sm space-y-4">
          {policy.content.split('\n').map((line, i) =>
            line.trim() ? (
              <p
                key={i}
                className={`text-sm leading-relaxed ${
                  /^\d+\./.test(line.trim())
                    ? 'font-bold text-foreground pt-2'
                    : 'text-muted-foreground'
                }`}
              >
                {line}
              </p>
            ) : (
              <div key={i} className="h-1" />
            )
          )}
        </div>
      </main>

      <Footer />
      <CartDrawer />
      {isAuthOpen && <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />}
    </div>
  )
}
