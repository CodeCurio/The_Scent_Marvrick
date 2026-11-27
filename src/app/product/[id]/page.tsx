import React from 'react'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import {
  ChevronRight,
  ShieldCheck,
  PlaneTakeoff,
  Clock,
  Sparkles,
  Star,
  Check,
  ShoppingBag,
  MessageCircle,
  Award,
  Lock,
  ArrowLeft,
  Flame,
} from 'lucide-react'
import { PRODUCTS, Product, formatINR } from '@/data/fragrances'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import CartDrawer from '@/components/CartDrawer'
import OlfactoryPyramid from '@/components/OlfactoryPyramid'
import ScentPerformanceRadar from '@/components/ScentPerformanceRadar'
import ProductReviews from '@/components/ProductReviews'
import ProductBuyBox from '@/components/ProductBuyBox'

interface ProductPageProps {
  params: Promise<{
    id: string
  }>
}

export async function generateStaticParams() {
  return PRODUCTS.map((product) => ({
    id: product.id,
  }))
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params
  const product = PRODUCTS.find((p) => p.id === id)

  if (!product) {
    return {
      title: 'Product Not Found | The Scent Maverick',
    }
  }

  return {
    title: `${product.name} — ${product.house} | The Scent Maverick`,
    description: `${product.description} 100% full-size factory sealed bottle with free express air shipping across India.`,
    openGraph: {
      title: `${product.name} | The Scent Maverick`,
      description: product.description,
      images: [{ url: product.image }],
    },
  }
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = await params
  const product = PRODUCTS.find((p) => p.id === id)

  if (!product) {
    notFound()
  }

  // Related products from the same category or season
  const relatedProducts = PRODUCTS.filter(
    (p) => p.id !== product.id && (p.category === product.category || p.season === product.season)
  ).slice(0, 3)

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans-brand selection:bg-[#C8AD77]/30 selection:text-foreground">
      {/* Navigation */}
      <Navbar />

      {/* Main Container */}
      <main className="flex-1 max-w-[1500px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* ════════════ BREADCRUMBS ════════════ */}
        <nav className="flex items-center gap-2 text-xs text-muted-foreground pb-6 border-b border-[#C8AD77]/15 mb-8 overflow-x-auto no-scrollbar whitespace-nowrap">
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#C8AD77]/60 shrink-0" />
          <Link href="/shop" className="hover:text-foreground transition-colors">
            Vault Catalog
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#C8AD77]/60 shrink-0" />
          <span className="text-[#C8AD77] font-medium">{product.house}</span>
          <ChevronRight className="w-3.5 h-3.5 text-[#C8AD77]/60 shrink-0" />
          <span className="text-foreground font-bold truncate">{product.name}</span>
        </nav>

        {/* ════════════ HERO STAGE (GALLERY & BUY CONSOLE) ════════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* ── LEFT: LUXURY BOTTLE GALLERY (lg: 6 cols) ── */}
          <div className="lg:col-span-6 flex flex-col gap-5 sticky top-24">
            <div className="relative aspect-[3/4] max-h-[600px] w-full rounded-3xl bg-card dark:bg-gradient-to-b dark:from-[#1C1C24] dark:via-[#174947] dark:to-[#0E0E12] border border-[#C8AD77]/30 p-8 flex items-center justify-center shadow-xl dark:shadow-[0_25px_80px_rgba(0,0,0,0.9),0_0_40px_rgba(200, 173, 119,0.2)] overflow-hidden group">
              {/* Ambient Glow */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-[#C8AD77]/[0.08] blur-[120px] rounded-full pointer-events-none" />

              {/* Badges */}
              <div className="absolute top-5 left-5 z-20 flex flex-col gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full gold-badge text-[10px] uppercase font-black tracking-wider shadow-lg">
                  <Sparkles className="w-3 h-3 text-[#C8AD77]" />
                  <span>{product.badge}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card/90 dark:bg-black/70 backdrop-blur-md text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shadow">
                  <Check className="w-3 h-3" />
                  <span>100% Sealed Original</span>
                </span>
              </div>

              {/* Climate Season Pill */}
              <div className="absolute top-5 right-5 z-20 text-[10px] font-bold text-foreground bg-foreground/[0.08] backdrop-blur-md px-3 py-1 rounded-full border border-foreground/10 uppercase tracking-wider">
                {product.season} Edition
              </div>

              {/* Product Bottle Image */}
              <div className="relative w-full h-full flex items-center justify-center">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  priority
                  className="object-contain p-4 drop-shadow-[0_20px_40px_rgba(0,0,0,0.25)] dark:drop-shadow-[0_20px_40px_rgba(0,0,0,0.95)] transition-transform duration-700 group-hover:scale-105"
                />
              </div>

              {/* Authentication Stamp */}
              <div className="absolute bottom-5 inset-x-5 z-20 flex items-center justify-between text-xs bg-card/90 dark:bg-black/75 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-[#C8AD77]/20 text-foreground">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#C8AD77]" />
                  <span className="font-bold text-[11px]">Official Batch Verified</span>
                </div>
                <span className="text-[11px] text-[#C8AD77] font-extrabold">{product.size}</span>
              </div>
            </div>

            {/* 4 Trust Feature Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              {[
                { label: 'Full Size Only', sub: 'Sealed Box', icon: Award },
                { label: '24H Air Courier', sub: 'Free All-India', icon: PlaneTakeoff },
                { label: 'High Longevity', sub: 'Beast Mode', icon: Clock },
                { label: 'Official Sourced', sub: 'Dubai & Paris', icon: Lock },
              ].map((pill, i) => {
                const Icon = pill.icon
                return (
                  <div
                    key={i}
                    className="p-3 rounded-2xl bg-secondary border border-[#C8AD77]/20 space-y-1 shadow-sm"
                  >
                    <Icon className="w-4 h-4 text-[#C8AD77] mx-auto" />
                    <p className="text-[11px] font-bold text-foreground leading-tight">{pill.label}</p>
                    <p className="text-[9px] text-muted-foreground">{pill.sub}</p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* ── RIGHT: BUY CONSOLE & STORY (lg: 6 cols) ── */}
          <div className="lg:col-span-6 space-y-8">
            <ProductBuyBox product={product} />

            {/* Olfactory Notes Pyramid */}
            <OlfactoryPyramid
              topNotes={product.topNotes || product.notes.slice(0, 2)}
              heartNotes={product.heartNotes || product.notes.slice(2, 4)}
              baseNotes={product.baseNotes || (product.notes.length > 4 ? product.notes.slice(4, 6) : product.notes.slice(2, 4))}
              house={product.house}
            />

            {/* Performance Radar Metrics */}
            <ScentPerformanceRadar
              longevity={product.longevity || '14+ Hours (Beast Mode)'}
              sillage={product.sillage || '6-8 Feet Room Filling Trail'}
              occasion={product.occasion || 'Evening Luxury & Signature Everyday'}
              concentration={product.concentration || '25% Eau de Parfum'}
              origin={product.origin || 'Dubai / Paris'}
              rating={product.rating}
              reviewsCount={product.reviewsCount}
            />

            {/* Verified Collector Reviews */}
            <ProductReviews
              productName={product.name}
              rating={product.rating}
              reviewsCount={product.reviewsCount}
              reviews={product.reviews}
            />
          </div>
        </div>

        {/* ════════════ COMPLEMENTARY VAULT PAIRINGS ════════════ */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 pt-12 border-t border-[#C8AD77]/20 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[10px] uppercase font-extrabold tracking-[0.25em] text-[#C8AD77]">
                  <Flame className="w-3.5 h-3.5" />
                  <span>Curated Pairings</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground mt-1">
                  You May Also Admire
                </h3>
              </div>
              <Link
                href="/#catalog"
                className="text-xs font-bold text-[#C8AD77] hover:underline"
              >
                Browse All Masterpieces →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {relatedProducts.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/product/${rel.id}`}
                  className="p-5 rounded-3xl bg-secondary border border-[#C8AD77]/20 hover:border-[#C8AD77] transition-all hover:-translate-y-1.5 shadow-xl flex flex-col justify-between group"
                >
                  <div className="relative aspect-square w-full rounded-2xl bg-[#F5EEDB] p-4 flex items-center justify-center overflow-hidden mb-4 shadow-inner">
                    <Image
                      src={rel.image}
                      alt={rel.name}
                      fill
                      className="object-contain p-2 mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-2 left-2 text-[9px] font-bold uppercase gold-badge px-2 py-0.5 rounded-full">
                      {rel.badge}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-[#C8AD77] tracking-wider block">
                      {rel.house}
                    </span>
                    <h4 className="font-display text-base font-bold text-foreground group-hover:text-foreground transition-colors truncate">
                      {rel.name}
                    </h4>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-sm font-extrabold text-foreground">
                        {formatINR(rel.price)}
                      </span>
                      <span className="text-[10px] font-bold text-[#C8AD77] uppercase tracking-wider">
                        View Details →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Cart Drawer */}
      <CartDrawer />

      {/* Footer */}
      <Footer />
    </div>
  )
}
