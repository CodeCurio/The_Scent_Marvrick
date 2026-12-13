'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  ShoppingBag,
  User,
  Menu,
  X,
  Search,
  Heart,
  Sun,
  Moon,
  LogOut,
  Shield,
  Package,
  MapPin,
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

// Fallback Brand Houses list for the BRANDS dropdown (matches curated houses)
const BRANDS_LIST = INITIAL_BRAND_PARTNERS.filter((b) => b.showInHeader && b.active).map((b) => ({
  name: b.name,
  origin: b.origin,
  link: b.link,
  logoUrl: b.logoUrl,
}))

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
  const pathname = usePathname()
  const router = useRouter()
  const isHome = pathname === '/'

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
  const [headerBrands, setHeaderBrands] = useState<BrandPartner[]>(
    INITIAL_BRAND_PARTNERS.filter((b) => b.showInHeader && b.active)
  )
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
      setIsScrolled(window.scrollY > 28)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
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

  // Click outside to close search or user menus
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
    return productsList
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.house.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.notes?.some((n) => n.toLowerCase().includes(q))
      )
      .slice(0, 4)
  }, [searchQuery, productsList])

  const handleDropdownEnter = (menu: 'brands' | 'me' | 'french' | 'niche') => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current)
    setActiveDropdown(menu)
  }

  const handleDropdownLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null)
    }, 180)
  }

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`)
      setIsSearchOpen(false)
      setSearchQuery('')
    }
  }

  // On Home top: transparent editorial overlay over hero. When scrolled or on inner routes: warm espresso dark header.
  const isTransparent = isHome && !isScrolled

  const headerBgClass = isTransparent
    ? 'bg-transparent'
    : 'bg-[#16100C]/92 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.28)]'

  const logoSrc = storeSettings.logoDarkUrl || '/images/logo-dark.png'

  return (
    <>
      <header
        className={`sticky top-0 w-full z-40 transition-all duration-300 ${headerBgClass}`}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div
            className={`h-[70px] lg:h-[80px] grid grid-cols-[1fr_auto_1fr] lg:flex items-center justify-between gap-4 border-b transition-colors duration-300 ${isTransparent ? 'border-white/25' : 'border-white/12'
              }`}
          >
            {/* ── MOBILE LEFT: HAMBURGER MENU (< lg) ── */}
            <div className="flex lg:hidden items-center justify-start">
              <button
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open Navigation Menu"
                className="p-1.5 -ml-1.5 text-white/95 hover:text-[#DFCDA4] transition-colors cursor-pointer"
              >
                <Menu className="w-6 h-6 stroke-[1.5]" />
              </button>
            </div>

            {/* ── DESKTOP LEFT / MOBILE CENTER: BRAND LOGO LOCKUP ── */}
            <div className="flex items-center justify-center lg:justify-start shrink-0">
              <Link
                href="/"
                className="group flex items-center cursor-pointer select-none"
                aria-label="The Scent Maverick Home"
              >
                <img
                  src={logoSrc}
                  alt="The Scent Maverick"
                  className="h-9 sm:h-10 lg:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </Link>
            </div>

            {/* ── RIGHT CLUSTER: DESKTOP NAV LINKS + DIVIDER + UTILITY ICONS ── */}
            <div className="flex items-center justify-end gap-5 xl:gap-7">
              {/* Desktop Dropdown Navigation Links */}
              <nav className="hidden lg:flex items-center gap-6 xl:gap-8">
                {/* 1. BRANDS */}
                <div
                  className="relative"
                  onMouseEnter={() => handleDropdownEnter('brands')}
                  onMouseLeave={handleDropdownLeave}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setActiveDropdown(activeDropdown === 'brands' ? null : 'brands')
                    }
                    className={`py-2 text-[11px] xl:text-xs font-medium tracking-[0.16em] uppercase transition-colors cursor-pointer whitespace-nowrap ${activeDropdown === 'brands'
                      ? 'text-[#DFCDA4]'
                      : 'text-white/90 hover:text-[#DFCDA4]'
                      }`}
                  >
                    BRANDS
                  </button>

                  {activeDropdown === 'brands' && (
                    <div className="absolute top-full left-0 mt-3 w-72 p-4 rounded-xl bg-[#16100C]/98 backdrop-blur-xl border border-[#C8AD77]/35 shadow-2xl z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C8AD77] mb-3 px-1">
                        Curated Fragrance Houses
                      </p>
                      <div className="grid grid-cols-1 gap-0.5 max-h-72 overflow-y-auto pr-1">
                        {(headerBrands.length > 0
                          ? headerBrands.map((hb) => ({
                            name: hb.name,
                            origin: hb.origin,
                            link: hb.link,
                            logoUrl: hb.logoUrl,
                          }))
                          : BRANDS_LIST
                        ).map((b) => (
                          <Link
                            key={b.name}
                            href={b.link}
                            onClick={() => setActiveDropdown(null)}
                            className="flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg hover:bg-white/[0.08] transition-colors group"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              {b.logoUrl && (
                                <span className="w-7 h-5 rounded bg-[#FAF7F2] px-1 flex items-center justify-center shrink-0 border border-[#C9A96B]/25">
                                  <img
                                    src={b.logoUrl}
                                    alt={b.name}
                                    className="max-h-3.5 max-w-full object-contain mix-blend-multiply"
                                  />
                                </span>
                              )}
                              <span className="text-xs font-semibold text-[#F7F2E7] group-hover:text-[#DFCDA4] truncate">
                                {b.name}
                              </span>
                            </div>
                            <span className="text-[10px] text-[#CAD8D5]/70 shrink-0">{b.origin}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. MIDDLE EASTERN */}
                <div
                  className="relative"
                  onMouseEnter={() => handleDropdownEnter('me')}
                  onMouseLeave={handleDropdownLeave}
                >
                  <Link
                    href="/shop?category=middle-eastern"
                    className={`py-2 text-[11px] xl:text-xs font-medium tracking-[0.16em] uppercase transition-colors whitespace-nowrap ${activeDropdown === 'me'
                      ? 'text-[#DFCDA4]'
                      : 'text-white/90 hover:text-[#DFCDA4]'
                      }`}
                  >
                    MIDDLE EASTERN
                  </Link>

                  {activeDropdown === 'me' && (
                    <div className="absolute top-full left-0 mt-3 w-72 p-3 rounded-xl bg-[#16100C]/98 backdrop-blur-xl border border-[#C8AD77]/35 shadow-2xl z-50 space-y-1 animate-in fade-in slide-in-from-top-1 duration-150">
                      {MIDDLE_EASTERN_COLLECTIONS.map((item) => (
                        <Link
                          key={item.title}
                          href={item.href}
                          onClick={() => setActiveDropdown(null)}
                          className="block p-2.5 rounded-lg hover:bg-white/[0.08] transition-colors group"
                        >
                          <span className="block text-xs font-semibold text-[#F7F2E7] group-hover:text-[#DFCDA4]">
                            {item.title}
                          </span>
                          <span className="block text-[10px] text-[#CAD8D5]/75 mt-0.5">
                            {item.sub}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* 3. FRENCH */}
                <div
                  className="relative"
                  onMouseEnter={() => handleDropdownEnter('french')}
                  onMouseLeave={handleDropdownLeave}
                >
                  <Link
                    href="/shop?category=french-niche"
                    className={`py-2 text-[11px] xl:text-xs font-medium tracking-[0.16em] uppercase transition-colors whitespace-nowrap ${activeDropdown === 'french'
                      ? 'text-[#DFCDA4]'
                      : 'text-white/90 hover:text-[#DFCDA4]'
                      }`}
                  >
                    FRENCH
                  </Link>

                  {activeDropdown === 'french' && (
                    <div className="absolute top-full left-0 mt-3 w-72 p-3 rounded-xl bg-[#16100C]/98 backdrop-blur-xl border border-[#C8AD77]/35 shadow-2xl z-50 space-y-1 animate-in fade-in slide-in-from-top-1 duration-150">
                      {FRENCH_COLLECTIONS.map((item) => (
                        <Link
                          key={item.title}
                          href={item.href}
                          onClick={() => setActiveDropdown(null)}
                          className="block p-2.5 rounded-lg hover:bg-white/[0.08] transition-colors group"
                        >
                          <span className="block text-xs font-semibold text-[#F7F2E7] group-hover:text-[#DFCDA4]">
                            {item.title}
                          </span>
                          <span className="block text-[10px] text-[#CAD8D5]/75 mt-0.5">
                            {item.sub}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* 4. NICHE */}
                <div
                  className="relative"
                  onMouseEnter={() => handleDropdownEnter('niche')}
                  onMouseLeave={handleDropdownLeave}
                >
                  <Link
                    href="/shop?q=elixir"
                    className={`py-2 text-[11px] xl:text-xs font-medium tracking-[0.16em] uppercase transition-colors whitespace-nowrap ${activeDropdown === 'niche'
                      ? 'text-[#DFCDA4]'
                      : 'text-white/90 hover:text-[#DFCDA4]'
                      }`}
                  >
                    NICHE
                  </Link>

                  {activeDropdown === 'niche' && (
                    <div className="absolute top-full right-0 mt-3 w-72 p-3 rounded-xl bg-[#16100C]/98 backdrop-blur-xl border border-[#C8AD77]/35 shadow-2xl z-50 space-y-1 animate-in fade-in slide-in-from-top-1 duration-150">
                      {NICHE_COLLECTIONS.map((item) => (
                        <Link
                          key={item.title}
                          href={item.href}
                          onClick={() => setActiveDropdown(null)}
                          className="block p-2.5 rounded-lg hover:bg-white/[0.08] transition-colors group"
                        >
                          <span className="block text-xs font-semibold text-[#F7F2E7] group-hover:text-[#DFCDA4]">
                            {item.title}
                          </span>
                          <span className="block text-[10px] text-[#CAD8D5]/75 mt-0.5">
                            {item.sub}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </nav>

              {/* Vertical Hairline Divider */}
              <div className="h-5 w-px bg-white/30 shrink-0" />

              {/* Utility Icons Cluster */}
              <div className="flex items-center gap-4 sm:gap-5">
                {/* 1. Search */}
                <div ref={searchContainerRef} className="relative flex items-center">
                  <button
                    onClick={() => setIsSearchOpen(!isSearchOpen)}
                    aria-label="Open Search"
                    className="p-1 text-white/90 hover:text-[#DFCDA4] transition-colors cursor-pointer"
                  >
                    <Search className="w-[18px] h-[18px] sm:w-5 sm:h-5 stroke-[1.5]" />
                  </button>

                  {isSearchOpen && (
                    <div className="absolute top-full right-0 mt-4 w-72 sm:w-80 p-3.5 rounded-xl bg-[#16100C]/98 backdrop-blur-xl border border-[#C8AD77]/40 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
                      <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                        <input
                          ref={searchInputRef}
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search perfumes, oud, notes..."
                          className="w-full bg-white/[0.08] border border-white/20 rounded-lg px-3 py-1.5 text-xs text-[#F7F2E7] placeholder-[#CAD8D5]/75 focus:outline-none focus:border-[#C8AD77] caret-[#C8AD77]"
                        />
                        <button
                          type="submit"
                          className="gold-button px-3 py-1.5 rounded-lg text-[10px] font-black uppercase cursor-pointer shrink-0"
                        >
                          Find
                        </button>
                      </form>

                      {previewResults.length > 0 && (
                        <div className="mt-2.5 pt-2 border-t border-white/15 space-y-1">
                          {previewResults.map((p) => (
                            <Link
                              key={p.id}
                              href={`/product/${p.id}`}
                              onClick={() => {
                                setIsSearchOpen(false)
                                setSearchQuery('')
                              }}
                              className="flex items-center justify-between p-1.5 rounded-lg hover:bg-white/[0.08] text-xs font-semibold text-[#F7F2E7]"
                            >
                              <span className="truncate pr-2">{p.name}</span>
                              <span className="text-[10px] text-[#DFCDA4] font-semibold shrink-0">
                                {formatINR(p.price)}
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 2. Wishlist (Desktop) */}
                <Link
                  href="/shop?saved=1"
                  aria-label="Wishlist"
                  className="hidden lg:flex items-center p-1 text-white/90 hover:text-[#DFCDA4] transition-colors cursor-pointer"
                >
                  <Heart className="w-5 h-5 stroke-[1.5]" />
                </Link>

                {/* 3. Account (Desktop) */}
                <div ref={userMenuRef} className="hidden lg:flex items-center relative">
                  <button
                    onClick={() => {
                      if (user) {
                        setUserMenuOpen(!userMenuOpen)
                      } else if (onOpenAuth) {
                        onOpenAuth()
                      } else {
                        router.push('/login?next=/account')
                      }
                    }}
                    aria-label="My Account"
                    title={user ? 'My Account & Orders' : 'Sign In / My Account'}
                    className="p-1 text-white/90 hover:text-[#DFCDA4] transition-colors cursor-pointer flex items-center justify-center"
                  >
                    {user ? (
                      <span className="w-6 h-6 rounded-full border border-[#DFCDA4]/75 bg-[#C8AD77]/15 text-[10px] font-bold text-[#F7F2E7] flex items-center justify-center">
                        {(user.user_metadata?.full_name || user.email || 'U')[0].toUpperCase()}
                      </span>
                    ) : (
                      <User className="w-5 h-5 stroke-[1.5]" />
                    )}
                  </button>

                  {user && userMenuOpen && (
                    <div className="absolute top-full right-0 mt-4 w-60 p-3 rounded-xl bg-[#16100C]/98 backdrop-blur-xl border border-[#C8AD77]/40 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150 space-y-1.5">
                      <Link
                        href="/account"
                        onClick={() => setUserMenuOpen(false)}
                        className="block pb-2.5 mb-1 border-b border-white/15 group"
                      >
                        <p className="text-xs font-bold text-[#F7F2E7] group-hover:text-[#DFCDA4] truncate">
                          {user.user_metadata?.full_name || 'VIP Member'}
                        </p>
                        <p className="text-[10px] text-[#CAD8D5]/75 truncate">{user.email}</p>
                      </Link>

                      <Link
                        href="/account"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 p-1.5 rounded-lg bg-[#C8AD77]/12 hover:bg-[#C8AD77]/22 text-xs font-bold text-[#DFCDA4] transition-colors"
                      >
                        <User className="w-3.5 h-3.5" />
                        <span>My Account &amp; Profile</span>
                      </Link>

                      <Link
                        href="/account?tab=orders"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white/[0.08] text-xs font-semibold text-[#F7F2E7] transition-colors"
                      >
                        <Package className="w-3.5 h-3.5 text-[#C8AD77]" />
                        <span>Orders &amp; Tracking</span>
                      </Link>

                      <Link
                        href="/account?tab=addresses"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white/[0.08] text-xs font-semibold text-[#F7F2E7] transition-colors"
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#C8AD77]" />
                        <span>Saved Addresses</span>
                      </Link>

                      <Link
                        href="/account?tab=wishlist"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white/[0.08] text-xs font-semibold text-[#F7F2E7] transition-colors"
                      >
                        <Heart className="w-3.5 h-3.5 text-[#C8AD77]" />
                        <span>Saved Wishlist</span>
                      </Link>

                      {mounted && (
                        <button
                          onClick={() => setTheme(isDark ? 'light' : 'dark')}
                          className="w-full flex items-center justify-between p-1.5 rounded-lg hover:bg-white/[0.08] text-xs font-semibold text-[#F7F2E7] cursor-pointer"
                        >
                          <span>Theme Appearance</span>
                          <span className="flex items-center gap-1 text-[10px] text-[#DFCDA4] uppercase">
                            {isDark ? (
                              <>
                                <Moon className="w-3 h-3" /> Dark
                              </>
                            ) : (
                              <>
                                <Sun className="w-3 h-3" /> Light
                              </>
                            )}
                          </span>
                        </button>
                      )}

                      {isAdmin && (
                        <Link
                          href="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white/[0.08] text-xs font-bold text-[#DFCDA4]"
                        >
                          <Shield className="w-3.5 h-3.5" />
                          <span>Admin Portal</span>
                        </Link>
                      )}

                      <div className="pt-1 border-t border-white/10">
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
                    </div>
                  )}
                </div>

                {/* 3b. Account Icon (Mobile & Tablet Top Bar) */}
                <Link
                  href={user ? '/account' : '/login?next=/account'}
                  aria-label="My Account"
                  title={user ? 'My Account & Orders' : 'Sign In / My Account'}
                  className="lg:hidden p-1 text-white/90 hover:text-[#DFCDA4] transition-colors flex items-center justify-center"
                >
                  {user ? (
                    <span className="w-6 h-6 rounded-full border border-[#DFCDA4]/75 bg-[#C8AD77]/15 text-[10px] font-bold text-[#F7F2E7] flex items-center justify-center">
                      {(user.user_metadata?.full_name || user.email || 'U')[0].toUpperCase()}
                    </span>
                  ) : (
                    <User className="w-[18px] h-[18px] sm:w-5 sm:h-5 stroke-[1.5]" />
                  )}
                </Link>

                {/* 4. Bag / Cart Icon */}
                <button
                  onClick={() => setIsCartOpen(true)}
                  aria-label={`Open Bag with ${totalCount} items`}
                  className="relative p-1 text-white/90 hover:text-[#DFCDA4] transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-[18px] h-[18px] sm:w-5 sm:h-5 stroke-[1.5]" />
                  {totalCount > 0 && (
                    <span className="absolute -top-1 -right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#C8AD77] text-[#16100C] text-[9px] font-black flex items-center justify-center shadow-sm">
                      {totalCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ── FULL-SCREEN MOBILE NAVIGATION OVERLAY ── */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-[#16100C]/98 backdrop-blur-2xl flex flex-col justify-between p-6 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-4 border-b border-white/15">
            <img
              src={logoSrc}
              alt="The Scent Maverick"
              className="h-8 w-auto object-contain"
            />
            <button
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close Menu"
              className="p-2 rounded-full bg-white/[0.08] text-[#F7F2E7] hover:text-[#C8AD77] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-6 overflow-y-auto py-6">
            <div>
              <p className="text-[10px] uppercase font-black tracking-[0.22em] text-[#C8AD77] mb-3">
                Collections
              </p>
              <div className="space-y-3 text-lg font-display font-medium">
                <Link
                  href="/shop?category=middle-eastern"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-[#F7F2E7] hover:text-[#DFCDA4]"
                >
                  Middle Eastern Extraits
                </Link>
                <Link
                  href="/shop?category=french-niche"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-[#F7F2E7] hover:text-[#DFCDA4]"
                >
                  French Niche &amp; Parisian Drops
                </Link>
                <Link
                  href="/shop?q=elixir"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-[#F7F2E7] hover:text-[#DFCDA4]"
                >
                  Niche &amp; Beast-Mode Extraits
                </Link>
                <Link
                  href="/shop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-[#F7F2E7] hover:text-[#DFCDA4]"
                >
                  View All Fragrances ({productsList.length})
                </Link>
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase font-black tracking-[0.22em] text-[#C8AD77] mb-3">
                Featured Houses
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-[#F7F2E7]/85">
                {(headerBrands.length > 0
                  ? headerBrands.map((hb) => ({ name: hb.name, link: hb.link }))
                  : BRANDS_LIST
                ).map((b) => (
                  <Link
                    key={b.name}
                    href={b.link}
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2.5 rounded-lg bg-white/[0.05] border border-white/10 hover:border-[#C8AD77]/50"
                  >
                    {b.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Quick Account & Wishlist Links in Mobile Drawer */}
            <div className="pt-4 border-t border-white/15 space-y-3">
              <Link
                href="/shop?saved=1"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 text-sm font-semibold text-[#F7F2E7] hover:text-[#DFCDA4]"
              >
                <Heart className="w-4 h-4 text-[#C8AD77]" />
                <span>Saved Wishlist</span>
              </Link>

              {user ? (
                <>
                  <Link
                    href="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 text-sm font-semibold text-[#DFCDA4] hover:text-[#F7F2E7]"
                  >
                    <User className="w-4 h-4 text-[#C8AD77]" />
                    <span>
                      My Account ({user.user_metadata?.full_name || user.email})
                    </span>
                  </Link>
                  <Link
                    href="/account?tab=orders"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 text-sm font-semibold text-[#F7F2E7] hover:text-[#DFCDA4]"
                  >
                    <Package className="w-4 h-4 text-[#C8AD77]" />
                    <span>Orders &amp; Tracking</span>
                  </Link>
                </>
              ) : (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false)
                    if (onOpenAuth) {
                      onOpenAuth()
                    } else {
                      router.push('/login')
                    }
                  }}
                  className="flex items-center gap-2.5 text-sm font-semibold text-[#F7F2E7] hover:text-[#DFCDA4] cursor-pointer"
                >
                  <User className="w-4 h-4 text-[#C8AD77]" />
                  <span>Sign In / Create Account</span>
                </button>
              )}

              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 text-sm font-bold text-[#DFCDA4]"
                >
                  <Shield className="w-4 h-4" />
                  <span>Admin Portal</span>
                </Link>
              )}

              {user && (
                <button
                  onClick={() => {
                    signOut()
                    setMobileMenuOpen(false)
                  }}
                  className="flex items-center gap-2.5 text-sm font-bold text-red-400 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              )}

              <div className="pt-2 space-y-2 border-t border-white/10">
                <Link
                  href="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-sm font-medium text-[#CAD8D5] hover:text-white"
                >
                  The Maverick Manifesto (About)
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-sm font-medium text-[#CAD8D5] hover:text-white"
                >
                  Concierge Contact
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/15 flex items-center justify-between">
            {mounted ? (
              <button
                onClick={() => setTheme(isDark ? 'light' : 'dark')}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/20 text-xs font-semibold text-[#F7F2E7] hover:border-[#C8AD77] cursor-pointer"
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
              className="gold-button px-4 py-2 rounded-lg text-xs font-black uppercase flex items-center gap-2"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#16100C]" />
              <span>Bag ({totalCount})</span>
            </button>
          </div>
        </div>
      )}
    </>
  )
}
