'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Truck,
  CheckCircle2,
} from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { formatINR } from '@/data/fragrances'
import { createStoredOrder } from '@/lib/services/storeService'

export default function CartDrawer() {
  const { user } = useAuth()
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    subtotal,
    clearCart,
  } = useCart()

  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [orderComplete, setOrderComplete] = useState(false)

  const handleCheckout = async () => {
    if (cart.length === 0) return
    setIsCheckingOut(true)

    const orderId = `TSM-${Math.floor(1000 + Math.random() * 9000)}`
    const now = new Date()
    const dateFormatted = now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

    const customerName = user?.user_metadata?.full_name || (user?.email ? user.email.split('@')[0] : 'VIP Fragrance Collector')
    const customerEmail = user?.email || 'collector@scentmaverick.in'
    const customerPhone = user?.user_metadata?.phone || '+91 98110 99881'
    const customerCity = 'Delhi NCR, India'

    const newOrder = {
      id: orderId,
      customerName,
      email: customerEmail,
      phone: customerPhone,
      city: customerCity,
      items: cart.map(item => ({
        productName: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
      })),
      totalAmount: subtotal,
      status: 'Processing' as const,
      date: dateFormatted,
      paymentMethod: 'Prepaid Razorpay / UPI',
    }

    try {
      await createStoredOrder(newOrder)
    } catch (err) {
      console.error('Error creating order:', err)
    }

    setTimeout(() => {
      setIsCheckingOut(false)
      setOrderComplete(true)
      clearCart()
    }, 1200)
  }

  const handleClose = () => {
    setIsCartOpen(false)
    setOrderComplete(false)
  }

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${
        isCartOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Slide-over Panel */}
      <aside
        className={`absolute top-0 right-0 flex h-full w-full max-w-md flex-col p-6 sm:p-7 transition-transform duration-300 ease-out border-l border-[#C5A059]/30 bg-background shadow-2xl ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#C5A059]/20 pb-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C5A059]" />
            <h2 className="font-display text-lg font-extrabold tracking-[0.15em] uppercase text-foreground">
              Your Bag
            </h2>
          </div>
          <button
            onClick={handleClose}
            aria-label="Close cart"
            className="p-1.5 rounded-full bg-foreground/[0.06] text-foreground hover:text-[#C5A059] hover:scale-105 transition-all cursor-pointer border border-[#C5A059]/30"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {orderComplete ? (
          /* Order Confirmation Screen */
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#C5A059]/20 border border-[#C5A059] flex items-center justify-center text-[#C5A059] animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="font-display text-2xl font-bold text-foreground">
              Order Initiated
            </h3>
            <p className="text-xs text-muted-foreground max-w-xs leading-relaxed font-normal">
              Your luxury full-size fragrance reservation has been created. Express temperature-regulated delivery will dispatch in 24 hours.
            </p>
            <button
              onClick={handleClose}
              className="mt-4 gold-button px-8 py-3 rounded-full text-xs font-extrabold uppercase tracking-wider cursor-pointer"
            >
              Continue Exploring
            </button>
          </div>
        ) : (
          <>
            {/* Free Delivery Bar */}
            <div className="mt-4 p-3 rounded-xl bg-foreground/[0.03] border border-[#C5A059]/20 flex items-center gap-2.5 text-xs text-foreground">
              <Truck className="w-4 h-4 text-[#C5A059] shrink-0" />
              <span>
                <strong className="text-foreground">Free Express Air Shipping</strong>{' '}
                applied to all full-size bottles
              </span>
            </div>

            {/* Cart Items List */}
            <div className="mt-5 flex-1 space-y-3.5 overflow-y-auto pr-1">
              {cart.length === 0 ? (
                <div className="py-20 text-center flex flex-col items-center justify-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-foreground/[0.04] flex items-center justify-center text-muted-foreground border border-[#C5A059]/25">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <p className="text-sm text-foreground font-bold">
                    Your bag is empty
                  </p>
                  <p className="text-xs text-muted-foreground max-w-xs leading-relaxed font-normal">
                    Every bottle in our collection is 100% full-size, authentic sealed maison inventory.
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="p-3.5 rounded-2xl bg-card border border-[#C5A059]/20 flex items-center gap-3.5 hover:border-[#C5A059]/50 transition-colors shadow-sm"
                  >
                    {/* Thumbnail */}
                    <div className="relative h-16 w-16 shrink-0 rounded-xl bg-[#F5EEDB] p-1 overflow-hidden">
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        fill
                        className="object-contain mix-blend-multiply p-1"
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] uppercase tracking-wider text-[#C5A059] font-bold block">
                        {item.product.house}
                      </span>
                      <h4 className="text-xs font-bold text-foreground truncate">
                        {item.product.name}
                      </h4>
                      <p className="text-xs text-foreground font-extrabold mt-0.5">
                        {formatINR(item.product.price)}
                      </p>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2 mt-2">
                        <div className="flex items-center rounded-lg bg-foreground/[0.04] border border-[#C5A059]/25 p-0.5">
                          <button
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity - 1)
                            }
                            className="p-1 hover:text-[#C5A059] text-muted-foreground cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-xs font-bold text-foreground">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity + 1)
                            }
                            className="p-1 hover:text-[#C5A059] text-muted-foreground cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="text-muted-foreground hover:text-red-400 p-1 transition-colors cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Cart Footer / Checkout */}
            {cart.length > 0 && (
              <div className="border-t border-[#C5A059]/20 pt-5 space-y-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-display text-lg font-extrabold text-foreground">
                    {formatINR(subtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Express Air Shipping</span>
                  <span className="text-[#C5A059] font-bold uppercase">Free</span>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={isCheckingOut}
                  className="w-full gold-button py-3 rounded-full flex items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-wider cursor-pointer shadow-lg"
                >
                  {isCheckingOut ? (
                    <span className="animate-pulse">Processing Order...</span>
                  ) : (
                    <>
                      <span>Secure Express Checkout</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>256-Bit SSL Encrypted · Direct Air Transit</span>
                </div>
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  )
}
