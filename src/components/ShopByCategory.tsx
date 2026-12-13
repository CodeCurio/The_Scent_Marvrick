'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { PRODUCTS, Product } from '@/data/fragrances'
import { getStoredCategories, getStoredProducts, FragranceCategory } from '@/lib/services/storeService'

interface CategoryItem {
  id: string
  categoryKey: string
  href: string
  title: string
  tag: string
  desc: string
  primaryBottle: string
}

const BASE_CATEGORIES: CategoryItem[] = [
  {
    id: 'middle-eastern-oud',
    categoryKey: 'middle-eastern',
    href: '/shop?category=middle-eastern',
    title: 'Middle Eastern Oud',
    tag: 'Rich & Smoky',
    desc: 'Deep aged oud, warm saffron, and amber for bold evening wear.',
    primaryBottle: '/images/products/laathani.webp',
  },
  {
    id: 'french-niche',
    categoryKey: 'french-niche',
    href: '/shop?category=french-niche',
    title: 'French Niche',
    tag: 'Artisanal Blends',
    desc: 'Smooth lavender, vanilla, and crisp woods from Parisian houses.',
    primaryBottle: '/images/products/layton.webp',
  },
  {
    id: 'beast-mode-extraits',
    categoryKey: 'extraits',
    href: '/shop?category=extraits',
    title: 'Pure Extraits',
    tag: '30%+ Oil · 14h Stay',
    desc: 'High-concentration perfumes built to last all day in Indian heat.',
    primaryBottle: '/images/products/supremacy.webp',
  },
  {
    id: 'designer-haute',
    categoryKey: 'designer',
    href: '/shop?category=designer',
    title: 'Designer Icons',
    tag: 'Everyday Bestsellers',
    desc: 'Timeless crowd-pleasers from Dior, Armani, and Rabanne.',
    primaryBottle: '/images/products/stronger-with-you.webp',
  },
  {
    id: 'date-night-gourmand',
    categoryKey: 'gourmand',
    href: '/shop?q=vanilla',
    title: 'Sweet & Date Night',
    tag: 'Warm & Inviting',
    desc: 'Bourbon vanilla, cinnamon, and smooth tonka for dinner & dates.',
    primaryBottle: '/images/products/9pm.webp',
  },
  {
    id: 'fresh-citrus-aquatic',
    categoryKey: 'fresh',
    href: '/shop?q=bergamot',
    title: 'Fresh & Summer',
    tag: 'Crisp & Breezy',
    desc: 'Bright bergamot, ocean accord, and clean woods for hot days.',
    primaryBottle: '/images/products/sauvage-edt.webp',
  },
]

