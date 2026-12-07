'use client'

import React, { useState, useEffect, useMemo } from 'react'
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
  Tag,
  Gift,
  Percent,
  FileText,
} from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { formatINR } from '@/data/fragrances'
import {
  createStoredOrder,
  getStoredSettings,
  DEFAULT_STORE_SETTINGS,
  getStoredCoupons,
  saveStoredCoupon,
  getStoredCustomers,
  saveStoredCustomer,
  reserveAndCommitCartStock,
  isPorterEligible,
  Coupon,
  Order,
} from '@/lib/services/storeService'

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

  // Coupon and Merchandising State
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null)
  const [couponError, setCouponError] = useState('')
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false)

  // Luxury Gift Slip State (P0 Invoices and Gift Paperwork)
  const [isGiftOrder, setIsGiftOrder] = useState(false)
  const [giftRecipient, setGiftRecipient] = useState('')
  const [giftMessage, setGiftMessage] = useState('')

  // Special Order Delivery Note (Client PDF Screenshot 2)
  const [customerNote, setCustomerNote] = useState('')
  const [showNoteInput, setShowNoteInput] = useState(false)

  // Calculate discount amount based on active coupon
  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0
    if (appliedCoupon.type === 'percentage') {
      const raw = Math.round((subtotal * appliedCoupon.value) / 100)
      return appliedCoupon.maxDiscount ? Math.min(raw, appliedCoupon.maxDiscount) : raw
    }
    return Math.min(subtotal, appliedCoupon.value)
  }, [appliedCoupon, subtotal])

  const payableTotal = Math.max(0, subtotal - discountAmount)

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!couponCode.trim()) return
    setIsApplyingCoupon(true)
    setCouponError('')
    try {
      const coupons = await getStoredCoupons()
      const code = couponCode.trim().toUpperCase()
      const found = coupons.find((c) => c.code.toUpperCase() === code)
      if (!found) {
        setCouponError(`Promo code "${code}" is not recognized.`)
        return
      }
      if (!found.active) {
        setCouponError(`Promo code "${code}" is currently disabled.`)
        return
      }
      if (found.totalUsageLimit && found.usedCount >= found.totalUsageLimit) {
        setCouponError(`Promo code "${code}" has reached its maximum usage limit.`)
        return
      }
      if (new Date(found.endDate) < new Date()) {
        setCouponError(`Promo code "${code}" expired on ${found.endDate}.`)
        return
      }
      if (found.minSpend && subtotal < found.minSpend) {
        setCouponError(`Minimum bag value for "${code}" is ${formatINR(found.minSpend)}.`)
        return
      }
      if (found.eligibleCategories && !found.eligibleCategories.includes('all')) {
        const hasEligibleCat = cart.some((it) => found.eligibleCategories?.includes(it.product.category))
        if (!hasEligibleCat) {
          setCouponError(`"${code}" applies only to ${found.eligibleCategories.join(', ')} fragrances.`)
          return
        }
      }
      if (found.eligibleProductIds && found.eligibleProductIds.length > 0) {
        const hasEligibleProd = cart.some((it) => found.eligibleProductIds?.includes(it.product.id))
        if (!hasEligibleProd) {
          setCouponError(`"${code}" is restricted to selected fragrances only.`)
          return
        }
      }
      setAppliedCoupon(found)
      setCouponError('')
    } catch {
      setCouponError('Unable to validate promo code. Please try again.')
    } finally {
      setIsApplyingCoupon(false)
    }
  }

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null)
    setCouponCode('')
    setCouponError('')
  }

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

    const porterDelivery = isPorterEligible(formData.pincode.trim())
    const gstTax = Math.round((payableTotal * 0.18) / 1.18)
    const invoiceNum = `INV-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`

    const newOrder: Order = {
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
      totalAmount: payableTotal,
      status: 'Processing' as const,
      date: dateFormatted,
      createdAt: now.toISOString(),
      paymentMethod: formData.paymentMethod,
      customerNote: customerNote.trim() || undefined,
      shippingAddress: {
        fullName: formData.name.trim(),
        street: formData.address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim() || 'Maharashtra',
        postcode: formData.pincode.trim(),
        country: 'India',
        phone: formData.phone.trim(),
      },
      detailedItems: cart.map((item) => ({
        variantId: `var-${item.product.id}`,
        sku: `TSM-${item.product.id.toUpperCase().slice(0, 8)}-100ML`,
        productName: item.product.name,
        size: '100ML',
        quantity: item.quantity,
        unitPrice: item.product.price,
        totalPrice: item.product.price * item.quantity,
        hsnCode: '330300',
        taxRate: 18,
        taxAmount: Math.round(((item.product.price * item.quantity) * 0.18) / 1.18),
      })),
      financials: {
        subtotal: subtotal,
        discountAmount: discountAmount,
        couponCode: appliedCoupon?.code,
        cgst: Math.round(gstTax / 2),
        sgst: Math.round(gstTax / 2),
        igst: 0,
        totalTax: gstTax,
        shippingFee: 0,
        totalAmount: payableTotal,
      },
      fulfillment: {
        status: 'Processing',
        courier: porterDelivery ? 'Porter Local' : 'Shiprocket Bluedart',
        isDangerousGoodsApproved: true,
        packageWeightGrams: cart.reduce((acc, it) => acc + it.quantity * 450, 0),
      },
      invoice: {
        invoiceNumber: invoiceNum,
        invoiceDate: dateFormatted,
        sellerName: 'Luxsiva Scentura LLP',
        sellerGSTIN: '27AAHCL8829M1Z8',
        sellerAddress: 'Unit 402, Trade Square, Senapati Bapat Marg, Lower Parel, Mumbai, Maharashtra 400013',
        isGift: isGiftOrder,
        giftMessage: isGiftOrder ? giftMessage.trim() : undefined,
        giftRecipient: isGiftOrder ? giftRecipient.trim() : undefined,
      },
      timeline: [
        {
          timestamp: dateFormatted,
          actor: 'Storefront Checkout',
          event: 'Order Placed & Vault Inventory Reserved',
          note: isGiftOrder ? 'Gift order flagged - prepare price-free gift slip' : 'Scheduled for temperature-controlled air packaging',
        },
      ],
    }

    try {
      // Atomic stock check, reservation lock & decrement before order commitment
      const lockItems = cart.map((item) => {
        const matchedVariant = item.product.variants?.[0]
        return {
          productId: item.product.id,
          productName: item.product.name,
          variantSku:
            matchedVariant?.sku ||
            `TSM-${item.product.id.toUpperCase().slice(0, 8)}-100ML`,
          quantity: item.quantity,
        }
      })

      const stockLock = await reserveAndCommitCartStock(lockItems, orderId)
      if (!stockLock.ok) {
        setIsCheckingOut(false)
        alert(stockLock.error || 'Selected bottle just went out of stock. Please update your bag.')
        return
      }

      await createStoredOrder(newOrder)

      // Increment usedCount in Supabase if a promo code was redeemed
      if (appliedCoupon) {
        await saveStoredCoupon({
          ...appliedCoupon,
          usedCount: (appliedCoupon.usedCount || 0) + 1,
        })
      }

      // Sync customer record cleanly (increment stats if returning client)
      const customerEmail = formData.email.trim() || 'client@scentmaverick.in'
      const existingCustomers = await getStoredCustomers()
      const prevCust = existingCustomers.find(
        (c) => c.email.toLowerCase() === customerEmail.toLowerCase()
      )
      const nextTotalSpend = (prevCust?.totalSpend || 0) + payableTotal
      const nextNetSpend = (prevCust?.netSpend || 0) + payableTotal
      const newAddress = {
        street: formData.address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim() || 'Maharashtra',
        postcode: formData.pincode.trim(),
      }
      const existingAddrs = prevCust?.addresses || []
      const hasSameAddr = existingAddrs.some(
        (a) => a.postcode === newAddress.postcode && a.street === newAddress.street
      )

      await saveStoredCustomer({
        id: prevCust?.id || `cust-${Date.now()}`,
        name: formData.name.trim(),
        email: customerEmail,
        phone: formData.phone.trim(),
        city: formData.city.trim(),
        addresses: hasSameAddr ? existingAddrs : [newAddress, ...existingAddrs],
        orderCount: (prevCust?.orderCount || 0) + 1,
        totalSpend: nextTotalSpend,
        netSpend: nextNetSpend,
        tier:
          nextNetSpend >= 25000
            ? 'VIP Sovereign'
            : nextNetSpend >= 8000
              ? 'Collector'
              : 'Client',
        status: prevCust?.status || 'Active',
        joinedDate:
          prevCust?.joinedDate ||
          now.toLocaleDateString('en-IN', {
            month: 'short',
            year: 'numeric',
            timeZone: 'Asia/Kolkata',
          }),
        createdAt: prevCust?.createdAt || now.toISOString(),
        notes: isGiftOrder
          ? 'Client requested gift packaging'
          : prevCust?.notes || 'Standard express air fulfillment',
      })
    } catch (err) {
      console.error('Error creating stored order:', err)
    }

    setLastOrderDetails({
      id: orderId,
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      city: finalCity,
      total: payableTotal,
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
        className={`absolute top-0 right-0 flex h-full w-full max-w-md flex-col p-5 sm:p-7 transition-transform duration-300 ease-out border-l border-[#C8AD77]/30 bg-background shadow-2xl ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#C8AD77]/20 pb-4">
          <div className="flex items-center gap-2.5">
            {step === 'shipping' && !orderComplete && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="p-1 rounded-full text-muted-foreground hover:text-foreground cursor-pointer"
                title="Back to Bag"
              >
                <ArrowLeft className="w-4 h-4 text-[#C8AD77]" />
              </button>
            )}
            <ShoppingBag className="w-5 h-5 text-[#C8AD77]" />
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
            className="p-1.5 rounded-full bg-foreground/[0.06] text-foreground hover:text-[#C8AD77] hover:scale-105 transition-all cursor-pointer border border-[#C8AD77]/30"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {orderComplete && lastOrderDetails ? (
          /* Order Confirmation Screen */
          <div className="flex-1 flex flex-col justify-between py-6 overflow-y-auto pr-1">
            <div className="flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#C8AD77]/20 border border-[#C8AD77] flex items-center justify-center text-[#C8AD77] shadow-lg shadow-[#C8AD77]/20 animate-bounce">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl font-bold text-foreground">
                Allocation Confirmed!
              </h3>
              <p className="text-xs text-muted-foreground max-w-xs leading-relaxed font-normal">
                Your luxury full-size fragrance reservation has been created. Official sealed batch is scheduled for temperature-regulated air dispatch.
              </p>

              {/* Order Reference Box */}
              <div className="w-full p-4 rounded-2xl bg-secondary border border-[#C8AD77]/35 text-left space-y-2 mt-2">
                <div className="flex items-center justify-between pb-2 border-b border-[#C8AD77]/20">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
                    Order Reference
                  </span>
                  <button
                    onClick={handleCopyOrderId}
                    className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#C8AD77] hover:underline cursor-pointer"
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

                <p className="font-mono text-base font-extrabold text-[#C8AD77] tracking-wider">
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
                    <strong className="text-[#C8AD77]">{formatINR(lastOrderDetails.total)}</strong>{' '}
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

            <div className="pt-4 border-t border-[#C8AD77]/20">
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
              <div className="p-3 rounded-xl bg-foreground/[0.03] border border-[#C8AD77]/20 flex items-center gap-2.5 text-xs text-foreground">
                <MapPin className="w-4 h-4 text-[#C8AD77] shrink-0" />
                <span>
                  Enter your address for <strong className="text-foreground">Express Air Dispatch</strong> across India.
                </span>
              </div>

              <div className="space-y-3">
                {/* Full Name */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-[#C8AD77] block">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Vikram Malhotra"
                    className="w-full bg-secondary border border-foreground/10 focus:border-[#C8AD77] rounded-xl px-3.5 py-2.5 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-colors"
                  />
                </div>

                {/* Phone & Email Grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold tracking-wider text-[#C8AD77] block">
                      Phone (WhatsApp) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full bg-secondary border border-foreground/10 focus:border-[#C8AD77] rounded-xl px-3.5 py-2.5 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold tracking-wider text-[#C8AD77] block">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="vikram@example.com"
                      className="w-full bg-secondary border border-foreground/10 focus:border-[#C8AD77] rounded-xl px-3.5 py-2.5 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Street Address */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-[#C8AD77] block">
                    Street Address & House / Apt / Landmark *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="e.g. Penthouse 4B, Beverly Towers, Near Golf Course Road"
                    className="w-full bg-secondary border border-foreground/10 focus:border-[#C8AD77] rounded-xl px-3.5 py-2 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-colors resize-none"
                  />
                </div>

                {/* City, State & PIN Code */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold tracking-wider text-[#C8AD77] block">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="Mumbai"
                      className="w-full bg-secondary border border-foreground/10 focus:border-[#C8AD77] rounded-xl px-3 py-2.5 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold tracking-wider text-[#C8AD77] block">
                      State *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      placeholder="Maharashtra"
                      className="w-full bg-secondary border border-foreground/10 focus:border-[#C8AD77] rounded-xl px-3 py-2.5 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold tracking-wider text-[#C8AD77] block">
                      PIN Code *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.pincode}
                      onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                      placeholder="400001"
                      className="w-full bg-secondary border border-foreground/10 focus:border-[#C8AD77] rounded-xl px-3 py-2.5 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Luxury Gift Order Option (P0 Client Specification) */}
                <div className="p-3.5 rounded-2xl bg-secondary/80 border border-[#C8AD77]/25 space-y-2.5">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isGiftOrder}
                      onChange={(e) => setIsGiftOrder(e.target.checked)}
                      className="sr-only"
                    />
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                        isGiftOrder ? 'bg-[#C8AD77] border-[#C8AD77] text-[#103D3C]' : 'border-foreground/30'
                      }`}
                    >
                      {isGiftOrder && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                      <Gift className="w-3.5 h-3.5 text-[#C8AD77]" />
                      <span>This is a Luxury Gift (Send price-free gift slip)</span>
                    </div>
                  </label>

                  {isGiftOrder && (
                    <div className="space-y-2.5 pt-2 border-t border-[#C8AD77]/20">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold tracking-wider text-[#C8AD77] block">
                          Recipient Name (For Gift Slip)
                        </label>
                        <input
                          type="text"
                          value={giftRecipient}
                          onChange={(e) => setGiftRecipient(e.target.value)}
                          placeholder="e.g. Advait Singhania"
                          className="w-full bg-secondary border border-foreground/10 focus:border-[#C8AD77] rounded-xl px-3 py-2 text-xs text-foreground placeholder-muted-foreground focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold tracking-wider text-[#C8AD77] block">
                          Personal Gift Note
                        </label>
                        <textarea
                          rows={2}
                          value={giftMessage}
                          onChange={(e) => setGiftMessage(e.target.value)}
                          placeholder="e.g. Wishing you timeless elegance on your special day."
                          className="w-full bg-secondary border border-foreground/10 focus:border-[#C8AD77] rounded-xl px-3 py-1.5 text-xs text-foreground placeholder-muted-foreground focus:outline-none resize-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Payment Preference Selector */}
                <div className="space-y-2 pt-2">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-[#C8AD77] block">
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
                          ? 'bg-[#C8AD77]/15 border-[#C8AD77]'
                          : 'bg-secondary border-foreground/10 hover:border-foreground/20'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <CreditCard className="w-4 h-4 text-[#C8AD77]" />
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
                            ? 'border-[#C8AD77] bg-[#C8AD77]'
                            : 'border-foreground/30'
                        }`}
                      >
                        {formData.paymentMethod.startsWith('Prepaid') && (
                          <div className="w-1.5 h-1.5 rounded-full bg-[#103D3C]" />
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
                          ? 'bg-[#C8AD77]/15 border-[#C8AD77]'
                          : 'bg-secondary border-foreground/10 hover:border-foreground/20'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Banknote className="w-4 h-4 text-[#C8AD77]" />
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
                            ? 'border-[#C8AD77] bg-[#C8AD77]'
                            : 'border-foreground/30'
                        }`}
                      >
                        {formData.paymentMethod.startsWith('Cash') && (
                          <div className="w-1.5 h-1.5 rounded-full bg-[#103D3C]" />
                        )}
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Submit Button */}
            <div className="border-t border-[#C8AD77]/20 pt-4 mt-5 space-y-3">
              <div className="space-y-1.5 text-xs">
                {discountAmount > 0 && (
                  <>
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span>Subtotal</span>
                      <span>{formatINR(subtotal)}</span>
                    </div>
                    <div className="flex items-center justify-between text-[#C8AD77] font-bold">
                      <span className="flex items-center gap-1">
                        <Tag className="w-3 h-3" />
                        <span>Promo ({appliedCoupon?.code})</span>
                      </span>
                      <span>-{formatINR(discountAmount)}</span>
                    </div>
                  </>
                )}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-muted-foreground font-medium">Total Payable Amount</span>
                  <span className="font-display text-lg font-extrabold text-[#C8AD77]">
                    {formatINR(payableTotal)}
                  </span>
                </div>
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
                <ShieldCheck className="w-3.5 h-3.5 text-[#C8AD77]" />
                <span>100% Sealed Original Bottles · Direct Air Transit</span>
              </div>
            </div>
          </form>
        ) : (
          /* Step 1: Standard Bag View */
          <>
            {/* Free Delivery Bar */}
            <div className="mt-4 p-3 rounded-xl bg-foreground/[0.03] border border-[#C8AD77]/20 flex items-center gap-2.5 text-xs text-foreground">
              <Truck className="w-4 h-4 text-[#C8AD77] shrink-0" />
              <span>
                <strong className="text-foreground">Free Express Air Shipping</strong>{' '}
                applied to all full-size bottles
              </span>
            </div>

            {/* Cart Items List */}
            <div className="mt-5 flex-1 space-y-3.5 overflow-y-auto pr-1">
              {cart.length === 0 ? (
                <div className="py-20 text-center flex flex-col items-center justify-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-foreground/[0.04] flex items-center justify-center text-muted-foreground border border-[#C8AD77]/25">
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
                    className="p-3.5 rounded-2xl bg-card border border-[#C8AD77]/20 flex items-center gap-3.5 hover:border-[#C8AD77]/50 transition-colors shadow-sm"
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
                      <span className="text-[10px] uppercase tracking-wider text-[#C8AD77] font-bold block">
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
                        <div className="flex items-center rounded-lg bg-foreground/[0.04] border border-[#C8AD77]/25 p-0.5">
                          <button
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity - 1)
                            }
                            className="p-1 hover:text-[#C8AD77] text-muted-foreground cursor-pointer"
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
                            className="p-1 hover:text-[#C8AD77] text-muted-foreground cursor-pointer"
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
              <div className="border-t border-[#C8AD77]/20 pt-4 space-y-3">
                {/* Coupon / Promo Code Input (Acceptance Test #9) */}
                <div>
                  {appliedCoupon ? (
                    <div className="p-2.5 rounded-xl bg-[#C8AD77]/15 border border-[#C8AD77]/40 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <Tag className="w-3.5 h-3.5 text-[#C8AD77]" />
                        <span className="font-mono font-extrabold text-[#C8AD77]">{appliedCoupon.code}</span>
                        <span className="text-[11px] text-muted-foreground">
                          (-{appliedCoupon.type === 'percentage' ? `${appliedCoupon.value}%` : formatINR(appliedCoupon.value)})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemoveCoupon}
                        className="text-[10px] text-red-400 hover:text-red-300 font-bold uppercase cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Tag className="w-3.5 h-3.5 text-[#C8AD77] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                            placeholder="Promo code (e.g. MAVERICK10)"
                            className="w-full bg-secondary border border-foreground/10 focus:border-[#C8AD77] rounded-xl pl-8 pr-3 py-2 text-xs font-mono uppercase text-foreground placeholder-muted-foreground focus:outline-none"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={isApplyingCoupon || !couponCode.trim()}
                          className="px-3.5 py-2 rounded-xl gold-button text-xs font-bold uppercase tracking-wider disabled:opacity-50 cursor-pointer"
                        >
                          {isApplyingCoupon ? '...' : 'Apply'}
                        </button>
                      </div>
                      {couponError && (
                        <p className="text-[11px] text-red-400 font-medium pl-1">{couponError}</p>
                      )}
                    </form>
                  )}
                </div>

                {/* Order Special Note Section (Client PDF Screenshot 2) */}
                <div className="border border-[#C8AD77]/25 rounded-xl bg-foreground/[0.02] p-2.5">
                  <div
                    onClick={() => setShowNoteInput(!showNoteInput)}
                    className="flex items-center justify-between text-xs cursor-pointer select-none"
                  >
                    <div className="flex items-center gap-1.5 text-foreground font-bold">
                      <FileText className="w-3.5 h-3.5 text-[#C8AD77]" />
                      <span>Order Note / Delivery Instructions</span>
                      {customerNote.trim() && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C8AD77]" />
                      )}
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#C8AD77] hover:underline">
                      {showNoteInput ? 'Done' : customerNote.trim() ? 'Edit' : '+ Add Note'}
                    </span>
                  </div>

                  {(showNoteInput || customerNote.trim()) && (
                    <div className="pt-2">
                      <textarea
                        rows={2}
                        value={customerNote}
                        onChange={(e) => setCustomerNote(e.target.value)}
                        placeholder="Add special instructions, gate code, or delivery time preference..."
                        className="w-full bg-secondary border border-foreground/10 focus:border-[#C8AD77] rounded-xl px-3 py-1.5 text-xs text-foreground placeholder-muted-foreground focus:outline-none resize-none"
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-display text-sm font-extrabold text-foreground">
                    {formatINR(subtotal)}
                  </span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex items-center justify-between text-xs text-[#C8AD77] font-bold">
                    <span className="flex items-center gap-1">
                      <Percent className="w-3 h-3" />
                      <span>Promo Discount ({appliedCoupon?.code})</span>
                    </span>
                    <span>-{formatINR(discountAmount)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Express Air Shipping</span>
                  <span className="text-[#C8AD77] font-bold uppercase">Free</span>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-foreground/[0.06]">
                  <span className="text-foreground font-bold">Estimated Payable</span>
                  <span className="font-display text-lg font-extrabold text-[#C8AD77]">
                    {formatINR(payableTotal)}
                  </span>
                </div>

                <button
                  onClick={() => setStep('shipping')}
                  className="w-full gold-button py-3 rounded-full flex items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-wider cursor-pointer shadow-lg"
                >
                  <span>Proceed to Delivery Details</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C8AD77]" />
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
