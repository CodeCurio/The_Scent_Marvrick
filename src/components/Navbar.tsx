'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronDown,
  Search,
  Heart,
  Sun,
  Moon,
  LogOut,
  Shield,
} from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { PRODUCTS, Product, formatINR } from '@/data/fragrances'
import { useTheme } from 'next-themes'
import {
  getStoredSettings,
  DEFAULT_STORE_SETTINGS,
  StoreSettings,
  getStoredBrands,
  INITIAL_BRAND_PARTNERS,
  BrandPartner,
  getStoredProducts,
} from '@/lib/services/storeService'

interface NavbarProps {
  onOpenAuth?: () => void
}

// Brand Houses list for the BRANDS dropdown
const BRANDS_LIST = [
  { name: 'Lattafa', origin: 'UAE · Dubai', link: '/shop?q=lattafa' },
  { name: 'Armaf', origin: 'UAE · Dubai', link: '/shop?q=armaf' },
  { name: 'Afnan', origin: 'UAE · Dubai', link: '/shop?q=afnan' },
  { name: 'Ahmed Al Maghribi', origin: 'UAE · Dubai', link: '/shop?q=ahmed' },
  { name: 'Christian Dior', origin: 'Paris · France', link: '/shop?q=dior' },
  { name: 'Tom Ford', origin: 'USA / Switzerland', link: '/shop?q=tom+ford' },
  { name: 'Parfums de Marly', origin: 'Paris · France', link: '/shop?q=layton' },
  { name: 'Maison Francis Kurkdjian', origin: 'Paris · France', link: '/shop?q=baccarat' },
]

// Middle Eastern category list
const MIDDLE_EASTERN_COLLECTIONS = [
  { title: 'Middle Eastern Extrait & EDP', sub: 'Aged agarwood & royal saffron', href: '/shop?category=middle-eastern' },
  { title: 'Aged Cambodian Oud', sub: 'Dark resinous 16H+ sillage', href: '/shop?q=oud' },
  { title: 'Persian Saffron & Amber', sub: 'Warm golden royalty blends', href: '/shop?q=saffron' },
  { title: 'Royal Taif Rose', sub: 'Velvet floral Arabian blends', href: '/shop?q=rose' },
]

// French Niche category list
const FRENCH_COLLECTIONS = [
  { title: 'French Niche Rare Drops', sub: 'Master Parisian haute perfumery', href: '/shop?category=french-niche' },
  { title: 'Bourbon Vanilla & Spices', sub: 'Warm intimate date night accords', href: '/shop?q=vanilla' },
  { title: 'Calabrian Bergamot Fresh', sub: 'Sparkling high-heat citrus blends', href: '/shop?q=bergamot' },
  { title: 'Parisian Blue Lavender', sub: 'Aristocratic noble barbershop', href: '/shop?category=french-niche' },
]

// Rare Niche list
const NICHE_COLLECTIONS = [
  { title: 'Beast-Mode Extraits (30%+ Oil)', sub: 'Engineered for non-stop projection', href: '/shop?q=elixir' },
  { title: 'Pure Parfum Elixirs', sub: 'Uncompromising oil concentration', href: '/shop?q=elixir' },
  { title: 'Private VIP Reserves', sub: 'Direct from boutique vaults', href: '/shop?q=elixir' },
  { title: 'High-Heat Summer Aquatics', sub: 'Marine accords crafted for heat', href: '/shop?q=aquatic' },
]

