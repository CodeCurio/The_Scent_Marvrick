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
  LogOut,
  Shield,
} from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { PRODUCTS, Product, formatINR } from '@/data/fragrances'
import { ThemeToggle } from '@/components/ThemeToggle'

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
  const { user, signOut } = useAuth()
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState<number>(-1)
  const [fragrancesDropdownOpen, setFragrancesDropdownOpen] = useState(false)
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false)

  const isAdmin = user?.email === 'thescentmaverick@gmail.com' || user?.email?.includes('admin')

  const searchInputRef = useRef<HTMLInputElement>(null)
  const searchContainerRef = useRef<HTMLDivElement>(null)
  const userMenuRef = useRef<HTMLDivElement>(null)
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

  // Click outside to close search or user menu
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
      if (
        userMenuOpen &&
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isSearchOpen, userMenuOpen])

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
            : 'bg-background/95 backdrop-blur-md py-3.5 sm:py-4 border-b border-[#C5A059]/20'
        }`}
      >
        <div className="max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-6 flex lg:grid lg:grid-cols-[1fr_auto_1fr] items-center justify-between gap-3 relative min-h-[44px] sm:min-h-[56px] lg:min-h-[64px]">
          
          {/* 1. LEFT WORKSPACE: NAV LINKS */}
          <div className="hidden lg:flex items-center justify-start min-w-0 relative z-20">
            <nav className="flex items-center gap-6 xl:gap-8 text-[11px] xl:text-xs font-semibold uppercase tracking-[0.14em] text-[#D8D2C5] whitespace-nowrap">
              {/* Fragrances Mega Dropdown Trigger */}
              <div className="relative py-2 group">
                <Link href="/shop" className="inline-flex items-center gap-1.5 hover:text-[#C5A059] transition-colors relative py-1 text-foreground">
                  <span>Fragrances</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#C5A059] transition-transform duration-200 group-hover:rotate-180" />
                </Link>
                {/* Dropdown Menu */}
                <div className="absolute top-full left-0 w-[500px] bg-card border border-[#C5A059]/30 rounded-3xl p-4 shadow-[0_25px_60px_rgba(0,0,0,0.15),0_0_30px_rgba(197,160,89,0.15)] dark:shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_30px_rgba(197,160,89,0.15)] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 translate-y-2 group-hover:translate-y-0 z-50">
                  <div className="flex items-center justify-between pb-2.5 border-b border-[#C5A059]/20 mb-2.5">
                    <div className="flex items-center gap-1.5 text-[10px] uppercase font-extrabold text-[#C5A059] tracking-wider">
                      <Sparkles className="w-3 h-3" />
                      <span>Curated Vault Bottles</span>
                    </div>
                    <Link href="/shop" className="text-[10px] font-bold text-foreground hover:text-[#C5A059] flex items-center gap-1">
                      <span>Open Catalog ({PRODUCTS.length})</span>
                      <ArrowUpRight className="w-3 h-3 text-[#C5A059]" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {PRODUCTS.slice(0, 6).map((p: Product) => (
                      <Link key={p.id} href={`/product/${p.id}`} className="p-2 rounded-2xl bg-foreground/[0.03] hover:bg-[#C5A059]/15 border border-transparent hover:border-[#C5A059]/40 transition-all flex items-center gap-2.5 group/item">
                        <div className="relative w-9 h-11 shrink-0 bg-[#F5EEDB] rounded-lg p-0.5 flex items-center justify-center overflow-hidden">
                          <Image src={p.image} alt={p.name} fill className="object-contain mix-blend-multiply" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[9px] uppercase font-bold text-[#C5A059] truncate tracking-wider">{p.house}</p>
                          <h4 className="text-xs font-bold text-foreground group-hover/item:text-foreground truncate leading-tight">{p.name}</h4>
                          <span className="text-[10px] text-muted-foreground font-semibold">{formatINR(p.price)}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                  <div className="flex items-center gap-4 pt-3 mt-2 border-t border-[#C5A059]/20">
                    <Link href="/#catalog" className="text-xs text-foreground hover:text-[#C5A059] font-bold">Middle Eastern</Link>
                    <Link href="/#catalog" className="text-xs text-foreground hover:text-[#C5A059] font-bold">French Niche</Link>
                  </div>
                </div>
              </div>

              {/* Discover Dropdown */}
              <div className="relative py-2 group">
                <Link href="/shop" className="inline-flex items-center gap-1.5 hover:text-[#C5A059] transition-colors relative py-1 text-foreground cursor-pointer">
                  <span>Discover</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#C5A059] transition-transform duration-200 group-hover:rotate-180" />
                </Link>
                <div className="absolute top-full left-0 w-48 bg-card border border-primary/35 rounded-2xl p-3 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 translate-y-2 group-hover:translate-y-0 z-50 flex flex-col gap-3">
                  <Link href="/#notes" className="text-[11px] text-foreground hover:text-[#C5A059] font-bold tracking-wider">Notes</Link>
                  <Link href="/#blog" className="text-[11px] text-foreground hover:text-[#C5A059] font-bold tracking-wider">Journal</Link>
                </div>
              </div>

              {/* The Maison Dropdown */}
              <div className="relative py-2 group">
                <Link href="/about" className="inline-flex items-center gap-1.5 hover:text-[#C5A059] transition-colors relative py-1 text-foreground cursor-pointer">
                  <span>The Maison</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#C5A059] transition-transform duration-200 group-hover:rotate-180" />
                </Link>
                <div className="absolute top-full left-0 w-48 bg-card border border-primary/35 rounded-2xl p-3 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 translate-y-2 group-hover:translate-y-0 z-50 flex flex-col gap-3">
                  <Link href="/about" className="text-[11px] text-foreground hover:text-[#C5A059] font-bold tracking-wider">About Us</Link>
                  <Link href="/contact" className="text-[11px] text-foreground hover:text-[#C5A059] font-bold tracking-wider">Contact</Link>
                </div>
              </div>
            </nav>
          </div>

          {/* 2. CENTER: Brand Logo */}
          <div className="flex justify-center items-center group cursor-pointer z-10 pointer-events-auto shrink-0 order-first lg:order-none justify-self-center">
            <Link href="/" className="flex items-center py-0.5 px-2">
              <img
                src="/images/logo.png"
                alt="The Scent Maverick"
                className="h-10 sm:h-14 lg:h-16 w-auto object-contain dark:hidden transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <img
                src="/images/logo-dark.png"
                alt="The Scent Maverick"
                className="h-10 sm:h-14 lg:h-16 w-auto object-contain hidden dark:block transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </Link>
          </div>

          {/* 3. RIGHT ICONS & SEARCH */}
          <div className="flex items-center justify-end gap-2 sm:gap-4 flex-1 lg:flex-none min-w-0 z-20">
            {/* ── EXPANDING SEARCH CONTAINER ── */}
            <div
              ref={searchContainerRef}
              className={`relative flex items-center transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] z-20 ${
                isSearchOpen
                  ? 'w-60 sm:w-72 lg:w-64 xl:w-80'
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
                className={`w-full relative flex items-center rounded-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden cursor-pointer ${
                  isSearchOpen
                    ? 'bg-card border border-[#C5A059] shadow-[0_0_30px_rgba(197,160,89,0.3)] pl-3.5 pr-2 py-1.5'
                    : 'bg-foreground/[0.04] hover:bg-foreground/[0.08] border border-[#C5A059]/30 hover:border-[#C5A059] h-9 w-9 p-0 justify-center'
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
                  placeholder="Search fragrances, notes, brands..."
                  className={`bg-transparent text-xs text-foreground placeholder-[#7A7268] focus:outline-none font-medium transition-all duration-300 ${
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
                        className="p-1 rounded-full text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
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
                      className="p-1.5 rounded-full bg-white/[0.06] hover:bg-[#C5A059] text-foreground hover:text-[#0B0B0D] transition-all cursor-pointer"
                      title="Close Search (Esc)"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </form>

              {/* Rich Live Search Dropdown */}
              {isSearchOpen && (
                <div className="absolute top-full right-0 mt-2 bg-card border border-[#C5A059]/40 rounded-3xl p-4 shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_30px_rgba(197,160,89,0.15)] z-50 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200 w-[450px] max-w-[90vw]">
                  {searchQuery.trim() ? (
                    previewResults.length > 0 ? (
                      <>
                        <div className="flex items-center justify-between pb-2 border-b border-[#C5A059]/20 px-1">
                          <span className="text-[10px] uppercase font-extrabold text-[#C5A059] tracking-wider flex items-center gap-1.5">
                            <Sparkles className="w-3 h-3" />
                            <span>Vault Matches ({previewResults.length})</span>
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            Use <kbd className="px-1 py-0.5 rounded bg-foreground/[0.08] text-[9px]">↑</kbd> <kbd className="px-1 py-0.5 rounded bg-foreground/[0.08] text-[9px]">↓</kbd> to navigate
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
                                    : 'bg-foreground/[0.03] hover:bg-[#C5A059]/15 border-[#C5A059]/15 hover:border-[#C5A059]/40'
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
                                  <h4 className="text-xs font-bold text-foreground group-hover:text-foreground truncate leading-tight">
                                    {p.name}
                                  </h4>
                                  <span className="text-[10px] text-muted-foreground font-semibold">
                                    {formatINR(p.price)}
                                  </span>
                                </div>
                              </Link>
                            )
                          })}
                        </div>

                        <div className="pt-2 border-t border-[#C5A059]/20 flex items-center justify-between text-xs px-1">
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
                        <p className="font-bold text-foreground">No fragrances found for &ldquo;{searchQuery}&rdquo;</p>
                        <p className="text-muted-foreground text-[11px]">Try searching by notes like &ldquo;Oud&rdquo;, &ldquo;Vanilla&rdquo; or brand &ldquo;Afnan&rdquo;</p>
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
                            className="px-3 py-1 rounded-xl bg-foreground/[0.04] hover:bg-[#C5A059]/20 border border-foreground/10 hover:border-[#C5A059]/40 text-xs font-semibold text-foreground hover:text-foreground transition-all cursor-pointer"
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

            {/* Phone / Concierge (Desktop) */}
            <a
              href="tel:+918858984994"
              className={`hidden xl:flex items-center gap-2 whitespace-nowrap text-xs font-semibold text-foreground hover:text-[#C5A059] bg-foreground/[0.04] hover:bg-foreground/[0.08] px-3.5 py-1.5 rounded-full transition-all border border-[#C5A059]/25 hover:border-[#C5A059]/50 shadow-sm shrink-0 ${
                isSearchOpen ? 'opacity-0 pointer-events-none max-w-0 px-0 overflow-hidden border-0' : 'opacity-100'
              }`}
            >
              <Phone className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
              <span className="tracking-wide text-[11px] font-sans-brand whitespace-nowrap">+91 8858984994</span>
            </a>

            {/* Mobile Search Icon Trigger */}
            <button
              onClick={() => setIsMobileSearchOpen(true)}
              aria-label="Search Fragrances"
              className="w-8 h-8 rounded-full bg-foreground/[0.04] hover:bg-foreground/[0.08] text-foreground hover:text-[#C5A059] lg:hidden flex items-center justify-center cursor-pointer border border-[#C5A059]/30 shrink-0 aspect-square"
            >
              <Search className="w-3.5 h-3.5 text-[#C5A059]" />
            </button>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* User Account / Auth Dropdown Trigger */}
            <div ref={userMenuRef} className="relative hidden sm:block">
              {user ? (
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  aria-label="User Account Menu"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#C5A059]/20 hover:bg-[#C5A059]/30 text-[#C5A059] border border-[#C5A059]/60 hover:border-[#C5A059] flex items-center justify-center font-black text-xs uppercase shadow-md transition-all cursor-pointer aspect-square hover:scale-105"
                >
                  {user.user_metadata?.full_name?.[0] || user.email?.[0] || 'M'}
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={(e) => {
                    if (onOpenAuth) {
                      e.preventDefault()
                      onOpenAuth()
                    }
                  }}
                  aria-label="Sign In"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-foreground/[0.04] hover:bg-foreground/[0.08] text-foreground hover:text-[#C5A059] hover:scale-105 transition-all flex items-center justify-center cursor-pointer border border-[#C5A059]/25 hover:border-[#C5A059]/50 shadow-sm shrink-0 aspect-square"
                >
                  <User className="w-4 h-4" />
                </Link>
              )}

              {/* User Dropdown Menu */}
              {user && userMenuOpen && (
                <div className="absolute top-full right-0 mt-2.5 w-64 bg-card border border-[#C5A059]/40 rounded-3xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-50 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                  {/* User Info Header */}
                  <div className="pb-3 border-b border-[#C5A059]/20 space-y-1">
                    <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full gold-badge text-[9px] uppercase font-extrabold tracking-wider">
                      <Crown className="w-3 h-3 text-[#C5A059]" /> VIP Society Member
                    </div>
                    <p className="text-xs font-bold text-foreground truncate mt-1">
                      {user.user_metadata?.full_name || 'VIP Connoisseur'}
                    </p>
                    <p className="text-[10px] text-muted-foreground truncate">
                      {user.email}
                    </p>
                  </div>

                  {/* Navigation Links */}
                  <div className="space-y-1 text-xs">
                    <Link
                      href="/shop"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center justify-between p-2 rounded-xl text-foreground hover:text-[#C5A059] hover:bg-foreground/[0.04] transition-colors font-medium"
                    >
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                        <span>Vault Fragrances</span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                    </Link>

                    {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center justify-between p-2 rounded-xl text-foreground hover:text-[#C5A059] hover:bg-foreground/[0.04] transition-colors font-medium"
                    >
                      <div className="flex items-center gap-2">
                        <Shield className="w-3.5 h-3.5 text-[#C5A059]" />
                        <span>Admin Portal</span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                    </Link>
                    )}
                  </div>

                  {/* Sign Out Button */}
                  <div className="pt-2 border-t border-[#C5A059]/20">
                    <button
                      type="button"
                      onClick={async () => {
                        await signOut()
                        setUserMenuOpen(false)
                      }}
                      className="w-full flex items-center justify-center gap-2 p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Cart Trigger */}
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
                <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-background text-foreground font-extrabold text-[9px] sm:text-[10px] flex items-center justify-center -mr-1 shrink-0">
                  {totalCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open mobile menu"
              className="p-2 rounded-full bg-foreground/[0.05] text-foreground hover:text-[#C5A059] lg:hidden border border-[#C5A059]/30 transition-colors shrink-0 aspect-square cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* ── FULL SCREEN LUXURY MOBILE NAVIGATION DRAWER ── */}
      <div
        className={`fixed inset-0 z-[9999] bg-background lg:hidden flex flex-col justify-between overflow-y-auto transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          mobileMenuOpen
            ? 'opacity-100 pointer-events-auto translate-x-0'
            : 'opacity-0 pointer-events-none translate-x-full'
        }`}
      >
        <div className="p-5 flex flex-col justify-between min-h-full space-y-6">
          {/* 1. Header Bar */}
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-[#C5A059]/20">
              <div className="px-2">
                <img
                  src="/images/logo.png"
                  alt="The Scent Maverick"
                  className="h-7 w-auto object-contain dark:hidden"
                />
                <img
                  src="/images/logo-dark.png"
                  alt="The Scent Maverick"
                  className="h-7 w-auto object-contain hidden dark:block"
                />
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="w-9 h-9 rounded-full bg-foreground/[0.06] text-foreground hover:text-[#C5A059] flex items-center justify-center cursor-pointer border border-[#C5A059]/30"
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
                  className="p-3 rounded-xl bg-secondary border border-foreground/10 active:border-[#C5A059] text-xs font-bold text-foreground text-center"
                >
                  Middle Eastern Oud
                </Link>
                <Link
                  href="/#catalog"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-3 rounded-xl bg-secondary border border-foreground/10 active:border-[#C5A059] text-xs font-bold text-foreground text-center"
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
                    className="py-3 px-3.5 rounded-xl hover:bg-foreground/[0.04] text-xs font-bold uppercase tracking-wider text-foreground hover:text-[#C5A059] flex items-center justify-between transition-colors border border-transparent active:border-foreground/10"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-[#C5A059]" />
                      <span>{link.label}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </Link>
                )
              })}
            </nav>
          </div>

          {/* 4. Bottom Footer & Direct Concierge Contacts */}
          <div className="pt-4 border-t border-white/[0.08] space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {user ? (
                <button
                  onClick={async () => {
                    await signOut()
                    setMobileMenuOpen(false)
                  }}
                  className="py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs font-bold text-red-400 flex items-center justify-center gap-2 active:bg-red-500/20 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 rounded-xl bg-foreground/[0.05] border border-foreground/10 text-xs font-bold text-foreground flex items-center justify-center gap-2 active:bg-white/[0.1]"
                >
                  <User className="w-4 h-4 text-[#C5A059]" />
                  <span>Sign In</span>
                </Link>
              )}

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
              className="w-full py-3 rounded-xl bg-[#C5A059]/15 border border-[#C5A059]/40 text-xs font-bold text-foreground flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4 text-[#C5A059]" />
              <span>Direct Concierge: +91 8858984994</span>
            </a>

            <p className="text-[10px] text-center text-muted-foreground">
              100% Sealed Bottles · Express Air Shipping Across India
            </p>
          </div>
        </div>
      </div>

      {/* ── MOBILE FULL-SCREEN SEARCH OVERLAY ── */}
      {isMobileSearchOpen && (
        <div className="fixed inset-0 z-[9999] bg-background flex flex-col lg:hidden animate-in fade-in duration-200">
          {/* Header */}
          <div className="flex items-center gap-3 p-4 border-b border-[#C5A059]/20">
            <Search className="w-4 h-4 text-[#C5A059] shrink-0" />
            <input
              autoFocus
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setSelectedIndex(-1)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchQuery.trim()) {
                  router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`)
                  setIsMobileSearchOpen(false)
                  setSearchQuery('')
                  setSelectedIndex(-1)
                } else if (e.key === 'Escape') {
                  setIsMobileSearchOpen(false)
                  setSearchQuery('')
                  setSelectedIndex(-1)
                }
              }}
              placeholder="Search fragrances, notes, brands..."
              className="flex-1 bg-transparent text-sm text-foreground placeholder-[#7A7268] focus:outline-none font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => { setSearchQuery(''); setSelectedIndex(-1) }}
                className="p-1 rounded-full text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setIsMobileSearchOpen(false)
                setSearchQuery('')
                setSelectedIndex(-1)
              }}
              className="w-9 h-9 rounded-full bg-foreground/[0.06] text-foreground hover:text-[#C5A059] flex items-center justify-center border border-[#C5A059]/30 transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Results / Trending */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {searchQuery.trim() ? (
              previewResults.length > 0 ? (
                <>
                  <div className="flex items-center gap-1.5 text-[10px] uppercase font-extrabold text-[#C5A059] tracking-wider">
                    <Sparkles className="w-3 h-3" />
                    <span>Vault Matches ({previewResults.length})</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {previewResults.map((p: Product, idx) => (
                      <Link
                        key={p.id}
                        href={`/product/${p.id}`}
                        onClick={() => {
                          setIsMobileSearchOpen(false)
                          setSearchQuery('')
                          setSelectedIndex(-1)
                        }}
                        className="p-2.5 rounded-2xl border bg-foreground/[0.03] hover:bg-[#C5A059]/15 border-[#C5A059]/15 hover:border-[#C5A059]/40 transition-all flex items-center gap-3"
                      >
                        <div className="relative w-10 h-12 shrink-0 bg-[#F5EEDB] rounded-lg p-1 flex items-center justify-center overflow-hidden">
                          <Image src={p.image} alt={p.name} fill className="object-contain p-0.5 mix-blend-multiply" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[9px] uppercase font-bold text-[#C5A059] truncate tracking-wider">{p.house}</p>
                          <h4 className="text-xs font-bold text-foreground truncate leading-tight">{p.name}</h4>
                          <span className="text-[10px] text-muted-foreground font-semibold">{formatINR(p.price)}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`)
                      setIsMobileSearchOpen(false)
                      setSearchQuery('')
                      setSelectedIndex(-1)
                    }}
                    className="w-full text-xs font-bold text-[#C5A059] hover:underline flex items-center justify-center gap-1 py-2"
                  >
                    <span>Explore all results in Vault</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <div className="py-10 text-center space-y-1 text-xs">
                  <p className="font-bold text-foreground">No fragrances found for &ldquo;{searchQuery}&rdquo;</p>
                  <p className="text-muted-foreground text-[11px]">Try searching by notes like &ldquo;Oud&rdquo;, &ldquo;Vanilla&rdquo; or brand &ldquo;Afnan&rdquo;</p>
                </div>
              )
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 text-[10px] uppercase font-extrabold text-[#C5A059] tracking-wider">
                  <TrendingUp className="w-3 h-3" />
                  <span>Trending In The Vault</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {TRENDING_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setSearchQuery(term)}
                      className="px-3 py-1.5 rounded-xl bg-foreground/[0.04] hover:bg-[#C5A059]/20 border border-foreground/10 hover:border-[#C5A059]/40 text-xs font-semibold text-foreground transition-all cursor-pointer"
                    >
                      ✦ {term}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
