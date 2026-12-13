'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { Product, ProductVariantSummary } from '@/data/fragrances'

export interface CartItem {
  product: Product
  quantity: number
  cartKey?: string
  variantId?: string
  variantSku?: string
  variantLabel?: string
  weightGrams?: number
}

export function resolveCartVariant(
  product: Product,
  explicitVariant?: ProductVariantSummary | null
): {
  variantId: string
  variantSku: string
  variantLabel: string
  unitPrice: number
  weightGrams: number
} {
  if (explicitVariant) {
    return {
      variantId: explicitVariant.id,
      variantSku: explicitVariant.sku,
      variantLabel: `${explicitVariant.volume_ml}ML`,
      unitPrice: Number(explicitVariant.price ?? product.price ?? 0),
      weightGrams: Number(explicitVariant.weight_grams || 450),
    }
  }

  if (product.variants && product.variants.length > 0) {
    const parsedVol = parseInt(product.size || '', 10)
    const matched =
      (!Number.isNaN(parsedVol) &&
        product.variants.find((v) => v.volume_ml === parsedVol && v.is_active !== false)) ||
      product.variants.find((v) => v.is_active !== false) ||
      product.variants[0]

    return {
      variantId: matched.id,
      variantSku: matched.sku,
      variantLabel: `${matched.volume_ml}ML`,
      unitPrice: Number(matched.price ?? product.price ?? 0),
      weightGrams: Number(matched.weight_grams || 450),
    }
  }

  const parsedVol = parseInt(product.size || '100', 10)
  const volumeMl = !Number.isNaN(parsedVol) && parsedVol > 0 ? parsedVol : 100
  const slugCode = product.id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase() || 'FRG'

  return {
    variantId: `var-${product.id}-${volumeMl}`,
    variantSku: `TSM-${slugCode}-${volumeMl}`,
    variantLabel: `${volumeMl}ML`,
    unitPrice: Number(product.price || 0),
    weightGrams: volumeMl >= 90 ? 450 : 280,
  }
}

export function getCartLineKey(item: Pick<CartItem, 'product' | 'cartKey' | 'variantSku'>): string {
  if (item.cartKey) return item.cartKey
  if (item.variantSku) return `${item.product.id}::${item.variantSku}`
  const resolved = resolveCartVariant(item.product)
  return `${item.product.id}::${resolved.variantSku}`
}

interface CartContextType {
  cart: CartItem[]
  addToCart: (
    product: Product,
    quantity?: number,
    explicitVariant?: ProductVariantSummary | null
  ) => void
  removeFromCart: (cartKeyOrProductId: string) => void
  updateQuantity: (cartKeyOrProductId: string, quantity: number) => void
  clearCart: () => void
  isCartOpen: boolean
  setIsCartOpen: (open: boolean) => void
  totalCount: number
  subtotal: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isHydrated, setIsHydrated] = useState(false)

  // Hydrate from localStorage (backwards-compatible with legacy items lacking cartKey)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('the_scent_maverick_cart')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) {
          const normalized = parsed.map((item: CartItem) => {
            if (item.cartKey && item.variantSku) return item
            const resolved = resolveCartVariant(item.product)
            return {
              ...item,
              cartKey: `${item.product.id}::${resolved.variantSku}`,
              variantId: item.variantId || resolved.variantId,
              variantSku: item.variantSku || resolved.variantSku,
              variantLabel: item.variantLabel || resolved.variantLabel,
              weightGrams: item.weightGrams || resolved.weightGrams,
            }
          })
          setCart(normalized)
        }
      }
    } catch (e) {
      console.error('Failed to load cart from localStorage', e)
    }
    setIsHydrated(true)
  }, [])

  // Persist to localStorage
  useEffect(() => {
    if (isHydrated) {
      try {
        localStorage.setItem('the_scent_maverick_cart', JSON.stringify(cart))
      } catch (e) {
        console.error('Failed to save cart to localStorage', e)
      }
    }
  }, [cart, isHydrated])

  const MAX_QUANTITY = 10

  const addToCart = (
    product: Product,
    quantity = 1,
    explicitVariant?: ProductVariantSummary | null
  ) => {
    const resolved = resolveCartVariant(product, explicitVariant)
    const lineKey = `${product.id}::${resolved.variantSku}`
    const lineProduct: Product = explicitVariant
      ? {
          ...product,
          price: resolved.unitPrice,
          size: `${resolved.variantLabel} ${explicitVariant.concentration || ''}`.trim(),
          concentration: explicitVariant.concentration || product.concentration,
        }
      : product

    setCart((prev) => {
      const existing = prev.find((item) => getCartLineKey(item) === lineKey)
      if (existing) {
        return prev.map((item) =>
          getCartLineKey(item) === lineKey
            ? {
                ...item,
                product: lineProduct,
                quantity: Math.min(MAX_QUANTITY, item.quantity + quantity),
              }
            : item
        )
      }
      return [
        ...prev,
        {
          product: lineProduct,
          quantity: Math.min(MAX_QUANTITY, quantity),
          cartKey: lineKey,
          variantId: resolved.variantId,
          variantSku: resolved.variantSku,
          variantLabel: resolved.variantLabel,
          weightGrams: resolved.weightGrams,
        },
      ]
    })
    setIsCartOpen(true)
  }

  const matchesLine = (item: CartItem, keyOrId: string): boolean => {
    const lineKey = getCartLineKey(item)
    return lineKey === keyOrId || item.product.id === keyOrId
  }

  const removeFromCart = (cartKeyOrProductId: string) => {
    setCart((prev) => {
      const exactExists = prev.some((item) => getCartLineKey(item) === cartKeyOrProductId)
      if (exactExists) {
        return prev.filter((item) => getCartLineKey(item) !== cartKeyOrProductId)
      }
      return prev.filter((item) => item.product.id !== cartKeyOrProductId)
    })
  }

  const updateQuantity = (cartKeyOrProductId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartKeyOrProductId)
      return
    }
    const clamped = Math.min(MAX_QUANTITY, quantity)
    setCart((prev) => {
      const exactExists = prev.some((item) => getCartLineKey(item) === cartKeyOrProductId)
      return prev.map((item) => {
        const hit = exactExists
          ? getCartLineKey(item) === cartKeyOrProductId
          : matchesLine(item, cartKeyOrProductId)
        return hit ? { ...item, quantity: clamped } : item
      })
    })
  }

  const clearCart = () => {
    setCart([])
  }

  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  )

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        totalCount,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
