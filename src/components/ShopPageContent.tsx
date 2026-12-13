'use client'

import React, { useState, useMemo, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  Search,
  SlidersHorizontal,
  X,
  Star,
  ShoppingBag,
  Check,
  Sparkles,
  ArrowUpDown,
  RotateCcw,
  Crown,
  Zap,
  Flame,
} from 'lucide-react'
import { PRODUCTS, Product, formatINR } from '@/data/fragrances'
import { getStoredProducts, getStoredBrands, getWishlistIds } from '@/lib/services/storeService'
import { useCart } from '@/context/CartContext'

const DEFAULT_HOUSES = [
  'Ahmed Al Maghribi',
  'Afnan',
  'Rayhaan',
  'Christian Dior',
  'Parfums de Marly',
  'Giorgio Armani',
  'Paco Rabanne',
]

const ALL_NOTES = [
  'Oud',
  'Vanilla',
  'Lavender',
  'Bergamot',
  'Cinnamon',
  'Leather',
  'Rose',
  'Ambergris',
  'Cardamom',
  'Apple',
  'Patchouli',
  'Sandalwood',
]

const SEASONS = [
  { id: 'winter', label: 'Winter & Cold' },
  { id: 'summer', label: 'Summer Fresh' },
  { id: 'autumn', label: 'Autumn Gourmand' },
  { id: 'spring', label: 'Spring Floral' },
]