export default function Navbar({ onOpenAuth }: NavbarProps) {
  const router = useRouter()
  const { totalCount, setIsCartOpen } = useCart()
  const { user, signOut } = useAuth()
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const isDark = mounted ? (resolvedTheme || theme) === 'dark' : false

  const [activeDropdown, setActiveDropdown] = useState<'brands' | 'me' | 'french' | 'niche' | null>(null)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS)
  const [headerBrands, setHeaderBrands] = useState<BrandPartner[]>(INITIAL_BRAND_PARTNERS.filter((b) => b.showInHeader && b.active))
  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS)

  const isAdmin = user?.email === 'thescentmaverick@gmail.com' || user?.email?.includes('admin')

  const searchInputRef = useRef<HTMLInputElement>(null)
  const searchContainerRef = useRef<HTMLDivElement>(null)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    setMounted(true)
    const loadCms = () => {
      getStoredSettings().then(setStoreSettings)
      getStoredBrands().then((list) => setHeaderBrands(list.filter((b) => b.showInHeader && b.active)))
    }
    const loadProducts = () => {
      getStoredProducts().then(setProductsList)
    }
    loadCms()
    loadProducts()

    const handleSettingsUpdate = (e: CustomEvent<StoreSettings>) => {
      if (e.detail) setStoreSettings(e.detail)
    }

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30)
    }
    window.addEventListener('scroll', handleScroll)
    window.addEventListener('tsm-settings-updated' as any, handleSettingsUpdate)
    window.addEventListener('tsm-cms-updated', loadCms)
    window.addEventListener('tsm-products-updated', loadProducts)
    window.addEventListener('storage', loadProducts)
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('tsm-settings-updated' as any, handleSettingsUpdate)
      window.removeEventListener('tsm-cms-updated', loadCms)
      window.removeEventListener('tsm-products-updated', loadProducts)
      window.removeEventListener('storage', loadProducts)
    }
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

  // Click outside to close menus
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        isSearchOpen &&
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsSearchOpen(false)
        setSearchQuery('')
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

  const previewResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []
    return productsList.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.house.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.notes?.some((n) => n.toLowerCase().includes(q))
    ).slice(0, 4)
  }, [searchQuery, productsList])

  const handleDropdownEnter = (menu: 'brands' | 'me' | 'french' | 'niche') => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current)
    setActiveDropdown(menu)
  }

  const handleDropdownLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null)
    }, 200)
  }

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`)
      setIsSearchOpen(false)
      setSearchQuery('')
    }
  }

  return (
    <>
      <header className="relative w-full z-40 bg-background transition-colors pt-2 sm:pt-3 pb-2.5">
        {/* ── 1. PROMINENT, PRESTIGIOUS BRAND LOGO LOCKUP ── */}
        <div className="max-w-7xl mx-auto px-4 flex flex-col items-center justify-center pb-2.5 sm:pb-3.5">
          <Link href="/" className="group flex flex-col items-center cursor-pointer select-none">
            {/* Authentic Brand Logo Image with light/dark adaptation matching CMS */}
            <img
              src={
                isDark
                  ? storeSettings.logoDarkUrl || '/images/logo-dark.png'
                  : storeSettings.logoLightUrl || '/images/logo.png'
              }
              alt="The Scent Maverick"
              className="h-14 sm:h-16 lg:h-20 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02] drop-shadow-[0_4px_16px_rgba(200,173,119,0.18)]"
            />
          </Link>
        </div>

        {/* ── 2. EXTRA-WIDE LUXURY FLOATING CAPSULE NAVIGATION BAR (03 — Floating Navigation) ── */}
        <div
          className={`w-[96%] max-w-[1680px] mx-auto px-1 sm:px-2 transition-all duration-300 ${
            isScrolled ? 'sticky top-2 sm:top-3 z-50' : 'relative'
          }`}
        >
          <div className="w-full rounded-full bg-[#0E3332]/95 backdrop-blur-2xl border border-[#C8AD77]/35 shadow-[0_12px_35px_rgba(7,24,23,0.55),0_0_20px_rgba(200,173,119,0.12)] px-6 sm:px-9 lg:px-12 py-3 sm:py-3.5 flex items-center justify-between gap-6 transition-all">
            
            {/* ── LEFT DESKTOP NAV DROPDOWN ITEMS (Generous Horizontal Spacing) ── */}
            <nav className="hidden lg:flex items-center gap-7 xl:gap-11 2xl:gap-14 text-xs font-bold uppercase tracking-[0.18em] text-[#CAD8D5] whitespace-nowrap">
              {/* BRANDS ▾ */}
              <div
                className="relative py-1 cursor-pointer"
                onMouseEnter={() => handleDropdownEnter('brands')}
                onMouseLeave={handleDropdownLeave}
              >
                <div className="flex items-center gap-1.5 hover:text-[#C8AD77] transition-colors">
                  <span>BRANDS</span>
                  <ChevronDown className="w-3 h-3 text-[#C8AD77]" />
                </div>

                {/* Brands Dropdown */}
                {activeDropdown === 'brands' && (
                  <div className="absolute top-full left-0 mt-3 w-80 rounded-3xl bg-[#0E3332] border border-[#C8AD77]/35 p-4 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
                    <p className="text-[9px] uppercase font-black text-[#C8AD77] tracking-widest pb-2 border-b border-[#2D615C]">
                      Curated Fragrance Houses
                    </p>
                    <div className="grid grid-cols-2 gap-2 mt-2.5 max-h-80 overflow-y-auto">
                      {(headerBrands.length > 0 ? headerBrands : BRANDS_LIST).map((b) => {
                        const logoSrc =
                          'logoUrl' in b && typeof b.logoUrl === 'string' && b.logoUrl.trim()
                            ? b.logoUrl
                            : null
                        return (
                          <Link
                            key={b.name}
                            href={b.link}
                            onClick={() => setActiveDropdown(null)}
                            className="p-2 rounded-xl bg-white/[0.03] hover:bg-[#C8AD77]/15 border border-transparent hover:border-[#C8AD77]/30 transition-all text-left group flex items-center gap-2"
                          >
                            {logoSrc && (
                              <img
                                src={logoSrc}
                                alt={b.name}
                                className="w-6 h-6 rounded-md object-contain bg-white/90 p-0.5 shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-[#F7F2E7] group-hover:text-[#F0E2C8] block truncate">
                                {b.name}
                              </span>
                              <span className="text-[9px] text-[#CAD8D5]/70 block truncate">
                                {b.origin}
                              </span>
                            </div>
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* MIDDLE EASTERN ▾ */}
              <div
                className="relative py-1 cursor-pointer"
                onMouseEnter={() => handleDropdownEnter('me')}
                onMouseLeave={handleDropdownLeave}
              >
                <div className="flex items-center gap-1.5 hover:text-[#C8AD77] transition-colors">
                  <span>MIDDLE EASTERN</span>
                  <ChevronDown className="w-3 h-3 text-[#C8AD77]" />
                </div>

                {/* Middle Eastern Dropdown */}
                {activeDropdown === 'me' && (
                  <div className="absolute top-full left-0 mt-3 w-80 rounded-3xl bg-[#0E3332] border border-[#C8AD77]/35 p-4 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150 space-y-2">
                    <p className="text-[9px] uppercase font-black text-[#C8AD77] tracking-widest pb-2 border-b border-[#2D615C]">
                      Arabian Oud & Extrait Collections
                    </p>
                    {MIDDLE_EASTERN_COLLECTIONS.map((c) => (
                      <Link
                        key={c.title}
                        href={c.href}
                        onClick={() => setActiveDropdown(null)}
                        className="p-2 rounded-xl bg-white/[0.03] hover:bg-[#C8AD77]/15 block transition-all group"
                      >
                        <span className="text-xs font-bold text-[#F7F2E7] group-hover:text-[#F0E2C8] block">
                          {c.title}
                        </span>
                        <span className="text-[10px] text-[#CAD8D5]/70 block">
                          {c.sub}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* FRENCH ▾ */}
              <div
                className="relative py-1 cursor-pointer"
                onMouseEnter={() => handleDropdownEnter('french')}
                onMouseLeave={handleDropdownLeave}
              >
                <div className="flex items-center gap-1.5 hover:text-[#C8AD77] transition-colors">
                  <span>FRENCH</span>
                  <ChevronDown className="w-3 h-3 text-[#C8AD77]" />
                </div>

                {/* French Dropdown */}
                {activeDropdown === 'french' && (
                  <div className="absolute top-full left-0 mt-3 w-80 rounded-3xl bg-[#0E3332] border border-[#C8AD77]/35 p-4 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150 space-y-2">
                    <p className="text-[9px] uppercase font-black text-[#C8AD77] tracking-widest pb-2 border-b border-[#2D615C]">
                      Parisian Haute Parfumerie
                    </p>
                    {FRENCH_COLLECTIONS.map((c) => (
                      <Link
                        key={c.title}
                        href={c.href}
                        onClick={() => setActiveDropdown(null)}
                        className="p-2 rounded-xl bg-white/[0.03] hover:bg-[#C8AD77]/15 block transition-all group"
                      >
                        <span className="text-xs font-bold text-[#F7F2E7] group-hover:text-[#F0E2C8] block">
                          {c.title}
                        </span>
                        <span className="text-[10px] text-[#CAD8D5]/70 block">
                          {c.sub}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* NICHE ▾ */}
              <div
                className="relative py-1 cursor-pointer"
                onMouseEnter={() => handleDropdownEnter('niche')}
                onMouseLeave={handleDropdownLeave}
              >
                <div className="flex items-center gap-1.5 hover:text-[#C8AD77] transition-colors">
                  <span>NICHE</span>
                  <ChevronDown className="w-3 h-3 text-[#C8AD77]" />
                </div>

                {/* Niche Dropdown */}
                {activeDropdown === 'niche' && (
                  <div className="absolute top-full left-0 mt-3 w-80 rounded-3xl bg-[#0E3332] border border-[#C8AD77]/35 p-4 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150 space-y-2">
                    <p className="text-[9px] uppercase font-black text-[#C8AD77] tracking-widest pb-2 border-b border-[#2D615C]">
                      Beast-Mode & Private Blends
                    </p>
                    {NICHE_COLLECTIONS.map((c) => (
                      <Link
                        key={c.title}
                        href={c.href}
                        onClick={() => setActiveDropdown(null)}
                        className="p-2 rounded-xl bg-white/[0.03] hover:bg-[#C8AD77]/15 block transition-all group"
                      >
                        <span className="text-xs font-bold text-[#F7F2E7] group-hover:text-[#F0E2C8] block">
                          {c.title}
                        </span>
                        <span className="text-[10px] text-[#CAD8D5]/70 block">
                          {c.sub}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </nav>

            {/* ── MOBILE MENU TRIGGER (< lg screens) ── */}
            <div className="lg:hidden flex items-center">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] text-xs font-bold text-[#F7F2E7] hover:text-[#C8AD77] border border-[#C8AD77]/30 cursor-pointer"
                aria-label="Open Mobile Menu"
              >
                <Menu className="w-3.5 h-3.5 text-[#C8AD77]" />
                <span className="text-[10px] uppercase font-extrabold tracking-wider">MENU</span>
              </button>
            </div>

            {/* ── VERTICAL HAIRLINE DIVIDER ── */}
            <div className="hidden lg:block h-5 w-px bg-[#C8AD77]/35 shrink-0" />

            {/* ── RIGHT UTILITY CONTROLS ── */}
            <div className="flex items-center gap-2.5 sm:gap-4 xl:gap-5">
              {/* 1. Search Icon / Button */}
              <div ref={searchContainerRef} className="relative">
                <button
                  onClick={() => setIsSearchOpen(!isSearchOpen)}
                  aria-label="Open Search"
                  className="w-8 h-8 rounded-full bg-white/[0.05] hover:bg-[#C8AD77]/20 border border-[#C8AD77]/30 flex items-center justify-center text-[#C8AD77] hover:scale-105 transition-all cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>

                {/* Inline Search Flyout */}
                {isSearchOpen && (
                  <div className="absolute top-full right-0 mt-3 w-72 sm:w-80 p-3 rounded-2xl bg-[#0E3332] border border-[#C8AD77]/40 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
                    <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                      <input
                        ref={searchInputRef}
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search perfumes, oud, notes..."
                        className="w-full bg-white/[0.08] border border-[#2D615C] rounded-xl px-3 py-1.5 text-xs text-[#F7F2E7] placeholder-[#CAD8D5]/75 focus:outline-none focus:border-[#C8AD77] caret-[#C8AD77]"
                      />
                      <button
                        type="submit"
                        className="gold-button px-3 py-1.5 rounded-xl text-[10px] font-black uppercase cursor-pointer shrink-0"
                      >
                        Find
                      </button>
                    </form>

                    {/* Quick Suggestions */}
                    {previewResults.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-[#2D615C] space-y-1">
                        {previewResults.map((p) => (
                          <Link
                            key={p.id}
                            href={`/product/${p.id}`}
                            onClick={() => {
                              setIsSearchOpen(false)
                              setSearchQuery('')
                            }}
                            className="flex items-center justify-between p-1.5 rounded-lg hover:bg-white/[0.08] text-xs font-bold text-[#F7F2E7]"
                          >
                            <span className="truncate">{p.name}</span>
                            <span className="text-[10px] text-[#C8AD77] font-semibold">{formatINR(p.price)}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 2. Wishlist Icon / Link */}
              <Link
                href="/shop?saved=1"
                aria-label="Wishlist"
                className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-bold text-[#CAD8D5] hover:text-[#F0E2C8] hover:bg-white/[0.06] transition-colors group cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 text-[#C8AD77] group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-extrabold uppercase tracking-wider hidden md:inline">
                  WISHLIST
                </span>
              </Link>

              {/* 3. Luxury Sun / Moon Pill Switch (☀️ ⚬ 🌙 matching Client Mockup) */}
              {mounted ? (
                <button
                  onClick={() => setTheme(isDark ? 'light' : 'dark')}
                  aria-label="Toggle Theme"
                  className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-[#C8AD77]/30 transition-all cursor-pointer group"
                  title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                >
                  <Sun
                    className={`w-3.5 h-3.5 transition-all ${
                      !isDark
                        ? 'text-[#F0E2C8] scale-110 drop-shadow-[0_0_8px_rgba(200,173,119,0.8)]'
                        : 'text-[#CAD8D5]/50 group-hover:text-[#CAD8D5]'
                    }`}
                  />
                  <div className="relative w-7 h-3.5 rounded-full bg-black/60 border border-[#C8AD77]/40 p-0.5 flex items-center transition-colors">
                    <div
                      className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r from-[#DFCDA4] to-[#C8AD77] shadow-[0_1px_4px_rgba(0,0,0,0.5)] transition-transform duration-300 ease-out ${
                        isDark ? 'translate-x-3.5' : 'translate-x-0'
                      }`}
                    />
                  </div>
                  <Moon
                    className={`w-3.5 h-3.5 transition-all ${
                      isDark
                        ? 'text-[#C8AD77] scale-110 drop-shadow-[0_0_8px_rgba(200,173,119,0.8)]'
                        : 'text-[#CAD8D5]/50 group-hover:text-[#CAD8D5]'
                    }`}
                  />
                </button>
              ) : (
                <div className="w-16 h-7" />
              )}

              {/* 4. Profile / Concierge Button (L / User) */}
              <div ref={userMenuRef} className="relative">
                <button
                  onClick={() => {
                    if (user) {
                      setUserMenuOpen(!userMenuOpen)
                    } else if (onOpenAuth) {
                      onOpenAuth()
                    } else {
                      router.push('/login')
                    }
                  }}
                  aria-label="User Account"
                  className="w-7.5 h-7.5 rounded-full bg-white/[0.05] hover:bg-[#C8AD77]/20 border border-[#C8AD77]/30 flex items-center justify-center text-[#C8AD77] hover:scale-105 transition-all cursor-pointer font-bold text-xs"
                >
                  {user ? (
                    <span className="text-[10px] font-black text-[#F0E2C8]">
                      {(user.user_metadata?.full_name || user.email || 'U')[0].toUpperCase()}
                    </span>
                  ) : (
                    <User className="w-3.5 h-3.5 text-[#C8AD77]" />
                  )}
                </button>

                {/* User Dropdown */}
                {user && userMenuOpen && (
                  <div className="absolute top-full right-0 mt-3 w-52 p-3 rounded-2xl bg-[#0E3332] border border-[#C8AD77]/40 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150 space-y-2">
                    <div className="pb-2 border-b border-[#2D615C]">
                      <p className="text-xs font-bold text-[#F7F2E7] truncate">
                        {user.user_metadata?.full_name || 'VIP Member'}
                      </p>
                      <p className="text-[10px] text-[#CAD8D5]/70 truncate">{user.email}</p>
                    </div>

                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white/[0.06] text-xs font-bold text-[#C8AD77]"
                      >
                        <Shield className="w-3.5 h-3.5" />
                        <span>Admin Portal</span>
                      </Link>
                    )}

                    <button
                      onClick={() => {
                        signOut()
                        setUserMenuOpen(false)
                      }}
                      className="w-full flex items-center gap-2 p-1.5 rounded-lg hover:bg-red-500/10 text-xs font-bold text-red-400 cursor-pointer text-left"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>

              {/* 5. Golden Brass Bag Pill: [ 👜 BAG (count) ] */}
              <button
                onClick={() => setIsCartOpen(true)}
                aria-label={`Open Bag with ${totalCount} items`}
                className="gold-button rounded-full px-3 sm:px-4 py-1.5 flex items-center gap-1.5 text-xs font-black tracking-wider shadow-md hover:scale-105 active:scale-95 transition-transform cursor-pointer shrink-0"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#0E3231]" />
                <span className="hidden xs:inline text-[11px] font-extrabold uppercase">BAG</span>
                <span className="w-4 h-4 rounded-full bg-[#0E3231] text-[#F0E2C8] text-[10px] font-black flex items-center justify-center">
                  {totalCount}
                </span>
              </button>

            </div>

          </div>
        </div>
      </header>

      {/* ── 3. FULL-SCREEN MOBILE NAVIGATION OVERLAY ── */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-[#0E3231]/98 backdrop-blur-2xl flex flex-col justify-between p-6 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-4 border-b border-[#2D615C]">
            <span className="font-display text-lg font-bold tracking-widest text-[#F0E2C8]">
              THE SCENT MAVERICK
            </span>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-full bg-white/[0.08] text-[#F7F2E7] hover:text-[#C8AD77] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-6 overflow-y-auto py-6">
            <div>
              <p className="text-[10px] uppercase font-black tracking-widest text-[#C8AD77] mb-3">
                Collections
              </p>
              <div className="space-y-3 text-lg font-display font-bold">
                <Link
                  href="/shop?category=middle-eastern"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-[#F7F2E7] hover:text-[#C8AD77]"
                >
                  Middle Eastern Extraits
                </Link>
                <Link
                  href="/shop?category=french-niche"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-[#F7F2E7] hover:text-[#C8AD77]"
                >
                  French Niche & Parisian Drops
                </Link>
                <Link
                  href="/shop?q=elixir"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-[#F7F2E7] hover:text-[#C8AD77]"
                >
                  Beast-Mode Extraits
                </Link>
                <Link
                  href="/shop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-[#F7F2E7] hover:text-[#C8AD77]"
                >
                  View All Masterpieces ({PRODUCTS.length})
                </Link>
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase font-black tracking-widest text-[#C8AD77] mb-3">
                Featured Houses
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-[#CAD8D5]">
                {BRANDS_LIST.map((b) => (
                  <Link
                    key={b.name}
                    href={b.link}
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2.5 rounded-xl bg-white/[0.04] border border-[#2D615C]"
                  >
                    {b.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#2D615C] space-y-2">
              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm font-bold text-[#F7F2E7]"
              >
                The Maverick Manifesto (About)
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm font-bold text-[#F7F2E7]"
              >
                Concierge Contact
              </Link>
            </div>
          </div>

          <div className="pt-4 border-t border-[#2D615C] flex items-center justify-between">
            {mounted ? (
              <button
                onClick={() => setTheme(isDark ? 'light' : 'dark')}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.05] border border-[#C8AD77]/30 text-xs font-bold text-[#CAD8D5] hover:text-[#F0E2C8] cursor-pointer"
              >
                {isDark ? (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[#C8AD77]" />
                    <span>Dark Mode</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[#C8AD77]" />
                    <span>Light Mode</span>
                  </>
                )}
              </button>
            ) : (
              <span className="text-xs text-[#CAD8D5]">100% Sealed Original Bottles</span>
            )}
            <button
              onClick={() => {
                setMobileMenuOpen(false)
                setIsCartOpen(true)
              }}
              className="gold-button px-4 py-2 rounded-xl text-xs font-black uppercase flex items-center gap-2"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#0E3231]" />
              <span>Bag ({totalCount})</span>
            </button>
          </div>
        </div>
      )}
    </>
  )
}
