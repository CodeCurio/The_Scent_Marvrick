'use client'

import React, { useState, useEffect } from 'react'
import {
  ShoppingBag,
  MessageCircle,
  Check,
  Plus,
  Minus,
  Share2,
  Heart,
} from 'lucide-react'
import { Product, ProductVariantSummary, formatINR } from '@/data/fragrances'
import { useCart } from '@/context/CartContext'
import {
  getStoredSettings,
  formatWhatsAppNumber,
  getWishlistIds,
  toggleWishlistId,
} from '@/lib/services/storeService'

interface ProductBuyBoxProps {
  product: Product
  selectedVariant?: ProductVariantSummary | null
}

export default function ProductBuyBox({ product, selectedVariant }: ProductBuyBoxProps) {
  const { addToCart } = useCart()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [copied, setCopied] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [hotlineNumber, setHotlineNumber] = useState('918858984994')

  useEffect(() => {
    getStoredSettings().then((settings) => {
      setHotlineNumber(formatWhatsAppNumber(settings.conciergeHotline))
    })
  }, [])

  useEffect(() => {
    const syncWishlist = () => {
      setIsSaved(getWishlistIds().includes(product.id))
    }
    syncWishlist()
    window.addEventListener('tsm-wishlist-updated', syncWishlist)
    return () => window.removeEventListener('tsm-wishlist-updated', syncWishlist)
  }, [product.id])

  // Real stock inspection from active variant or product stock flag
  const trackedStock = selectedVariant
    ? Math.max(0, Number(selectedVariant.stock_available ?? 0))
    : null
  const lowThreshold = Math.max(1, Number(selectedVariant?.low_stock_threshold ?? 5))
  const isOutOfStock =
    product.inStock === false || (trackedStock !== null && trackedStock <= 0)
  const isLowStock =
    !isOutOfStock && trackedStock !== null && trackedStock <= lowThreshold

  // Clamp qty when switching to a variant with fewer remaining bottles
  useEffect(() => {
    if (trackedStock !== null && trackedStock > 0 && qty > trackedStock) {
      setQty(trackedStock)
    }
  }, [trackedStock, qty])

  const handleAddToCart = () => {
    if (isOutOfStock) return
    addToCart(product, qty, selectedVariant || undefined)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const handleToggleWishlist = () => {
    const res = toggleWishlistId(product.id)
    setIsSaved(res.saved)
  }

  const handleWhatsAppOrder = () => {
    const message = encodeURIComponent(
      `Hello The Scent Maverick Concierge,\n\nI would like to order the original sealed allocation of:\n\n*${product.name}* (${product.size})\nHouse: ${product.house}\nPrice: ${formatINR(product.price * qty)} (Qty: ${qty})\n\nPlease share payment details (UPI/Card) and confirm express dispatch to my city.`
    )
    window.open(`https://wa.me/${hotlineNumber}?text=${message}`, '_blank')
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

  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null

  return (
    <div className="rounded-xl p-5 sm:p-6 bg-card border border-[#E5DDD0] dark:border-[#36291E] shadow-xs space-y-5">
      {/* Price, Savings & Real Stock Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#E5DDD0] dark:border-[#36291E]">
        <div className="space-y-1">
          <div className="flex items-baseline gap-3 flex-wrap">
            <span className="font-display text-3xl sm:text-4xl font-semibold text-foreground">
              {formatINR(product.price * qty)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-sm text-muted-foreground line-through font-medium">
                {formatINR(product.originalPrice * qty)}
              </span>
            )}
            {discountPercent && discountPercent > 0 && (
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#16100C] bg-[#C8AD77] px-2.5 py-0.5 rounded-sm">
                SAVE {discountPercent}%
              </span>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground">
            Inclusive of all taxes · Free air express shipping across India
          </p>
        </div>

        {/* Dynamic Live Stock & SKU Status */}
        <div className="flex flex-col items-start sm:items-end gap-1 shrink-0">
          {isOutOfStock ? (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-rose-500/10 border border-rose-500/30">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                Out of Stock
              </span>
            </div>
          ) : isLowStock ? (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-amber-500/12 border border-amber-500/35">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 uppercase tracking-wider">
                Only {trackedStock} Left in Vault
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-emerald-500/10 border border-emerald-500/25">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                In Stock · Sealed
              </span>
            </div>
          )}

          {selectedVariant?.sku && (
            <span className="text-[10px] text-muted-foreground font-mono">
              SKU: {selectedVariant.sku}
            </span>
          )}
        </div>
      </div>

      {/* Quantity Selector + Primary Bag CTA + Wishlist + Share */}
      <div className="space-y-3">
        <div className="flex items-stretch gap-2.5">
          {/* Quantity Counter */}
          <div className="flex items-center bg-secondary/75 rounded-sm border border-[#E5DDD0] dark:border-[#36291E] px-1">
            <button
              type="button"
              onClick={() => setQty(Math.max(1, qty - 1))}
              disabled={qty <= 1 || isOutOfStock}
              aria-label="Decrease Quantity"
              className="w-9 h-10 flex items-center justify-center text-foreground hover:text-[#8C6D3F] dark:hover:text-[#DFCDA4] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-8 text-center font-semibold text-sm text-foreground">
              {qty}
            </span>
            <button
              type="button"
              onClick={() =>
                setQty((prev) =>
                  trackedStock !== null ? Math.min(trackedStock, prev + 1) : prev + 1
                )
              }
              disabled={isOutOfStock || (trackedStock !== null && qty >= trackedStock)}
              aria-label="Increase Quantity"
              className="w-9 h-10 flex items-center justify-center text-foreground hover:text-[#8C6D3F] dark:hover:text-[#DFCDA4] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Primary Add to Bag Button */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`flex-1 py-3.5 px-5 rounded-sm text-xs font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 transition-colors duration-200 ${
              isOutOfStock
                ? 'bg-secondary text-muted-foreground border border-[#E5DDD0] dark:border-[#36291E] cursor-not-allowed'
                : added
                  ? 'bg-emerald-800 text-white cursor-pointer'
                  : 'bg-[#1E150E] dark:bg-[#C8AD77] text-[#FAF7F2] dark:text-[#16100C] hover:bg-[#332419] dark:hover:bg-[#DFCDA4] cursor-pointer'
            }`}
          >
            {isOutOfStock ? (
              <span>Out of Stock</span>
            ) : added ? (
              <>
                <Check className="w-4 h-4" />
                <span>Added to Bag</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Bag</span>
              </>
            )}
          </button>

          {/* Wishlist Save Button */}
          <button
            type="button"
            onClick={handleToggleWishlist}
            aria-label={isSaved ? 'Remove from Wishlist' : 'Save to Wishlist'}
            title={isSaved ? 'Saved in Wishlist' : 'Save to Wishlist'}
            className={`w-12 rounded-sm border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              isSaved
                ? 'border-[#C8AD77] bg-[#C8AD77]/15 text-[#8C6D3F] dark:text-[#DFCDA4]'
                : 'border-[#E5DDD0] dark:border-[#36291E] bg-secondary/50 text-foreground hover:border-[#C8AD77]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#C8AD77] text-[#C8AD77]' : ''}`} />
          </button>

          {/* Share Button */}
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share Fragrance"
            title="Share Fragrance Link"
            className="w-12 rounded-sm border border-[#E5DDD0] dark:border-[#36291E] bg-secondary/50 hover:border-[#C8AD77] text-foreground flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>

        {/* WhatsApp Direct Order Button */}
        <button
          type="button"
          onClick={handleWhatsAppOrder}
          className="w-full py-3 px-5 rounded-sm border border-[#1E150E]/25 dark:border-[#C8AD77]/45 hover:border-[#1E150E] dark:hover:border-[#DFCDA4] text-foreground text-[11px] font-semibold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <MessageCircle className="w-4 h-4 text-[#8C6D3F] dark:text-[#C8AD77]" />
          <span>Instant Order via WhatsApp Concierge</span>
        </button>
      </div>

      {/* Copy notification toast */}
      {copied && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1E150E] dark:bg-[#C8AD77] text-[#FAF7F2] dark:text-[#16100C] font-semibold text-xs px-4 py-2 rounded-sm shadow-2xl">
          Product link copied to clipboard!
        </div>
      )}
    </div>
  )
}
