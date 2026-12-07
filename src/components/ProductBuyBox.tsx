'use client'

import React, { useState, useEffect } from 'react'
import {
  ShoppingBag,
  MessageCircle,
  Check,
  Star,
  ShieldCheck,
  PlaneTakeoff,
  Clock,
  Sparkles,
  Plus,
  Minus,
  Share2,
} from 'lucide-react'
import { Product, formatINR } from '@/data/fragrances'
import { useCart } from '@/context/CartContext'
import { getStoredSettings, DEFAULT_STORE_SETTINGS } from '@/lib/services/storeService'

interface ProductBuyBoxProps {
  product: Product
}

export default function ProductBuyBox({ product }: ProductBuyBoxProps) {
  const { addToCart } = useCart()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [copied, setCopied] = useState(false)
  const [hotlineNumber, setHotlineNumber] = useState('8858984994')

  useEffect(() => {
    getStoredSettings().then(settings => {
      const digits = (settings.conciergeHotline || DEFAULT_STORE_SETTINGS.conciergeHotline).replace(/[^0-9]/g, '')
      setHotlineNumber(digits)
    })
  }, [])

  const handleAddToCart = () => {
    addToCart(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const handleWhatsAppOrder = () => {
    const message = encodeURIComponent(
      `Hello The Scent Maverick Concierge,\n\nI would like to order the original sealed allocation of:\n\n*${product.name}* (${product.size})\nHouse: ${product.house}\nPrice: ${formatINR(product.price * qty)} (Qty: ${qty})\n\nPlease share payment details (UPI/Card) and confirm express dispatch to my city.`
    )
    window.open(`https://wa.me/91${hotlineNumber}?text=${message}`, '_blank')
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${product.name} — The Scent Maverick`,
          text: `Check out ${product.name} by ${product.house} on The Scent Maverick`,
          url: window.location.href,
        })
      } catch {
        // Ignored
      }
    } else {
      navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  return (
    <div className="rounded-3xl p-6 sm:p-8 bg-card border border-primary/35 shadow-2xl space-y-6">
      {/* House & Category Header */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-extrabold tracking-[0.25em] text-[#C8AD77]">
              {product.house}
            </span>
            <span className="text-foreground/25">·</span>
            <span className="text-xs text-muted-foreground font-medium">
              {product.category === 'middle-eastern' ? 'Middle Eastern Haute' : 'French Niche'}
            </span>
          </div>

          <button
            onClick={handleShare}
            aria-label="Share Fragrance"
            className="p-2 rounded-xl bg-foreground/[0.04] hover:bg-foreground/[0.08] text-foreground hover:text-[#C8AD77] border border-foreground/10 transition-all cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight leading-tight">
          {product.name}
        </h1>

        <p className="text-xs sm:text-sm text-foreground font-semibold">
          {product.subtitle} · {product.size}
        </p>
      </div>

      {/* Price & Savings */}
      <div className="p-4 sm:p-5 rounded-2xl bg-secondary border border-[#C8AD77]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-3xl sm:text-4xl font-extrabold text-foreground">
              {formatINR(product.price * qty)}
            </span>
            {product.originalPrice && (
              <span className="text-sm text-muted-foreground line-through font-semibold">
                {formatINR(product.originalPrice * qty)}
              </span>
            )}
            {discountPercent && (
              <span className="text-xs font-black text-[#103D3C] bg-[#C8AD77] px-2.5 py-0.5 rounded-md">
                SAVE {discountPercent}%
              </span>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground">
            Inclusive of all taxes · Free air express shipping across India
          </p>
        </div>

        {/* Stock status */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            In Stock · Factory Sealed
          </span>
        </div>
      </div>

      {/* Description */}
      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-normal">
        {product.description}
      </p>

      {/* Quantity Selector & Add to Bag */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center gap-3">
          {/* Quantity Counter */}
          <div className="flex items-center bg-secondary rounded-2xl border border-[#C8AD77]/25 p-1">
            <button
              onClick={() => setQty(Math.max(1, qty - 1))}
              disabled={qty <= 1}
              aria-label="Decrease Quantity"
              className="w-10 h-10 rounded-xl flex items-center justify-center text-foreground hover:bg-foreground/[0.06] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-10 text-center font-bold text-sm text-foreground">
              {qty}
            </span>
            <button
              onClick={() => setQty(qty + 1)}
              aria-label="Increase Quantity"
              className="w-10 h-10 rounded-xl flex items-center justify-center text-foreground hover:bg-foreground/[0.06] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Add to Bag Button */}
          <button
            onClick={handleAddToCart}
            className={`flex-1 py-3.5 sm:py-4 px-6 rounded-2xl text-xs sm:text-sm font-black uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all duration-300 cursor-pointer shadow-2xl ${
              added
                ? 'bg-emerald-500 text-white scale-[1.02] shadow-emerald-500/40'
                : 'gold-button hover:scale-[1.02]'
            }`}
          >
            {added ? (
              <>
                <Check className="w-4 h-4" />
                <span>Added to Shopping Bag</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4 text-[#103D3C]" />
                <span>Add to Shopping Bag</span>
              </>
            )}
          </button>
        </div>

        {/* WhatsApp Direct Order Button */}
        <button
          onClick={handleWhatsAppOrder}
          className="w-full py-3.5 px-6 rounded-2xl bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-700 dark:text-emerald-400 border border-emerald-600/35 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg hover:scale-[1.01]"
        >
          <MessageCircle className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          <span>Instant Order via WhatsApp Concierge</span>
        </button>
      </div>

      {/* Copy notification toast */}
      {copied && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#C8AD77] text-[#103D3C] font-bold text-xs px-4 py-2 rounded-full shadow-2xl">
          Product link copied to clipboard!
        </div>
      )}
    </div>
  )
}
