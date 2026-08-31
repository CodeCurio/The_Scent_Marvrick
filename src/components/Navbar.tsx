'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  ShoppingBag,
  User,
  Phone,
  Menu,
  X,
} from 'lucide-react'
import { useCart } from '@/context/CartContext'

interface NavbarProps {
  onOpenAuth: () => void
}

export default function Navbar({ onOpenAuth }: NavbarProps) {
  const { totalCount, setIsCartOpen } = useCart()
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        isScrolled
          ? 'glass-nav shadow-[0_10px_30px_rgba(0,0,0,0.6)] py-3'
          : 'bg-[#0B0B0D]/90 backdrop-blur-md py-4 border-b border-[#C5A059]/20'
      }`}
    >
      <div className="max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-6 flex items-center justify-between gap-4 xl:gap-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center group cursor-pointer shrink-0 py-1">
          <img
            src="/images/logo-dark.png"
            alt="The Scent Maverick — Smell Different. Be Unforgettable."
            className="h-10 sm:h-11 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Desktop Navigation Links - No word breaks into 2 lines & equal balanced spacing */}
        <nav className="hidden lg:flex items-center justify-center gap-4 xl:gap-6 2xl:gap-8 text-[11px] xl:text-xs font-semibold uppercase tracking-[0.14em] text-[#D8D2C5]">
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

        {/* Right Action Icons & Buttons */}
        <div className="flex items-center gap-3 sm:gap-3.5 shrink-0">
          {/* Phone / Concierge */}
          <a
            href="tel:+918858984994"
            className="hidden xl:flex items-center gap-2 whitespace-nowrap text-xs font-semibold text-[#FAF6ED] hover:text-[#C5A059] bg-white/[0.04] hover:bg-white/[0.08] px-3.5 py-1.5 rounded-full transition-all border border-[#C5A059]/25 hover:border-[#C5A059]/50 shadow-sm shrink-0"
          >
            <Phone className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
            <span className="tracking-wide text-[11px] font-sans-brand whitespace-nowrap">+91 8858984994</span>
          </a>

          {/* User Sign In Trigger */}
          <button
            onClick={onOpenAuth}
            aria-label="Sign In"
            className="p-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-[#FAF6ED] hover:text-[#C5A059] hover:scale-105 transition-all hidden sm:flex items-center justify-center cursor-pointer border border-[#C5A059]/25 hover:border-[#C5A059]/50 shadow-sm shrink-0"
          >
            <User className="w-4 h-4" />
          </button>

          {/* Cart Trigger */}
          <button
            onClick={() => setIsCartOpen(true)}
            aria-label="Open Shopping Bag"
            className="relative px-4 sm:px-5 py-2 rounded-full gold-button flex items-center gap-2 font-extrabold text-xs transition-all hover:scale-105 cursor-pointer shadow-lg shadow-[#C5A059]/20 whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4 text-[#0B0B0D] shrink-0" />
            <span className="font-sans-brand tracking-wider uppercase text-[11px] font-extrabold text-[#0B0B0D] whitespace-nowrap">
              Bag
            </span>
            {totalCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-[#0B0B0D] text-[#FAF6ED] font-extrabold text-[10px] flex items-center justify-center -mr-1 shrink-0">
                {totalCount}
              </span>
            )}
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle mobile menu"
            className="p-2 rounded-full bg-white/[0.05] text-[#FAF6ED] hover:text-[#C5A059] lg:hidden border border-[#C5A059]/30 transition-colors shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden glass border-t border-[#C5A059]/25 px-5 py-6 space-y-4 animate-in slide-in-from-top duration-200 bg-[#0B0B0D]">
          <nav className="flex flex-col space-y-3 font-bold text-sm uppercase tracking-wider text-[#FAF6ED]">
            <Link
              href="/#catalog"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 hover:text-[#C5A059]"
            >
              Middle Eastern Fragrances
            </Link>
            <Link
              href="/#catalog"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 hover:text-[#C5A059]"
            >
              French Niche Fragrances
            </Link>
            <Link
              href="/#categories"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 hover:text-[#C5A059]"
            >
              Shop by Category
            </Link>
            <Link
              href="/#notes"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 hover:text-[#C5A059]"
            >
              Shop by Notes
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 text-[#F5E8C7] hover:text-[#C5A059]"
            >
              About Us (The Manifesto)
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 text-[#F5E8C7] hover:text-[#C5A059]"
            >
              Contact & Concierge
            </Link>
            <Link
              href="/#blog"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 hover:text-[#C5A059]"
            >
              Editorial Journal
            </Link>
          </nav>
          
          <div className="pt-4 border-t border-[#C5A059]/20 flex items-center justify-between">
            <button
              onClick={() => {
                setMobileMenuOpen(false)
                onOpenAuth()
              }}
              className="flex items-center gap-2 text-sm font-bold text-[#C5A059]"
            >
              <User className="w-4 h-4" /> Sign In / Account
            </button>
            <a
              href="tel:+918858984994"
              className="text-xs font-semibold text-[#B8B2A7]"
            >
              +91 8858984994
            </a>
          </div>
        </div>
      )}
    </header>
  )
}
