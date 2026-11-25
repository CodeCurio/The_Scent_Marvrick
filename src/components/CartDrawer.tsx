'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Check,
  Copy,
  MessageCircle,
  MapPin,
  CreditCard,
  Banknote,
} from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { formatINR } from '@/data/fragrances'
import { createStoredOrder, getStoredSettings, DEFAULT_STORE_SETTINGS } from '@/lib/services/storeService'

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

  // Checkout Steps: 'bag' | 'shipping'
  const [step, setStep] = useState<'bag' | 'shipping'>('bag')
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [orderComplete, setOrderComplete] = useState(false)
  const [lastOrderDetails, setLastOrderDetails] = useState<{
    id: string
    name: string
    phone: string
    city: string
    total: number
    paymentMethod: string
  } | null>(null)
  const [copiedOrderId, setCopiedOrderId] = useState(false)
  const [hotline, setHotline] = useState('8858984994')

  // Shipping Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    paymentMethod: 'Prepaid UPI / Bank Transfer (Instant Dispatch)',
  })

  // Pre-fill user data if authenticated
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || user.user_metadata?.full_name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.user_metadata?.phone || '',
      }))
    }
  }, [user])

  // Fetch hotline for WhatsApp confirmation link
  useEffect(() => {
    getStoredSettings().then((settings) => {
      const digits = (settings.conciergeHotline || DEFAULT_STORE_SETTINGS.conciergeHotline).replace(/[^0-9]/g, '')
      if (digits) setHotline(digits)
    })
  }, [])

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (cart.length === 0) return
    if (!formData.name.trim() || !formData.phone.trim() || !formData.address.trim() || !formData.city.trim() || !formData.pincode.trim()) {
      alert('Please fill in all required shipping address details.')
      return
    }

    setIsCheckingOut(true)

    const timestamp = Date.now().toString(36).toUpperCase()
    const random = Math.random().toString(36).slice(2, 6).toUpperCase()
    const orderId = `TSM-${timestamp}-${random}`

    const now = new Date()
    const dateFormatted = now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

    const finalCity = `${formData.city.trim()}, ${formData.state.trim() || 'India'} - ${formData.pincode.trim()}`
    const fullAddress = `${formData.address.trim()}, ${finalCity}`

    const newOrder = {
      id: orderId,
      customerName: formData.name.trim(),
      email: formData.email.trim() || (user?.email ?? 'client@scentmaverick.in'),
      phone: formData.phone.trim(),
      city: fullAddress,
      items: cart.map((item) => ({
        productName: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
      })),
      totalAmount: subtotal,
      status: 'Processing' as const,
      date: dateFormatted,
      paymentMethod: formData.paymentMethod,
    }

    try {
      await createStoredOrder(newOrder)
    } catch (err) {
      console.error('Error creating stored order:', err)
    }

    setLastOrderDetails({
      id: orderId,
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      city: finalCity,
      total: subtotal,
      paymentMethod: formData.paymentMethod,
    })

    setTimeout(() => {
      setIsCheckingOut(false)
      setOrderComplete(true)
      clearCart()
      setStep('bag')
    }, 1000)
  }

  const handleClose = () => {
    setIsCartOpen(false)
    setTimeout(() => {
      setOrderComplete(false)
      setStep('bag')
    }, 300)
  }

  const handleCopyOrderId = () => {
    if (!lastOrderDetails?.id) return
    navigator.clipboard.writeText(lastOrderDetails.id)
    setCopiedOrderId(true)
    setTimeout(() => setCopiedOrderId(false), 2000)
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
        className={`absolute top-0 right-0 flex h-full w-full max-w-md flex-col p-5 sm:p-7 transition-transform duration-300 ease-out border-l border-[#C5A059]/30 bg-background shadow-2xl ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#C5A059]/20 pb-4">
          <div className="flex items-center gap-2.5">
            {step === 'shipping' && !orderComplete && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="p-1 rounded-full text-muted-foreground hover:text-foreground cursor-pointer"
                title="Back to Bag"
              >
                <ArrowLeft className="w-4 h-4 text-[#C5A059]" />
              </button>
            )}
            <ShoppingBag className="w-5 h-5 text-[#C5A059]" />
            <h2 className="font-display text-base sm:text-lg font-extrabold tracking-[0.15em] uppercase text-foreground">
              {orderComplete
                ? 'Order Placed'
                : step === 'shipping'
                ? 'Delivery Address'
                : 'Your Bag'}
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

        {orderComplete && lastOrderDetails ? (
          /* Order Confirmation Screen */
          <div className="flex-1 flex flex-col justify-between py-6 overflow-y-auto pr-1">
            <div className="flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#C5A059]/20 border border-[#C5A059] flex items-center justify-center text-[#C5A059] shadow-lg shadow-[#C5A059]/20 animate-bounce">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl font-bold text-foreground">
                Allocation Confirmed!
              </h3>
              <p className="text-xs text-muted-foreground max-w-xs leading-relaxed font-normal">
                Your luxury full-size fragrance reservation has been created. Official sealed batch is scheduled for temperature-regulated air dispatch.
              </p>

              {/* Order Reference Box */}
              <div className="w-full p-4 rounded-2xl bg-secondary border border-[#C5A059]/35 text-left space-y-2 mt-2">
                <div className="flex items-center justify-between pb-2 border-b border-[#C5A059]/20">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
                    Order Reference
                  </span>
                  <button
                    onClick={handleCopyOrderId}
                    className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#C5A059] hover:underline cursor-pointer"
                  >
                    {copiedOrderId ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy ID
                      </>
                    )}
                  </button>
                </div>

                <p className="font-mono text-base font-extrabold text-[#C5A059] tracking-wider">
                  {lastOrderDetails.id}
                </p>

                <div className="text-xs text-foreground space-y-1 pt-1">
                  <p>
                    <span className="text-muted-foreground">Recipient:</span>{' '}
                    <strong>{lastOrderDetails.name}</strong> ({lastOrderDetails.phone})
                  </p>
                  <p>
                    <span className="text-muted-foreground">Delivery To:</span>{' '}
                    <span>{lastOrderDetails.city}</span>
                  </p>
                  <p>
                    <span className="text-muted-foreground">Amount:</span>{' '}
                    <strong className="text-[#C5A059]">{formatINR(lastOrderDetails.total)}</strong>{' '}
                    <span className="text-[10px] text-muted-foreground">({lastOrderDetails.paymentMethod})</span>
                  </p>
                </div>
              </div>

              {/* Instant WhatsApp Confirmation */}
              <div className="w-full pt-2">
                <a
                  href={`https://wa.me/91${hotline}?text=${encodeURIComponent(
                    `Hello The Scent Maverick Concierge,\n\nI have placed an order for sealed luxury fragrance bottles on your website.\n\n*Order Reference:* ${lastOrderDetails.id}\n*Customer:* ${lastOrderDetails.name}\n*Phone:* ${lastOrderDetails.phone}\n*Delivery City:* ${lastOrderDetails.city}\n*Total Value:* ${formatINR(lastOrderDetails.total)}\n*Payment Method:* ${lastOrderDetails.paymentMethod}\n\nPlease confirm dispatch ETA and share tracking details.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-4 rounded-2xl bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/50 text-[#25D366] text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Confirm / Track via WhatsApp (+91 {hotline})</span>
                </a>
              </div>
            </div>

            <div className="pt-4 border-t border-[#C5A059]/20">
              <button
                onClick={handleClose}
                className="w-full gold-button py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider cursor-pointer shadow-lg"
              >
                Continue Exploring The Vault
              </button>
            </div>
          </div>
        ) : step === 'shipping' ? (
          /* Step 2: Customer Shipping & Payment Form */
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col justify-between overflow-y-auto pr-1 pt-3">
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-foreground/[0.03] border border-[#C5A059]/20 flex items-center gap-2.5 text-xs text-foreground">
                <MapPin className="w-4 h-4 text-[#C5A059] shrink-0" />
                <span>
                  Enter your address for <strong className="text-foreground">Express Air Dispatch</strong> across India.
                </span>
              </div>

              <div className="space-y-3">
                {/* Full Name */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-[#C5A059] block">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Vikram Malhotra"
                    className="w-full bg-secondary border border-foreground/10 focus:border-[#C5A059] rounded-xl px-3.5 py-2.5 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-colors"
                  />
                </div>

                {/* Phone & Email Grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold tracking-wider text-[#C5A059] block">
                      Phone (WhatsApp) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full bg-secondary border border-foreground/10 focus:border-[#C5A059] rounded-xl px-3.5 py-2.5 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold tracking-wider text-[#C5A059] block">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="vikram@example.com"
                      className="w-full bg-secondary border border-foreground/10 focus:border-[#C5A059] rounded-xl px-3.5 py-2.5 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Street Address */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-[#C5A059] block">
                    Street Address & House / Apt / Landmark *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="e.g. Penthouse 4B, Beverly Towers, Near Golf Course Road"
                    className="w-full bg-secondary border border-foreground/10 focus:border-[#C5A059] rounded-xl px-3.5 py-2 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-colors resize-none"
                  />
                </div>

                {/* City, State & PIN Code */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold tracking-wider text-[#C5A059] block">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="Mumbai"
                      className="w-full bg-secondary border border-foreground/10 focus:border-[#C5A059] rounded-xl px-3 py-2.5 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold tracking-wider text-[#C5A059] block">
                      State *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      placeholder="Maharashtra"
                      className="w-full bg-secondary border border-foreground/10 focus:border-[#C5A059] rounded-xl px-3 py-2.5 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold tracking-wider text-[#C5A059] block">
                      PIN Code *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.pincode}
                      onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                      placeholder="400001"
                      className="w-full bg-secondary border border-foreground/10 focus:border-[#C5A059] rounded-xl px-3 py-2.5 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Payment Preference Selector */}
                <div className="space-y-2 pt-2">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-[#C5A059] block">
                    Payment Preference
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    <label
                      onClick={() =>
                        setFormData({
                          ...formData,
                          paymentMethod: 'Prepaid UPI / Bank Transfer (Instant Dispatch)',
                        })
                      }
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        formData.paymentMethod.startsWith('Prepaid')
                          ? 'bg-[#C5A059]/15 border-[#C5A059]'
                          : 'bg-secondary border-foreground/10 hover:border-foreground/20'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <CreditCard className="w-4 h-4 text-[#C5A059]" />
                        <div>
                          <p className="text-xs font-bold text-foreground">
                            Prepaid UPI / QR / Card (Instant Dispatch)
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            Priority dispatch within 24 hours
                          </p>
                        </div>
                      </div>
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          formData.paymentMethod.startsWith('Prepaid')
                            ? 'border-[#C5A059] bg-[#C5A059]'
                            : 'border-foreground/30'
                        }`}
                      >
                        {formData.paymentMethod.startsWith('Prepaid') && (
                          <div className="w-1.5 h-1.5 rounded-full bg-[#0B0B0D]" />
                        )}
                      </div>
                    </label>

                    <label
                      onClick={() =>
                        setFormData({
                          ...formData,
                          paymentMethod: 'Cash on Delivery (COD) / Pay upon Arrival',
                        })
                      }
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        formData.paymentMethod.startsWith('Cash')
                          ? 'bg-[#C5A059]/15 border-[#C5A059]'
                          : 'bg-secondary border-foreground/10 hover:border-foreground/20'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Banknote className="w-4 h-4 text-[#C5A059]" />
                        <div>
                          <p className="text-xs font-bold text-foreground">
                            Cash on Delivery (COD)
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            Pay securely upon air courier doorstep arrival
                          </p>
                        </div>
                      </div>
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          formData.paymentMethod.startsWith('Cash')
                            ? 'border-[#C5A059] bg-[#C5A059]'
                            : 'border-foreground/30'
                        }`}
                      >
                        {formData.paymentMethod.startsWith('Cash') && (
                          <div className="w-1.5 h-1.5 rounded-full bg-[#0B0B0D]" />
                        )}
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Submit Button */}
            <div className="border-t border-[#C5A059]/20 pt-4 mt-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Total Payable Amount</span>
                <span className="font-display text-lg font-extrabold text-[#C5A059]">
                  {formatINR(subtotal)}
                </span>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="px-4 py-3 rounded-xl bg-secondary border border-foreground/10 text-xs font-bold text-foreground cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isCheckingOut}
                  className="flex-1 gold-button py-3 rounded-xl flex items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-wider cursor-pointer shadow-lg"
                >
                  {isCheckingOut ? (
                    <span className="animate-pulse">Confirming Allocation...</span>
                  ) : (
                    <>
                      <span>Place Express Order</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>100% Sealed Original Bottles · Direct Air Transit</span>
              </div>
            </div>
          </form>
        ) : (
          /* Step 1: Standard Bag View */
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

            {/* Cart Footer / Proceed to Shipping */}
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
                  onClick={() => setStep('shipping')}
                  className="w-full gold-button py-3 rounded-full flex items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-wider cursor-pointer shadow-lg"
                >
                  <span>Proceed to Delivery Details</span>
                  <ArrowRight className="w-4 h-4" />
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