export default function ShopByCategory() {
  const [storedCats, setStoredCats] = useState<FragranceCategory[]>([])
  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS)

  useEffect(() => {
    let isMounted = true

    const loadAll = () => {
      Promise.all([getStoredCategories(), getStoredProducts()])
        .then(([cats, prods]) => {
          if (!isMounted) return
          if (cats && cats.length > 0) setStoredCats(cats)
          if (prods && prods.length > 0) setProductsList(prods)
        })
        .catch((err) => {
          console.error('Failed to load stored categories/products:', err)
        })
    }

    loadAll()
    window.addEventListener('tsm-categories-updated', loadAll)
    window.addEventListener('tsm-products-updated', loadAll)
    return () => {
      isMounted = false
      window.removeEventListener('tsm-categories-updated', loadAll)
      window.removeEventListener('tsm-products-updated', loadAll)
    }
  }, [])

  const counts = useMemo(() => {
    const meCount = productsList.filter((p) => p.category === 'middle-eastern').length
    const fnCount = productsList.filter((p) => p.category === 'french-niche').length
    const beastCount = productsList.filter(
      (p) =>
        (p.size && (p.size.toLowerCase().includes('extrait') || p.size.toLowerCase().includes('elixir'))) ||
        (p.longevity && p.longevity.toLowerCase().includes('14'))
    ).length
    const designerCount = productsList.filter((p) => p.category === 'designer').length
    const gourmandCount = productsList.filter((p) =>
      p.notes?.some((n) =>
        ['vanilla', 'cinnamon', 'cardamom', 'amber', 'tonka', 'caramel'].some((k) =>
          n.toLowerCase().includes(k)
        )
      )
    ).length
    const freshCount = productsList.filter(
      (p) =>
        p.season === 'summer' ||
        p.notes?.some((n) =>
          ['bergamot', 'citrus', 'lavender', 'marine', 'aquatic', 'mint'].some((k) =>
            n.toLowerCase().includes(k)
          )
        )
    ).length

    return {
      'middle-eastern-oud': meCount,
      'french-niche': fnCount,
      'beast-mode-extraits': beastCount,
      'designer-haute': designerCount || 3,
      'date-night-gourmand': gourmandCount,
      'fresh-citrus-aquatic': freshCount,
    }
  }, [productsList])

  const categories = useMemo(() => {
    return BASE_CATEGORIES.map((base) => {
      const adminMatch = storedCats.find((sc) => sc.id === base.id)
      const count = counts[base.id as keyof typeof counts] ?? productsList.length
      return {
        ...base,
        title: adminMatch?.title || base.title,
        tag: adminMatch?.badge || base.tag,
        desc: adminMatch?.desc || base.desc,
        count,
      }
    })
  }, [storedCats, counts, productsList.length])

  return (
    <section id="categories" className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 lg:py-16 scroll-mt-20">
      {/* Clean Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5DDD0] dark:border-[#36291E]">
        <div className="space-y-1.5">
            <p className="text-[10px] sm:text-[11px] uppercase font-semibold tracking-[0.26em] text-[#8C6D3F] dark:text-[#C8AD77]">
              FRAGRANCE FAMILIES
            </p>
            <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-semibold text-foreground tracking-tight">
              Shop by Category
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-xl font-normal leading-relaxed">
              Pick a scent style that matches your taste — from deep smoky ouds to crisp everyday perfumes.
            </p>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#1E150E]/25 dark:border-[#C8AD77]/45 hover:border-[#1E150E] dark:hover:border-[#DFCDA4] text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground transition-colors group shrink-0 self-start sm:self-auto"
        >
          <span>View All {productsList.length}</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#8C6D3F] dark:text-[#C8AD77] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </div>

              {/* Unified 3x2 Architectural Luxury Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mt-8">
                {categories.map((cat, idx) => (
                  <Link
                    key={cat.id}
                    href={cat.href}
                    aria-label={`Explore ${cat.title}`}
                    className="group relative rounded-2xl bg-[#F7F3EC] dark:bg-[#1B140E] border border-[#E5DDD0] dark:border-[#36291E] hover:border-[#C8AD77] transition-all duration-300 hover:shadow-lg overflow-hidden flex items-stretch justify-between min-h-[190px] sm:min-h-[215px]"
                  >
                    {/* Left Copy Column */}
                    <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-3 z-10">
                      <div className="space-y-1.5">
                        <p className="text-[10px] uppercase font-bold tracking-[0.18em] text-[#8C6D3F] dark:text-[#C8AD77]">
                          {String(idx + 1).padStart(2, '0')} · {cat.tag}
                        </p>
                        <h3 className="font-display text-xl sm:text-2xl font-semibold text-foreground group-hover:text-[#8C6D3F] dark:group-hover:text-[#DFCDA4] transition-colors leading-snug">
                          {cat.title}
                        </h3>
                        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 max-w-[240px]">
                          {cat.desc}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground group-hover:text-[#8C6D3F] dark:group-hover:text-[#C8AD77] transition-colors">
                        <span>Explore ({cat.count})</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>

                    {/* Right Studio Bottle Column */}
                    <div className="relative w-28 sm:w-36 shrink-0 flex items-center justify-center pr-3 sm:pr-4 overflow-hidden">
                      <div
                        aria-hidden="true"
                        className="w-24 h-24 rounded-full bg-[#C8AD77]/15 dark:bg-[#C8AD77]/10 transition-transform duration-500 group-hover:scale-110"
                      />
                      <Image
                        src={cat.primaryBottle}
                        alt={cat.title}
                        fill
                        className="object-contain p-3 sm:p-4 transition-transform duration-500 ease-out group-hover:scale-108 group-hover:-translate-y-1 mix-blend-multiply dark:mix-blend-normal"
                        sizes="(max-width: 640px) 112px, 144px"
                      />
              </div>
            </Link>
          ))}
      </div>
    </section>
  )
}