export default function ShopPageContent() {
  const { addToCart } = useCart()
  const searchParams = useSearchParams()

  const urlQuery = searchParams.get('q') || ''
  const urlCategory = searchParams.get('category')
  const urlGender = searchParams.get('gender')
  const urlSaved = searchParams.get('saved') === '1'

  // State
  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS)
  const [brandNames, setBrandNames] = useState<string[]>([])
  const [wishlistIds, setWishlistIds] = useState<string[]>([])
  const [savedOnly, setSavedOnly] = useState(urlSaved)
  const [searchQuery, setSearchQuery] = useState(urlQuery)
  const [selectedGender, setSelectedGender] = useState<'all' | 'men' | 'women' | 'unisex'>(
    urlGender === 'men' || urlGender === 'women' || urlGender === 'unisex' ? urlGender : 'all'
  )

  useEffect(() => {
    let active = true
    const sync = async () => {
      const [stored, brands] = await Promise.all([getStoredProducts(), getStoredBrands()])
      if (active) {
        setProductsList(stored)
        setBrandNames(brands.filter((b) => b.active).map((b) => b.name))
      }
    }
    const syncWishlist = () => {
      if (active) setWishlistIds(getWishlistIds())
    }
    sync()
    syncWishlist()
    window.addEventListener('tsm-products-updated', sync)
    window.addEventListener('tsm-cms-updated', sync)
    window.addEventListener('tsm-wishlist-updated', syncWishlist)
    window.addEventListener('storage', sync)
    return () => {
      active = false
      window.removeEventListener('tsm-products-updated', sync)
      window.removeEventListener('tsm-cms-updated', sync)
      window.removeEventListener('tsm-wishlist-updated', syncWishlist)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const houses = useMemo(() => {
    const set = new Set<string>()
    productsList.forEach((p) => {
      if (p.house?.trim()) set.add(p.house.trim())
    })
    brandNames.forEach((b) => {
      if (b?.trim()) set.add(b.trim())
    })
    if (set.size === 0) DEFAULT_HOUSES.forEach((h) => set.add(h))
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [productsList, brandNames])
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'middle-eastern' | 'french-niche' | 'designer' | 'extraits'>(
    (urlCategory === 'middle-eastern' || urlCategory === 'french-niche' || urlCategory === 'designer' || urlCategory === 'extraits') ? urlCategory : 'all'
  )

  useEffect(() => {
    const q = searchParams.get('q')
    const cat = searchParams.get('category')
    const gen = searchParams.get('gender')
    const saved = searchParams.get('saved') === '1'
    setSavedOnly(saved)
    if (q !== null) {
      setSearchQuery(q)
    }
    const validCats = ['middle-eastern', 'french-niche', 'designer', 'extraits', 'all']
    if (cat && validCats.includes(cat)) {
      setSelectedCategory(cat as any)
    }
    if (gen === 'men' || gen === 'women' || gen === 'unisex' || gen === 'all') {
      setSelectedGender(gen)
    }
  }, [searchParams])
  const [selectedHouses, setSelectedHouses] = useState<string[]>([])
  const [selectedNotes, setSelectedNotes] = useState<string[]>([])
  const [selectedSeasons, setSelectedSeasons] = useState<string[]>([])
  const [priceMax, setPriceMax] = useState<number>(30000)
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high' | 'rating' | 'reviews'>('featured')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [addedId, setAddedId] = useState<string | null>(null)

  // Filter handlers
  const toggleHouse = (house: string) => {
    setSelectedHouses((prev) =>
      prev.includes(house) ? prev.filter((h) => h !== house) : [...prev, house]
    )
  }

  const toggleNote = (note: string) => {
    setSelectedNotes((prev) =>
      prev.includes(note) ? prev.filter((n) => n !== note) : [...prev, note]
    )
  }

  const toggleSeason = (season: string) => {
    setSelectedSeasons((prev) =>
      prev.includes(season) ? prev.filter((s) => s !== season) : [...prev, season]
    )
  }

  const clearAllFilters = () => {
    setSearchQuery('')
    setSavedOnly(false)
    setSelectedCategory('all')
    setSelectedGender('all')
    setSelectedHouses([])
    setSelectedNotes([])
    setSelectedSeasons([])
    setPriceMax(30000)
    setSortBy('featured')
  }

  const hasActiveFilters =
    savedOnly ||
    searchQuery !== '' ||
    selectedCategory !== 'all' ||
    selectedGender !== 'all' ||
    selectedHouses.length > 0 ||
    selectedNotes.length > 0 ||
    selectedSeasons.length > 0 ||
    priceMax < 30000

  // Filtered & Sorted list
  const filteredProducts = useMemo(() => {
    let list = productsList.filter((product) => {
      if (savedOnly && !wishlistIds.includes(product.id)) {
        return false
      }
      // Gender
      if (selectedGender !== 'all') {
        const g = (product.gender || '').toLowerCase()
        const sub = (product.subtitle + ' ' + product.name + ' ' + product.description).toLowerCase()
        if (selectedGender === 'men') {
          if (g === 'women') return false
          if (!g && !(sub.includes('homme') || sub.includes('men') || sub.includes('masculine'))) return false
        } else if (selectedGender === 'women') {
          if (g === 'men') return false
          if (!g && !(sub.includes('femme') || sub.includes('women') || sub.includes('rose') || sub.includes('floral'))) return false
        } else if (selectedGender === 'unisex') {
          if (g && g !== 'unisex') return false
        }
      }

      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const matchName = product.name.toLowerCase().includes(q)
        const matchHouse = product.house.toLowerCase().includes(q)
        const matchNotes = product.notes.some((n) => n.toLowerCase().includes(q))
        const matchDesc = product.description.toLowerCase().includes(q)
        const matchGender = (product.gender || '').toLowerCase() === q
        if (!matchName && !matchHouse && !matchNotes && !matchDesc && !matchGender) return false
      }

      // Category
      if (selectedCategory !== 'all') {
        if (selectedCategory === 'extraits') {
          const isExtrait =
            product.category === 'extraits' ||
            product.concentration?.toLowerCase().includes('extrait') ||
            product.concentration?.toLowerCase().includes('elixir') ||
            product.badge?.toLowerCase().includes('beast') ||
            product.size?.toLowerCase().includes('extrait')
          if (!isExtrait) return false
        } else if (product.category !== selectedCategory) {
          return false
        }
      }

      // Houses
      if (selectedHouses.length > 0 && !selectedHouses.includes(product.house)) {
        return false
      }

      // Notes
      if (selectedNotes.length > 0) {
        const hasNote = selectedNotes.some((note) =>
          product.notes.some((pn) => pn.toLowerCase().includes(note.toLowerCase())) ||
          (product.topNotes && product.topNotes.some((pn) => pn.toLowerCase().includes(note.toLowerCase()))) ||
          (product.baseNotes && product.baseNotes.some((pn) => pn.toLowerCase().includes(note.toLowerCase())))
        )
        if (!hasNote) return false
      }

      // Season
      if (selectedSeasons.length > 0 && !selectedSeasons.includes(product.season)) {
        return false
      }

      // Price
      if (product.price > priceMax) {
        return false
      }

      return true
    })

    // Sorting
    if (sortBy === 'price-low') {
      list.sort((a, b) => a.price - b.price)
    } else if (sortBy === 'price-high') {
      list.sort((a, b) => b.price - a.price)
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating)
    } else if (sortBy === 'reviews') {
      list.sort((a, b) => b.reviewsCount - a.reviewsCount)
    }

    return list
  }, [
    searchQuery,
    productsList,
    selectedCategory,
    selectedGender,
    selectedHouses,
    selectedNotes,
    selectedSeasons,
    priceMax,
    sortBy,
  ])

  const handleAdd = (product: Product, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addToCart(product, 1)
    setAddedId(product.id)
    setTimeout(() => setAddedId(null), 1800)
  }

  const getBadgeIcon = (badge: string) => {
    const lower = badge.toLowerCase()
    if (lower.includes('royal') || lower.includes('grail')) return <Crown className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#C8AD77]" />
    if (lower.includes('beast') || lower.includes('victory')) return <Zap className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#C8AD77]" />
    return <Flame className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#C8AD77]" />
  }

  const middleEasternCount = productsList.filter((p) => p.category === 'middle-eastern').length
  const frenchNicheCount = productsList.filter((p) => p.category === 'french-niche').length
  const designerCount = productsList.filter((p) => p.category === 'designer').length
  const extraitsCount = productsList.filter(
    (p) =>
      p.category === 'extraits' ||
      p.concentration?.toLowerCase().includes('extrait') ||
      p.concentration?.toLowerCase().includes('elixir') ||
      p.badge?.toLowerCase().includes('beast') ||
      p.size?.toLowerCase().includes('extrait')
  ).length

  return (
    <div className="w-full bg-background">
      {/* ── TOP CATALOG TOOLBAR (Clean Static Header Bar — Zero Weird Floating Overlap) ── */}
      <div className="relative z-20 max-w-[1700px] mx-auto px-3 sm:px-6 lg:px-8 pt-4 pb-3.5 border-b border-[#E5DFD3] dark:border-[#C8AD77]/20 bg-background space-y-2.5">
        <div className="flex items-center justify-between gap-2.5">
          {/* Mobile Filter Button & Quick Count */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden px-3 py-1.5 rounded-sm bg-secondary border border-[#C8AD77]/40 text-[11px] font-bold text-foreground flex items-center gap-1.5 hover:bg-[#C8AD77] hover:text-[#16100C] transition-all cursor-pointer shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#C8AD77]" />
              <span>Filters</span>
              {hasActiveFilters && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#C8AD77]" />
              )}
            </button>

            <span className="text-[11px] sm:text-xs text-muted-foreground font-medium whitespace-nowrap">
              <strong className="text-foreground">{filteredProducts.length}</strong> Bottles
            </span>
          </div>

          {/* Active Search / Wishlist Filter indicator + Sort */}
          <div className="flex items-center gap-2.5 justify-end flex-wrap">
            {savedOnly && (
              <div className="flex items-center gap-1.5 bg-[#C8AD77]/15 border border-[#C8AD77]/40 px-2.5 py-1 rounded-sm text-[11px] text-foreground">
                <strong className="text-[#8C6D32] dark:text-[#C8AD77]">Saved Wishlist</strong>
                <button
                  onClick={() => setSavedOnly(false)}
                  className="p-0.5 rounded-full hover:bg-[#C8AD77] hover:text-[#16100C] text-muted-foreground cursor-pointer transition-colors ml-0.5"
                  title="Show all products"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
            {searchQuery && (
              <div className="flex items-center gap-1.5 bg-[#C8AD77]/15 border border-[#C8AD77]/40 px-2.5 py-1 rounded-xl text-[11px] text-foreground">
                <span className="text-muted-foreground">Query:</span>
                <strong className="text-[#8C6D32] dark:text-[#C8AD77] truncate max-w-[100px] sm:max-w-[140px]">&ldquo;{searchQuery}&rdquo;</strong>
                <button
                  onClick={() => setSearchQuery('')}
                  className="p-0.5 rounded-full hover:bg-[#C8AD77] hover:text-[#16100C] text-muted-foreground cursor-pointer transition-colors ml-0.5"
                  title="Clear search query"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-1 bg-secondary border border-[#C8AD77]/25 rounded-xl px-2.5 py-1 shrink-0">
              <ArrowUpDown className="w-3 h-3 text-[#C8AD77]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-[10px] sm:text-xs text-foreground font-bold outline-none cursor-pointer pr-1"
              >
                <option value="featured" className="bg-card text-foreground">Featured</option>
                <option value="price-low" className="bg-card text-foreground">₹ Low → High</option>
                <option value="price-high" className="bg-card text-foreground">₹ High → Low</option>
                <option value="rating" className="bg-card text-foreground">Top Rated</option>
                <option value="reviews" className="bg-card text-foreground">Popular</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── MOBILE HORIZONTAL QUICK CATEGORY PILLS (Instant 1-Tap Category Switch) ── */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${selectedCategory === 'all'
              ? 'gold-button shadow'
              : 'bg-foreground/[0.04] text-muted-foreground hover:text-foreground'
              }`}
          >
            All Vault ({productsList.length})
          </button>
          <button
            onClick={() => setSelectedCategory('middle-eastern')}
            className={`px-3 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${selectedCategory === 'middle-eastern'
              ? 'gold-button shadow'
              : 'bg-foreground/[0.04] text-muted-foreground hover:text-foreground'
              }`}
          >
            Middle Eastern ({middleEasternCount})
          </button>
          <button
            onClick={() => setSelectedCategory('french-niche')}
            className={`px-3 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${selectedCategory === 'french-niche'
              ? 'gold-button shadow'
              : 'bg-foreground/[0.04] text-muted-foreground hover:text-foreground'
              }`}
          >
            French Niche ({frenchNicheCount})
          </button>
          <button
            onClick={() => setSelectedCategory('designer')}
            className={`px-3 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${selectedCategory === 'designer'
              ? 'gold-button shadow'
              : 'bg-foreground/[0.04] text-muted-foreground hover:text-foreground'
              }`}
          >
            Designer ({designerCount})
          </button>
          <button
            onClick={() => setSelectedCategory('extraits')}
            className={`px-3 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${selectedCategory === 'extraits'
              ? 'gold-button shadow'
              : 'bg-foreground/[0.04] text-muted-foreground hover:text-foreground'
              }`}
          >
            Beast Extraits ({extraitsCount})
          </button>

          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="text-[10px] text-[#8C6D32] dark:text-[#C8AD77] font-bold underline whitespace-nowrap ml-auto cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* ── MAIN CONTENT WORKSPACE ── */}
      <div className="max-w-[1700px] mx-auto px-2.5 sm:px-6 lg:px-8 py-4 sm:py-6 flex gap-6 lg:gap-8 items-start">
        {/* ── DESKTOP FIXED LEFT SIDEBAR (STICKY WITH DATA-LENIS-PREVENT) ── */}
        <aside
          data-lenis-prevent
          className="hidden lg:flex flex-col w-[270px] xl:w-[295px] shrink-0 sticky top-6 max-h-[calc(100vh-3rem)] overflow-y-auto no-scrollbar rounded-3xl border border-[#E5DFD3] dark:border-[#C8AD77]/25 bg-card p-5 space-y-5 shadow-lg select-none"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#C8AD77]/15">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#C8AD77]" />
              <h3 className="font-display font-bold text-sm text-foreground">Filter Vault</h3>
            </div>
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-[10px] text-[#8C6D32] dark:text-[#C8AD77] hover:underline font-extrabold uppercase tracking-wider cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>

          {/* 1. Category */}
          <div className="space-y-1.5">
            <label className="text-[9px] uppercase tracking-wider font-black text-muted-foreground block">
              Origin &amp; Category
            </label>
            <div className="space-y-1 text-xs">
              {[
                { id: 'all', label: 'All Fragrances' },
                { id: 'middle-eastern', label: 'Middle Eastern Oud' },
                { id: 'french-niche', label: 'French Niche Icons' },
                { id: 'designer', label: 'Designer Haute' },
                { id: 'extraits', label: 'Beast-Mode Extraits' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id as any)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-between text-xs ${selectedCategory === cat.id
                    ? 'bg-[#C8AD77] text-[#16100C] shadow'
                    : 'text-foreground/85 hover:bg-foreground/[0.04]'
                    }`}
                >
                  <span>{cat.label}</span>
                  {selectedCategory === cat.id && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                </button>
              ))}
            </div>
          </div>

          {/* Gender Filter */}
          <div className="space-y-1.5 pt-3 border-t border-[#C8AD77]/15">
            <label className="text-[9px] uppercase tracking-wider font-black text-muted-foreground block">
              Profile
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'men', label: 'Men' },
                  { id: 'women', label: 'Women' },
                  { id: 'unisex', label: 'Unisex' },
                ] as const
              ).map((g) => (
                <button
                  key={g.id}
                  onClick={() => setSelectedGender(g.id)}
                  className={`px-2.5 py-1 rounded-sm text-[10px] font-bold transition-all cursor-pointer border ${selectedGender === g.id
                    ? 'bg-[#C8AD77] text-[#16100C] border-[#C8AD77] shadow-xs'
                    : 'bg-foreground/[0.03] text-foreground/80 border-[#C8AD77]/20 hover:border-[#C8AD77]/50'
                    }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Max Price */}
          <div className="space-y-2 pt-3 border-t border-[#C8AD77]/15">
            <div className="flex items-center justify-between text-xs">
              <label className="text-[9px] uppercase tracking-wider font-black text-muted-foreground">
                Max Price
              </label>
              <span className="font-extrabold text-[#8C6D32] dark:text-[#C8AD77]">{formatINR(priceMax)}</span>
            </div>
            <input
              type="range"
              min={3000}
              max={30000}
              step={500}
              value={priceMax}
              onChange={(e) => setPriceMax(Number(e.target.value))}
              className="w-full accent-[#C8AD77] cursor-pointer h-1.5"
            />
            <div className="flex justify-between text-[9px] text-muted-foreground">
              <span>₹3,000</span>
              <span>₹30,000+</span>
            </div>
          </div>

          {/* 3. Maison / House */}
          <div className="space-y-1.5 pt-3 border-t border-[#C8AD77]/15">
            <label className="text-[9px] uppercase tracking-wider font-black text-muted-foreground block">
              Maison / House
            </label>
            <div className="space-y-1">
              {houses.map((house) => {
                const isSelected = selectedHouses.includes(house)
                return (
                  <label
                    key={house}
                    className="flex items-center gap-2 text-xs text-foreground cursor-pointer p-1 rounded-lg hover:bg-foreground/[0.04] transition-colors"
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={isSelected}
                      onChange={() => toggleHouse(house)}
                    />
                    <div
                      className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors shrink-0 ${isSelected
                        ? 'bg-[#C8AD77] border-[#C8AD77] text-[#16100C]'
                        : 'border-foreground/20'
                        }`}
                    >
                      {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </div>
                    <span className="truncate text-[11px] font-medium">{house}</span>
                  </label>
                )
              })}
            </div>
          </div>

          {/* 4. Notes */}
          <div className="space-y-1.5 pt-3 border-t border-[#C8AD77]/15">
            <label className="text-[9px] uppercase tracking-wider font-black text-muted-foreground block">
              Olfactory Notes
            </label>
            <div className="flex flex-wrap gap-1">
              {ALL_NOTES.map((note) => {
                const isSelected = selectedNotes.includes(note)
                return (
                  <button
                    key={note}
                    onClick={() => toggleNote(note)}
                    className={`text-[10px] px-2 py-0.5 rounded-sm border font-semibold transition-all cursor-pointer ${isSelected
                      ? 'bg-[#C8AD77] text-[#16100C] border-[#C8AD77] font-bold shadow'
                      : 'bg-foreground/[0.03] text-foreground border-[#C8AD77]/20 hover:border-[#C8AD77]/40'
                      }`}
                  >
                    {note}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 5. Season */}
          <div className="space-y-1.5 pt-3 border-t border-[#C8AD77]/15">
            <label className="text-[9px] uppercase tracking-wider font-black text-muted-foreground block">
              Season &amp; Climate
            </label>
            <div className="space-y-1">
              {SEASONS.map((season) => {
                const isSelected = selectedSeasons.includes(season.id)
                return (
                  <label
                    key={season.id}
                    className="flex items-center gap-2 text-xs text-foreground cursor-pointer p-1 rounded-lg hover:bg-foreground/[0.04] transition-colors"
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={isSelected}
                      onChange={() => toggleSeason(season.id)}
                    />
                    <div
                      className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors shrink-0 ${isSelected
                        ? 'bg-[#C8AD77] border-[#C8AD77] text-[#16100C]'
                        : 'border-foreground/20'
                        }`}
                    >
                      {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </div>
                    <span className="text-[11px] font-medium">{season.label}</span>
                  </label>
                )
              })}
            </div>
          </div>
        </aside>

        {/* ── PRODUCT GRID (2-COLUMNS ON MOBILE, 3-COLUMNS ON DESKTOP) ── */}
        <section className="flex-1 min-w-0">
          {filteredProducts.length === 0 ? (
            /* Empty State */
            <div className="p-10 text-center rounded-3xl bg-secondary border border-[#C8AD77]/30 space-y-4 shadow-xl max-w-md mx-auto mt-8">
              <Sparkles className="w-8 h-8 text-[#C8AD77] mx-auto opacity-70" />
              <h3 className="font-display text-lg font-bold text-foreground">
                No Fragrances Match
              </h3>
              <p className="text-xs text-muted-foreground">
                Try clearing active filters to view other bottles.
              </p>
              <button
                onClick={clearAllFilters}
                className="gold-button px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider cursor-pointer shadow inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3 h-3 text-[#16100C]" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            /* 
              MOBILE: 2 Columns (grid-cols-2 gap-2.5) -> 3 rows = 6 products visible in glance!
              DESKTOP: 3 Columns (lg:grid-cols-3 xl:grid-cols-3 gap-5)
            */
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-2.5 sm:gap-4 lg:gap-5">
              {filteredProducts.map((product) => {
                const discountPercent = product.originalPrice
                  ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                  : 0

                return (
                  <Link
                    key={product.id}
                    href={`/product/${product.id}`}
                    className="group relative bg-card rounded-xl p-2.5 sm:p-4 border border-[#E5DDD0] dark:border-[#36291E] hover:border-[#C8AD77] hover:shadow-lg transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-xs"
                  >
                    <div>
                      {/* Top Badges & Rating */}
                      <div className="flex items-center justify-between gap-1">
                        <span className="px-1.5 sm:px-2.5 py-0.5 rounded-full text-[8px] sm:text-[9px] font-black uppercase tracking-wider gold-badge flex items-center gap-1 shadow-sm truncate max-w-[90px] sm:max-w-none">
                          {getBadgeIcon(product.badge)}
                          <span className="truncate">{product.badge}</span>
                        </span>

                        <div className="flex items-center gap-0.5 sm:gap-1 text-[9px] sm:text-[10px] text-foreground bg-foreground/[0.04] dark:bg-black/60 backdrop-blur-md px-1.5 py-0.5 rounded-full border border-[#C8AD77]/20 shrink-0">
                          <Star className="w-2.5 h-2.5 fill-[#C8AD77] text-[#C8AD77]" />
                          <span className="font-extrabold">{product.rating}</span>
                        </div>
                      </div>

                      {/* Bottle Showcase Podium */}
                      <div className="my-2 sm:my-3 relative w-full h-32 sm:h-44 xl:h-48 rounded-xl sm:rounded-2xl bg-gradient-to-b from-[#FAF8F5] via-[#F3EDE3] to-[#E5DCD0] flex items-center justify-center p-2 overflow-hidden border border-[#C8AD77]/30 shadow-inner group-hover:border-[#C8AD77]/60 transition-all duration-500">
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          unoptimized={!product.image.startsWith('/') || product.image.startsWith('//')}
                          className={`object-contain p-1.5 sm:p-2 transition-transform duration-700 group-hover:scale-110 ${product.image.startsWith('data:') ? '' : 'mix-blend-multiply dark:mix-blend-normal'
                            }`}
                          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                        />
                        <span className="absolute bottom-1 left-1 sm:bottom-2 sm:left-2 bg-background/85 backdrop-blur-md px-1.5 py-0.5 rounded text-[7px] sm:text-[8px] font-extrabold text-foreground uppercase tracking-wider border border-foreground/10 truncate max-w-[100px]">
                          {product.size}
                        </span>
                      </div>

                      {/* House & Category Header */}
                      <div className="flex items-center justify-between gap-1 pt-0.5">
                        <p className="text-[8px] sm:text-[9px] uppercase tracking-[0.18em] text-[#C8AD77] font-extrabold truncate">
                          {product.house}
                        </p>
                        <span className="text-[7px] sm:text-[8px] text-muted-foreground uppercase tracking-wider font-semibold truncate hidden xs:inline">
                          {product.season}
                        </span>
                      </div>

                      {/* Fragrance Name */}
                      <h3 className="font-display text-xs sm:text-sm xl:text-base font-bold text-foreground group-hover:text-foreground transition-colors leading-snug mt-0.5 line-clamp-1">
                        {product.name}
                      </h3>

                      {/* Olfactory Notes Tags (Desktop & Tablet) */}
                      <div className="hidden sm:flex flex-wrap gap-1 pt-1.5">
                        {product.notes.slice(0, 2).map((note, nIdx) => (
                          <span
                            key={nIdx}
                            className="text-[8px] sm:text-[9px] px-1.5 py-0.5 rounded bg-foreground/[0.04] border border-[#C8AD77]/20 text-foreground dark:text-[#E8E2D5] font-medium truncate max-w-[110px]"
                          >
                            {note}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Pricing & Add to Bag Footer */}
                    <div className="pt-2 sm:pt-3 mt-2 sm:mt-3 border-t border-[#C8AD77]/20 flex items-center justify-between gap-1.5">
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-1">
                          <p className="font-display text-xs sm:text-base xl:text-lg font-extrabold text-foreground truncate">
                            {formatINR(product.price)}
                          </p>
                          {discountPercent > 0 && (
                            <span className="text-[7px] sm:text-[8px] font-bold text-[#C8AD77] bg-[#C8AD77]/15 px-1 py-0.2 rounded shrink-0">
                              -{discountPercent}%
                            </span>
                          )}
                        </div>
                        {product.originalPrice && (
                          <p className="text-[8px] sm:text-[9px] text-muted-foreground line-through truncate">
                            {formatINR(product.originalPrice)}
                          </p>
                        )}
                      </div>

                      <button
                        onClick={(e) => handleAdd(product, e)}
                        aria-label={`Add ${product.name} to bag`}
                        className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full flex items-center gap-1 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider transition-all duration-300 cursor-pointer shadow-md whitespace-nowrap shrink-0 ${addedId === product.id
                          ? 'bg-primary text-primary-foreground scale-105'
                          : 'gold-button hover:scale-105'
                          }`}
                      >
                        {addedId === product.id ? (
                          <>
                            <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                            <span className="hidden xs:inline">Added</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#16100C]" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </section>
      </div>

      {/* ── MOBILE SLIDE-OVER FILTER DRAWER WITH SMOOTH SPRING ANIMATION ── */}
      <div
        className={`fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-md lg:hidden transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${mobileFiltersOpen
          ? 'opacity-100 pointer-events-auto'
          : 'opacity-0 pointer-events-none'
          }`}
        onClick={() => setMobileFiltersOpen(false)}
      >
        <div
          data-lenis-prevent
          className={`w-[85vw] max-w-sm h-full bg-card dark:bg-gradient-to-b dark:from-[#1D150F] dark:via-[#221811] dark:to-[#140E0A] border-l border-[#C8AD77]/40 p-5 flex flex-col justify-between overflow-y-auto shadow-2xl transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${mobileFiltersOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#C8AD77]/20">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#C8AD77]" />
                <h3 className="font-display font-bold text-base text-foreground">Vault Filters</h3>
              </div>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 rounded-full bg-foreground/[0.06] text-foreground hover:text-[#C8AD77] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-[9px] uppercase tracking-wider font-extrabold text-muted-foreground block">
                Category
              </label>
              <div className="grid grid-cols-1 gap-1 text-xs">
                {[
                  { id: 'all', label: 'All Fragrances' },
                  { id: 'middle-eastern', label: 'Middle Eastern' },
                  { id: 'french-niche', label: 'French Niche' },
                  { id: 'designer', label: 'Designer Haute' },
                  { id: 'extraits', label: 'Beast-Mode Extraits' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id as any)}
                    className={`text-left px-3 py-1.5 rounded-lg font-bold transition-colors ${selectedCategory === cat.id
                      ? 'bg-[#C8AD77] text-[#16100C]'
                      : 'text-foreground/85 bg-foreground/[0.03]'
                      }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Max Price */}
            <div className="space-y-1.5 pt-3 border-t border-[#C8AD77]/20">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-muted-foreground">Max Price:</span>
                <span className="text-[#C8AD77]">{formatINR(priceMax)}</span>
              </div>
              <input
                type="range"
                min={3000}
                max={30000}
                step={500}
                value={priceMax}
                onChange={(e) => setPriceMax(Number(e.target.value))}
                className="w-full accent-[#C8AD77] h-1.5"
              />
            </div>

            {/* House */}
            <div className="space-y-1.5 pt-3 border-t border-[#C8AD77]/20">
              <label className="text-[9px] uppercase tracking-wider font-extrabold text-muted-foreground block">
                Maison / House
              </label>
              <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
                {houses.map((house) => {
                  const isSelected = selectedHouses.includes(house)
                  return (
                    <label
                      key={house}
                      className="flex items-center gap-2 text-xs text-foreground p-1 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={isSelected}
                        onChange={() => toggleHouse(house)}
                      />
                      <div
                        className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${isSelected ? 'bg-[#C8AD77] border-[#C8AD77] text-[#16100C]' : 'border-foreground/20'
                          }`}
                      >
                        {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </div>
                      <span className="text-[11px]">{house}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="pt-4 border-t border-[#C8AD77]/20 flex gap-2">
            <button
              onClick={clearAllFilters}
              className="flex-1 py-2.5 rounded-xl bg-foreground/[0.06] text-xs font-bold text-foreground cursor-pointer"
            >
              Reset
            </button>
            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="flex-1 gold-button py-2.5 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer shadow-lg"
            >
              Apply ({filteredProducts.length})
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
