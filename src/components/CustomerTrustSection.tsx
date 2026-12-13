'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ShieldCheck,
  PackageCheck,
  HeartHandshake,
  Droplets,
  Truck,
  Sparkles,
  Star,
  BadgeCheck,
} from 'lucide-react'

const PROMISES = [
  {
    icon: ShieldCheck,
    title: '100% Authentic',
    sub: 'Batch-Code Verified',
  },
  {
    icon: PackageCheck,
    title: 'Factory Sealed',
    sub: 'Original Brand Box',
  },
  {
    icon: Droplets,
    title: '30%+ Oil Strength',
    sub: 'Built for Indian Heat',
  },
  {
    icon: HeartHandshake,
    title: 'Gentle on Skin',
    sub: 'IFRA Compliant',
  },
  {
    icon: Truck,
    title: 'Insured Express',
    sub: 'Pan-India Shipping',
  },
  {
    icon: Sparkles,
    title: 'Cruelty Free',
    sub: 'Ethically Sourced',
  },
]

const VERIFIED_REVIEWS = [
  {
    id: 'rev-1',
    productId: 'nocturno-elixir',
    productName: 'Nocturno Pour Homme Elixir',
    size: '100ML',
    image: '/images/products/nocturno.webp',
    headline: 'Lasts Easily 14+ Hours',
    quote:
      'Wore this to a wedding in Delhi heat and people were still asking what perfume I was wearing at midnight. Packaging was 100% sealed with intact batch code.',
    author: 'Arjun Malhotra',
    city: 'New Delhi',
    rating: 5,
  },
  {
    id: 'rev-2',
    productId: '9pm-edp',
    productName: '9 PM Eau de Parfum',
    size: '100ML',
    image: '/images/products/9pm.webp',
    headline: 'Best Date-Night Complement Magnet',
    quote:
      'Sweet vanilla and apple opening without feeling synthetic. Two sprays on clothes stay till the next morning. Super fast delivery to Mumbai.',
    author: 'Rohan Kulkarni',
    city: 'Mumbai',
    rating: 5,
  },
  {
    id: 'rev-3',
    productId: 'oud-and-roses',
    productName: 'Oud & Roses Eau de Parfum',
    size: '60ML',
    image: '/images/products/oud-roses.webp',
    headline: 'Rich Taif Rose & Smooth Oud',
    quote:
      'Usually oud feels too sharp for me, but this blend is creamy, floral, and super classy for office and festive evenings.',
    author: 'Ananya Verma',
    city: 'Bengaluru',
    rating: 5,
  },
]

export default function CustomerTrustSection() {
  return (
    <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 lg:py-16 space-y-12">
      {/* ── 1. OUR PROMISES BAR ── */}
      <div className="space-y-6">
        <div className="text-center space-y-1">
          <p className="text-[11px] uppercase font-semibold tracking-[0.24em] text-[#8C6D3F] dark:text-[#C8AD77]">
            Why Choose Us
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground tracking-tight">
            Our Promises
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
          {PROMISES.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="flex flex-col items-center text-center gap-2.5 p-4 rounded-2xl bg-card border border-[#E5DDD0] dark:border-[#36291E]"
              >
                <div className="w-12 h-12 rounded-full border border-[#C8AD77]/50 bg-[#FAF7F2] dark:bg-[#221912] flex items-center justify-center text-[#8C6D3F] dark:text-[#C8AD77]">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-foreground">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {item.sub}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── 2. VERIFIED CUSTOMER REVIEWS ── */}
      <div className="space-y-6 pt-4 border-t border-[#E5DDD0] dark:border-[#36291E]">
        <div className="text-center space-y-1">
          <p className="text-[11px] uppercase font-semibold tracking-[0.24em] text-[#8C6D3F] dark:text-[#C8AD77]">
            Verified Purchases
          </p>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-foreground tracking-tight">
            Loved by 10,000+ Fragrance Lovers
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
          {VERIFIED_REVIEWS.map((review) => (
            <div
              key={review.id}
              className="bg-card rounded-2xl border border-[#E5DDD0] dark:border-[#36291E] hover:border-[#C8AD77] transition-colors p-4 sm:p-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-4 items-stretch shadow-xs"
            >
              {/* Product Photo */}
              <Link
                href={`/product/${review.productId}`}
                className="relative w-full sm:w-36 lg:w-full xl:w-36 h-44 sm:h-auto lg:h-44 xl:h-auto shrink-0 rounded-xl bg-gradient-to-b from-[#FAF7F2] to-[#EFE8DC] dark:from-[#221912] dark:to-[#18110B] overflow-hidden flex items-center justify-center group"
              >
                <Image
                  src={review.image}
                  alt={review.productName}
                  fill
                  className="object-contain p-3 transition-transform duration-500 group-hover:scale-105 mix-blend-multiply dark:mix-blend-normal"
                  sizes="160px"
                />
              </Link>

              {/* Review Content */}
              <div className="flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <Link
                    href={`/product/${review.productId}`}
                    className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8C6D3F] dark:text-[#C8AD77] hover:underline block"
                  >
                    {review.productName} · {review.size}
                  </Link>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5 fill-[#C8AD77] text-[#C8AD77]"
                        />
                      ))}
                    </div>
                    <span className="text-[11px] text-muted-foreground font-medium">
                      Verified Purchase
                    </span>
                  </div>

                  <h3 className="font-display text-base font-semibold text-foreground">
                    {review.headline}
                  </h3>

                  <p className="text-xs text-muted-foreground leading-relaxed">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>

                <div className="flex items-center gap-1.5 pt-2 border-t border-[#E5DDD0]/70 dark:border-[#36291E]">
                  <span className="text-xs font-semibold text-foreground">
                    {review.author}
                  </span>
                  <BadgeCheck className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                  <span className="text-[11px] text-muted-foreground">
                    · {review.city}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
