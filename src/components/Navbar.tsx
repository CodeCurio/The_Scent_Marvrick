'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import {
  ShoppingBag,
  User,
  Phone,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  ArrowUpRight,
  Search,
  Flame,
  TrendingUp,
  Compass,
  Crown,
  BookOpen,
  Mail,
  ChevronRight,
  MessageCircle,
} from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { PRODUCTS, Product, formatINR } from '@/data/fragrances'

interface NavbarProps {
  onOpenAuth?: () => void
}

const TRENDING_SEARCHES = [
  'Laathani',
  'Nocturno',
  '9 PM',
  'Sauvage Elixir',
  'Layton',
  'Aged Oud',
  'Bourbon Vanilla',
]

export default function Navbar({ onOpenAuth }: NavbarProps) {
  const router = useRouter()
  const { totalCount, setIsCartOpen } = useCart()
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState<number>(-1)
  const [fragrancesDropdownOpen, setFragrancesDropdownOpen] = useState(false)

  const searchInputRef = useRef<HTMLInputElement>(null)
  const searchContainerRef = useRef<HTMLDivElement>(null)
  const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Auto focus search input when opened
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus()
      }, 150)
    }
  }, [isSearchOpen])

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileMenuOpen])

  // Click outside to close search
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        isSearchOpen &&
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsSearchOpen(false)
        setSearchQuery('')
        setSelectedIndex(-1)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isSearchOpen])

  // Production-grade multi-field token matching
  const previewResults = useMemo(() => {
    if (!searchQuery.trim()) return []
    const q = searchQuery.toLowerCase().trim()
    const tokens = q.split(' ').filter(Boolean)

    const scored = PRODUCTS.map((product) => {
      let score = 0
      const name = product.name.toLowerCase()
      const house = product.house.toLowerCase()
      const subtitle = product.subtitle.toLowerCase()
      const notes = product.notes.map((n) => n.toLowerCase()).join(' ')
      const allText = `${name} ${house} ${subtitle} ${notes}`

      if (name.includes(q)) score += 100
      if (house.includes(q)) score += 60
      if (notes.includes(q)) score += 40

      tokens.forEach((t) => {
        if (allText.includes(t)) score += 15
      })

      return { product, score }
    })

    return scored
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.product)
      .slice(0, 4)
  }, [searchQuery])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isSearchOpen) return

      if (e.key === 'Escape') {
        setIsSearchOpen(false)
        setSearchQuery('')
        setSelectedIndex(-1)
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((prev) => (prev < previewResults.length - 1 ? prev + 1 : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : previewResults.length - 1))
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSearchOpen, previewResults])

  const handleMouseEnter = () => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current)
    setFragrancesDropdownOpen(true)
  }

  const handleMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setFragrancesDropdownOpen(false)
    }, 200)
  }

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (selectedIndex >= 0 && previewResults[selectedIndex]) {
      router.push(`/product/${previewResults[selectedIndex].id}`)
      setIsSearchOpen(false)
      setSearchQuery('')
      setSelectedIndex(-1)
      return
    }

    if (searchQuery.trim()) {
      router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`)
      setIsSearchOpen(false)
      setSearchQuery('')
      setSelectedIndex(-1)
    }
  }

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'glass-nav shadow-[0_10px_30px_rgba(0,0,0,0.6)] py-2.5 sm:py-3'
            : 'bg-[#0B0B0D]/95 backdrop-blur-md py-3.5 sm:py-4 border-b border-[#C5A059]/20'
        }`}
      >
        <div className="max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-6 flex items-center justify-between gap-3 relative">
          {/* 1. Brand Logo (NEVER VANISHES, STAYS FIXED ON LEFT) */}
          <Link href="/" className="flex items-center group cursor-pointer shrink-0 py-0.5 z-10">
            <img
              src="/images/logo-dark.png"
              alt="The Scent Maverick — Smell Different. Be Unforgettable."
              className="h-9 sm:h-10 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </Link>

          {/* 2. CENTER WORKSPACE: NAV LINKS (Vanish leftwards) & EXPANDING SEARCH BAR (Expands leftwards) */}
          <div className="hidden lg:flex items-center justify-end flex-1 min-w-0 relative mx-2">
            {/* Desktop Navigation Links */}
            <nav
              className={`flex items-center justify-center gap-4 xl:gap-6 2xl:gap-8 text-[11px] xl:text-xs font-semibold uppercase tracking-[0.14em] text-[#D8D2C5] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap overflow-hidden origin-left ${
                isSearchOpen
                  ? 'opacity-0 pointer-events-none -translate-x-12 max-w-0 select-none pr-0'
                  : 'opacity-100 translate-x-0 max-w-[850px] pr-4'
              }`}
            >
              {/* Fragrances Mega Dropdown Trigger */}
              <div
                className="relative py-2"
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
              >
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-1.5 hover:text-[#C5A059] transition-colors relative py-1 text-[#F5E8C7]"
                >
                  <span>Shop Vault</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#C5A059] transition-transform duration-200 ${
                      fragrancesDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </Link>

                {/* Dropdown Menu */}
                {fragrancesDropdownOpen && (
                  <div className="absolute top-full left-1/2 -translate-x-1/2 w-[500px] bg-[#121217] border border-[#C5A059]/35 rounded-3xl p-4 shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_30px_rgba(197,160,89,0.15)] animate-in fade-in slide-in-from-top-2 duration-200 z-50">
                    <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.08] mb-2.5">
                      <div className="flex items-center gap-1.5 text-[10px] uppercase font-extrabold text-[#C5A059] tracking-wider">
                        <Sparkles className="w-3 h-3" />
                        <span>Curated Vault Bottles</span>
                      </div>
                      <Link
                        href="/shop"
                        onClick={() => setFragrancesDropdownOpen(false)}
                        className="text-[10px] font-bold text-[#FAF6ED] hover:text-[#C5A059] flex items-center gap-1"
                      >
                        <span>Open Catalog ({PRODUCTS.length})</span>
                        <ArrowUpRight className="w-3 h-3 text-[#C5A059]" />
                      </Link>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {PRODUCTS.slice(0, 6).map((p: Product) => (
                        <Link
                          key={p.id}
                          href={`/product/${p.id}`}
                          onClick={() => setFragrancesDropdownOpen(false)}
                          className="p-2 rounded-2xl bg-white/[0.03] hover:bg-[#C5A059]/15 border border-transparent hover:border-[#C5A059]/40 transition-all flex items-center gap-2.5 group"
                        >
                          <div className="relative w-9 h-11 shrink-0 bg-[#F5EEDB] rounded-lg p-0.5 flex items-center justify-center overflow-hidden">
                            <Image
                              src={p.image}
                              alt={p.name}
                              fill
                              className="object-contain mix-blend-multiply"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[9px] uppercase font-bold text-[#C5A059] truncate tracking-wider">
                              {p.house}
                            </p>
                            <h4 className="text-xs font-bold text-[#FAF6ED] group-hover:text-[#F5E8C7] truncate leading-tight">
                              {p.name}
                            </h4>
                            <span className="text-[10px] text-[#A8A196] font-semibold">
                              {formatINR(p.price)}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/#catalog"
                className="whitespace-nowrap hover:text-[#C5A059] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-gradient-to-r after:from-[#FAF6ED] after:to-[#C5A059] hover:after:w-full after:transition-all duration-300"
              >
                Middle Eastern
              </Link>
              <Link
                href="/#catalog"
                className="whitespace-nowrap hover:text-[#C5A059] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-gradient-to-r after:from-[#FAF6ED] after:to-[#C5A059] hover:after:w-full after:transition-all duration-300"
              >
                French Niche
              </Link>
              <Link
                href="/#notes"
                className="whitespace-nowrap hover:text-[#C5A059] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-gradient-to-r after:from-[#FAF6ED] after:to-[#C5A059] hover:after:w-full after:transition-all duration-300"
              >
                Notes
              </Link>
              <Link
                href="/about"
                className="whitespace-nowrap hover:text-[#C5A059] transition-colors relative py-1 text-[#F5E8C7] after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-[#C5A059] hover:after:w-full after:transition-all duration-300"
              >
                About Us
              </Link>
              <Link
                href="/contact"
                className="whitespace-nowrap hover:text-[#C5A059] transition-colors relative py-1 text-[#F5E8C7] after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-[#C5A059] hover:after:w-full after:transition-all duration-300"
              >
                Contact
              </Link>
              <Link
                href="/#blog"
                className="whitespace-nowrap hover:text-[#C5A059] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-gradient-to-r after:from-[#FAF6ED] after:to-[#C5A059] hover:after:w-full after:transition-all duration-300"
              >
                Journal
              </Link>
            </nav>

            {/* ── EXPANDING SEARCH CONTAINER (Always in DOM so width transitions interpolate continuously) ── */}
            <div
              ref={searchContainerRef}
              className={`relative flex items-center transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] z-20 ${
                isSearchOpen
                  ? 'w-full max-w-[580px] xl:max-w-[680px]'
                  : 'w-9 min-w-[36px] max-w-[36px]'
              }`}
            >
              <form
                onSubmit={handleSearchSubmit}
                onClick={() => {
                  if (!isSearchOpen) {
                    setIsSearchOpen(true)
                  }
                }}
                className={`w-full relative flex items-center rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden cursor-pointer ${
                  isSearchOpen
                    ? 'bg-[#131318] border border-[#C5A059] shadow-[0_0_30px_rgba(197,160,89,0.3)] pl-3.5 pr-2 py-1.5'
                    : 'bg-white/[0.04] hover:bg-white/[0.08] border border-[#C5A059]/30 hover:border-[#C5A059] h-9 w-9 p-0 justify-center'
                }`}
              >
                <Search
                  className={`text-[#C5A059] shrink-0 transition-transform duration-300 ${
                    isSearchOpen ? 'w-4 h-4 mr-2' : 'w-4 h-4'
                  }`}
                />

                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setSelectedIndex(-1)
                  }}
                  placeholder="Search fragrance masterpieces, oud, vanilla, Dior, Afnan..."
                  className={`bg-transparent text-xs text-[#FAF6ED] placeholder-[#7A7268] focus:outline-none font-medium transition-all duration-300 ${
                    isSearchOpen
                      ? 'w-full opacity-100 pointer-events-auto'
                      : 'w-0 opacity-0 pointer-events-none p-0'
                  }`}
                />

                {isSearchOpen && (
                  <div className="flex items-center gap-1.5 shrink-0 ml-1 animate-in fade-in duration-200">
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSearchQuery('')
                          setSelectedIndex(-1)
                        }}
                        className="p-1 rounded-full text-[#8E877D] hover:text-[#FAF6ED] transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setIsSearchOpen(false)
                        setSearchQuery('')
                        setSelectedIndex(-1)
                      }}
                      className="p-1.5 rounded-full bg-white/[0.06] hover:bg-[#C5A059] text-[#FAF6ED] hover:text-[#0B0B0D] transition-all cursor-pointer"
                      title="Close Search (Esc)"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </form>

              {/* Rich Live Search Dropdown */}
              {isSearchOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-[#121217] border border-[#C5A059]/40 rounded-3xl p-4 shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_30px_rgba(197,160,89,0.15)] z-50 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                  {searchQuery.trim() ? (
                    previewResults.length > 0 ? (
                      <>
                        <div className="flex items-center justify-between pb-2 border-b border-white/[0.08] px-1">
                          <span className="text-[10px] uppercase font-extrabold text-[#C5A059] tracking-wider flex items-center gap-1.5">
                            <Sparkles className="w-3 h-3" />
                            <span>Vault Matches ({previewResults.length})</span>
                          </span>
                          <span className="text-[10px] text-[#8E877D]">
                            Use <kbd className="px-1 py-0.5 rounded bg-white/[0.08] text-[9px]">↑</kbd> <kbd className="px-1 py-0.5 rounded bg-white/[0.08] text-[9px]">↓</kbd> to navigate
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          {previewResults.map((p: Product, idx) => {
                            const isHighlighted = idx === selectedIndex
                            return (
                              <Link
                                key={p.id}
                                href={`/product/${p.id}`}
                                onClick={() => {
                                  setIsSearchOpen(false)
                                  setSearchQuery('')
                                  setSelectedIndex(-1)
                                }}
                                className={`p-2.5 rounded-2xl border transition-all flex items-center gap-3 group ${
                                  isHighlighted
                                    ? 'bg-[#C5A059]/20 border-[#C5A059] scale-[1.02]'
                                    : 'bg-white/[0.03] hover:bg-[#C5A059]/15 border-white/[0.06] hover:border-[#C5A059]/40'
                                }`}
                              >
                                <div className="relative w-10 h-12 shrink-0 bg-[#F5EEDB] rounded-lg p-1 flex items-center justify-center overflow-hidden">
                                  <Image
                                    src={p.image}
                                    alt={p.name}
                                    fill
                                    className="object-contain p-0.5 mix-blend-multiply"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-[9px] uppercase font-bold text-[#C5A059] truncate tracking-wider">
                                    {p.house}
                                  </p>
                                  <h4 className="text-xs font-bold text-[#FAF6ED] group-hover:text-[#F5E8C7] truncate leading-tight">
                                    {p.name}
                                  </h4>
                                  <span className="text-[10px] text-[#A8A196] font-semibold">
                                    {formatINR(p.price)}
                                  </span>
                                </div>
                              </Link>
                            )
                          })}
                        </div>

                        <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between text-xs px-1">
                          <button
                            type="button"
                            onClick={handleSearchSubmit}
                            className="text-xs font-bold text-[#C5A059] hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <span>Press Enter to explore all results in Vault</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="py-6 text-center space-y-1 text-xs">
                        <p className="font-bold text-[#FAF6ED]">No fragrances found for &ldquo;{searchQuery}&rdquo;</p>
                        <p className="text-[#8E877D] text-[11px]">Try searching by notes like &ldquo;Oud&rdquo;, &ldquo;Vanilla&rdquo; or brand &ldquo;Afnan&rdquo;</p>
                      </div>
                    )
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-1.5 text-[10px] uppercase font-extrabold text-[#C5A059] tracking-wider">
                        <TrendingUp className="w-3 h-3" />
                        <span>Trending In The Vault</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {TRENDING_SEARCHES.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setSearchQuery(term)
                              searchInputRef.current?.focus()
                            }}
                            className="px-3 py-1 rounded-xl bg-white/[0.04] hover:bg-[#C5A059]/20 border border-white/10 hover:border-[#C5A059]/40 text-xs font-semibold text-[#FAF6ED] hover:text-[#F5E8C7] transition-all cursor-pointer"
                          >
                            ✦ {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 3. RIGHT ICONS (CART & LOGO NEVER VANISH) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 z-10">
            {/* Phone / Concierge (Desktop) */}
            <a
              href="tel:+918858984994"
              className={`hidden xl:flex items-center gap-2 whitespace-nowrap text-xs font-semibold text-[#FAF6ED] hover:text-[#C5A059] bg-white/[0.04] hover:bg-white/[0.08] px-3.5 py-1.5 rounded-full transition-all border border-[#C5A059]/25 hover:border-[#C5A059]/50 shadow-sm shrink-0 ${
                isSearchOpen ? 'opacity-0 pointer-events-none max-w-0 px-0 overflow-hidden border-0' : 'opacity-100'
              }`}
            >
              <Phone className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
              <span className="tracking-wide text-[11px] font-sans-brand whitespace-nowrap">+91 8858984994</span>
            </a>

            {/* Mobile Search Icon Trigger */}
            <button
              onClick={() => {
                const term = prompt('Search The Scent Maverick Vault:')
                if (term && term.trim()) {
                  router.push(`/shop?q=${encodeURIComponent(term.trim())}`)
                }
              }}
              aria-label="Search Fragrances"
              className="w-8 h-8 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-[#FAF6ED] hover:text-[#C5A059] lg:hidden flex items-center justify-center cursor-pointer border border-[#C5A059]/30 shrink-0 aspect-square"
            >
              <Search className="w-3.5 h-3.5 text-[#C5A059]" />
            </button>

            {/* User Sign In Trigger */}
            <button
              onClick={() => onOpenAuth?.()}
              aria-label="Sign In"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-[#FAF6ED] hover:text-[#C5A059] hover:scale-105 transition-all hidden sm:flex items-center justify-center cursor-pointer border border-[#C5A059]/25 hover:border-[#C5A059]/50 shadow-sm shrink-0 aspect-square"
            >
              <User className="w-4 h-4" />
            </button>

            {/* Cart Trigger (NEVER VANISHES, STAYS FIXED ON RIGHT) */}
            <button
              onClick={() => setIsCartOpen(true)}
              aria-label="Open Shopping Bag"
              className="relative px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full gold-button flex items-center gap-1.5 sm:gap-2 font-extrabold text-xs transition-all hover:scale-105 cursor-pointer shadow-lg shadow-[#C5A059]/20 whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0B0B0D] shrink-0" />
              <span className="font-sans-brand tracking-wider uppercase text-[10px] sm:text-[11px] font-extrabold text-[#0B0B0D] whitespace-nowrap">
                Bag
              </span>
              {totalCount > 0 && (
                <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#0B0B0D] text-[#FAF6ED] font-extrabold text-[9px] sm:text-[10px] flex items-center justify-center -mr-1 shrink-0">
                  {totalCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open mobile menu"
              className="p-2 rounded-full bg-white/[0.05] text-[#FAF6ED] hover:text-[#C5A059] lg:hidden border border-[#C5A059]/30 transition-colors shrink-0 aspect-square cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* ── FULL SCREEN LUXURY MOBILE NAVIGATION DRAWER ── */}
      <div
        className={`fixed inset-0 z-[9999] bg-[#0B0B0D] lg:hidden flex flex-col justify-between overflow-y-auto transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          mobileMenuOpen
            ? 'opacity-100 pointer-events-auto translate-x-0'
            : 'opacity-0 pointer-events-none translate-x-full'
        }`}
      >
        <div className="p-5 flex flex-col justify-between min-h-full space-y-6">
          {/* 1. Header Bar */}
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
              <img
                src="/images/logo-dark.png"
                alt="The Scent Maverick"
                className="h-8 w-auto object-contain"
              />
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="w-9 h-9 rounded-full bg-white/[0.06] text-[#FAF6ED] hover:text-[#C5A059] flex items-center justify-center cursor-pointer border border-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 2. Shop Vault Big CTA Card */}
            <div className="py-4 space-y-2">
              <span className="text-[9px] uppercase font-black tracking-widest text-[#C5A059] block">
                The Vault Collections
              </span>
              <Link
                href="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="gold-button w-full py-3 px-4 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-between shadow-lg"
              >
                <div className="flex items-center gap-2">
                  <Crown className="w-4 h-4 text-[#0B0B0D]" />
                  <span>Shop All Fragrances ({PRODUCTS.length})</span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#0B0B0D]" />
              </Link>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  href="/#catalog"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-3 rounded-xl bg-[#141419] border border-white/10 active:border-[#C5A059] text-xs font-bold text-[#FAF6ED] text-center"
                >
                  Middle Eastern Oud
                </Link>
                <Link
                  href="/#catalog"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-3 rounded-xl bg-[#141419] border border-white/10 active:border-[#C5A059] text-xs font-bold text-[#FAF6ED] text-center"
                >
                  French Niche Icons
                </Link>
              </div>
            </div>

            {/* 3. Navigation Links List */}
            <nav className="space-y-1 pt-2 border-t border-white/[0.08]">
              {[
                { href: '/#notes', label: 'Olfactory Notes Showcase', icon: Compass },
                { href: '/#seasons', label: 'Signature Scent Matcher', icon: Sparkles },
                { href: '/#reels', label: 'Community Video Reels', icon: Flame },
                { href: '/about', label: 'The Maison Manifesto', icon: BookOpen },
                { href: '/contact', label: 'VIP Concierge Desk', icon: Mail },
                { href: '/#blog', label: 'Editorial Journal', icon: Sparkles },
              ].map((link, idx) => {
                const Icon = link.icon
                return (
                  <Link
                    key={idx}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-3 px-3.5 rounded-xl hover:bg-white/[0.04] text-xs font-bold uppercase tracking-wider text-[#FAF6ED] hover:text-[#C5A059] flex items-center justify-between transition-colors border border-transparent active:border-white/10"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-[#C5A059]" />
                      <span>{link.label}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#7A7268]" />
                  </Link>
                )
              })}
            </nav>
          </div>

          {/* 4. Bottom Footer & Direct Concierge Contacts */}
          <div className="pt-4 border-t border-white/[0.08] space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false)
                  onOpenAuth?.()
                }}
                className="py-3 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-bold text-[#FAF6ED] flex items-center justify-center gap-2 active:bg-white/[0.1]"
              >
                <User className="w-4 h-4 text-[#C5A059]" />
                <span>Account</span>
              </button>

              <a
                href="https://wa.me/918858984994?text=Hi%2C%20I%20want%20to%20inquire%20about%20a%20fragrance"
                target="_blank"
                rel="noopener noreferrer"
                className="py-3 rounded-xl bg-[#25D366]/15 border border-[#25D366]/40 text-xs font-bold text-[#25D366] flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            </div>

            <a
              href="tel:+918858984994"
              className="w-full py-3 rounded-xl bg-[#C5A059]/15 border border-[#C5A059]/40 text-xs font-bold text-[#FAF6ED] flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4 text-[#C5A059]" />
              <span>Direct Concierge: +91 8858984994</span>
            </a>

            <p className="text-[10px] text-center text-[#7A7268]">
              100% Sealed Bottles · Express Air Shipping Across India
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
