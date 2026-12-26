'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Image from 'next/image'
import { useRouter, usePathname } from 'next/navigation'
import { load } from '@cashfreepayments/cashfree-js'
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
  ShieldBan,
  Lock,
  UserCheck,
} from 'lucide-react'
import { useCart, getCartLineKey, resolveCartVariant } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { formatINR } from '@/data/fragrances'
import { sendOrderLifecycleEmail } from '@/lib/services/emailService'
import {
  createStoredOrder,
  getStoredSettings,
  DEFAULT_STORE_SETTINGS,
  StoreSettings,
  getStoredCoupons,
  getStoredOrders,
  getStoredCustomers,
  saveStoredCustomer,
  reserveAndCommitCartStock,
  checkCheckoutBlocked,
  incrementCouponUsageSafely,
  formatWhatsAppNumber,
  getTodayIstDateString,
  isPorterEligible,
  Coupon,
  Order,
} from '@/lib/services/storeService'
import { fetchMyAccountProfile } from '@/lib/services/accountService'

export default function CartDrawer() {
  const router = useRouter()
  const pathname = usePathname()
  const { user, loading: authLoading } = useAuth()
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
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS)
  const hotline = formatWhatsAppNumber(storeSettings.conciergeHotline)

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

  // Pre-fill user data + saved Supabase default address if authenticated
  useEffect(() => {
    if (!user) return
    let active = true
    setFormData((prev) => ({
      ...prev,
      name: prev.name || user.user_metadata?.full_name || '',
      email: prev.email || user.email || '',
      phone: prev.phone || user.user_metadata?.phone || '',
    }))
    fetchMyAccountProfile(user)
      .then((profile) => {
        if (!active) return
        const defAddr =
          profile.addresses.find((a) => a.isDefault) || profile.addresses[0]
        setFormData((prev) => ({
          ...prev,
          name: prev.name || defAddr?.recipientName || profile.fullName || '',
          email: prev.email || profile.email || '',
          phone: prev.phone || defAddr?.phone || profile.phone || '',
          address: prev.address || defAddr?.street || profile.address || '',
          city: prev.city || defAddr?.city || profile.city || '',
          state: prev.state || defAddr?.state || profile.state || '',
          pincode: prev.pincode || defAddr?.postcode || profile.postcode || '',
        }))
      })
      .catch(() => { })
    return () => {
      active = false
    }
  }, [user])

  useEffect(() => {
    if (authLoading) return
    if (!user && step === 'shipping') {
      setStep('bag')
    }
    if (user && typeof window !== 'undefined') {
      if (sessionStorage.getItem('tsm_resume_checkout') === '1') {
        sessionStorage.removeItem('tsm_resume_checkout')
        setIsCartOpen(true)
        if (cart.length > 0) setStep('shipping')
      }
    }
  }, [user, authLoading, step, cart.length, setIsCartOpen])

  // Lock background page scroll when cart drawer is open
  useEffect(() => {
    if (!isCartOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [isCartOpen])

  const handleRequireLogin = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('tsm_resume_checkout', '1')
    }
    setIsCartOpen(false)
    const nextPath = pathname || '/'
    router.push(`/login?next=${encodeURIComponent(nextPath)}`)
  }

  // Fetch live store settings (hotline, shipping rules, GST/legal invoice info)
  useEffect(() => {
    getStoredSettings().then(setStoreSettings)
    const onSettingsUpdate = (e: CustomEvent<StoreSettings>) => {
      if (e.detail) setStoreSettings(e.detail)
    }
    window.addEventListener('tsm-settings-updated' as any, onSettingsUpdate)
    return () => window.removeEventListener('tsm-settings-updated' as any, onSettingsUpdate)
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
  const [checkoutError, setCheckoutError] = useState<string | null>(null)

  // Calculate discount amount based on active coupon
  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0
    if (appliedCoupon.type === 'percentage') {
      const raw = Math.round((subtotal * appliedCoupon.value) / 100)
      return appliedCoupon.maxDiscount ? Math.min(raw, appliedCoupon.maxDiscount) : raw
    }
    return Math.min(subtotal, appliedCoupon.value)
  }, [appliedCoupon, subtotal])

  // Dynamic shipping fee from Store Settings
  const shippingFee = useMemo(() => {
    const stdFee = Number(storeSettings.standardShippingFee || 0)
    const threshold = Number(storeSettings.freeShippingThreshold || 0)
    if (subtotal <= 0 || stdFee <= 0) return 0
    if (threshold > 0 && subtotal >= threshold) return 0
    return stdFee
  }, [subtotal, storeSettings.standardShippingFee, storeSettings.freeShippingThreshold])

  const payableTotal = Math.max(0, subtotal - discountAmount + shippingFee)

  const validateCouponEligibilityForBuyer = async (
    coupon: Coupon,
    buyerEmail: string,
    buyerPhone: string
  ): Promise<string | null> => {
    if (!coupon.firstOrderOnly && !coupon.perCustomerLimit) return null
    const normEmail = buyerEmail.trim().toLowerCase()
    const normPhoneDigits = buyerPhone.replace(/\D/g, '').slice(-10)
    if (!normEmail && !normPhoneDigits) return null

    try {
      const existingOrders = await getStoredOrders()
      const buyerOrders = existingOrders.filter((o) => {
        if (o.status === 'Cancelled' || o.status === 'RTO' || o.status === 'Returned') return false
        const emailMatch = normEmail && o.email.toLowerCase() === normEmail
        const phoneMatch =
          normPhoneDigits && o.phone.replace(/\D/g, '').slice(-10) === normPhoneDigits
        return Boolean(emailMatch || phoneMatch)
      })

      if (coupon.firstOrderOnly && buyerOrders.length > 0) {
        return `Promo code "${coupon.code}" is valid on first orders only.`
      }

      if (coupon.perCustomerLimit && coupon.perCustomerLimit > 0) {
        const usedByBuyer = buyerOrders.filter(
          (o) => (o.financials?.couponCode || '').toUpperCase() === coupon.code.toUpperCase()
        ).length
        if (usedByBuyer >= coupon.perCustomerLimit) {
          return `Promo code "${coupon.code}" limit (${coupon.perCustomerLimit} per customer) already used.`
        }
      }
    } catch {
      // ignore if restricted by RLS for anonymous guests
    }
    return null
  }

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
      const todayIst = getTodayIstDateString()
      if (found.startDate && todayIst < found.startDate) {
        setCouponError(`Promo code "${code}" starts on ${found.startDate}.`)
        return
      }
      if (found.endDate && todayIst > found.endDate) {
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
      const customerLimitErr = await validateCouponEligibilityForBuyer(
        found,
        formData.email || user?.email || '',
        formData.phone || ''
      )
      if (customerLimitErr) {
        setCouponError(customerLimitErr)
        return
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
    setCheckoutError(null)
    if (!user) {
      setCheckoutError('Please sign in before placing an order so you can track it anytime.')
      setStep('bag')
      return
    }
    if (cart.length === 0) return
    if (!formData.name.trim() || !formData.phone.trim() || !formData.address.trim() || !formData.city.trim() || !formData.pincode.trim()) {
      setCheckoutError('Please fill in all required shipping address details.')
      return
    }

    setIsCheckingOut(true)

    // Enforce User, Phone Number & Email Blocklist check before locking inventory or creating orders
    const blockStatus = await checkCheckoutBlocked({
      phone: formData.phone.trim(),
      email: formData.email.trim() || (user?.email ?? ''),
    })
    if (blockStatus.blocked) {
      setCheckoutError(
        `Order rejected: ${blockStatus.reason || 'This phone number, email, or customer account has been restricted from ordering.'}`
      )
      setIsCheckingOut(false)
      return
    }

    if (appliedCoupon) {
      const couponBuyerErr = await validateCouponEligibilityForBuyer(
        appliedCoupon,
        formData.email.trim() || (user?.email ?? ''),
        formData.phone.trim()
      )
      if (couponBuyerErr) {
        setCheckoutError(couponBuyerErr)
        setIsCheckingOut(false)
        return
      }
    }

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

    const resolvedItems = cart.map((item) => {
      const fallback = resolveCartVariant(item.product)
      const variantId = item.variantId || fallback.variantId
      const variantSku = item.variantSku || fallback.variantSku
      const variantLabel = item.variantLabel || fallback.variantLabel
      const weightGrams = item.weightGrams || fallback.weightGrams
      return { item, variantId, variantSku, variantLabel, weightGrams }
    })

    const isPrepaid = formData.paymentMethod.startsWith('Prepaid')
    let verifiedPayment: Order['payment'] = {
      method: 'Cash on Delivery',
      status: 'cod_unconfirmed',
      refundedAmount: 0,
      refunds: [],
    }

    if (isPrepaid) {
      try {
        const createRes = await fetch('/api/cashfree/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId,
            amount: payableTotal,
            customerId: user.id,
            customerName: formData.name.trim(),
            customerEmail: formData.email.trim() || user.email || 'client@thescentmaverick.com',
            customerPhone: formData.phone.trim(),
          }),
        })
        const sessionData = await createRes.json()
        if (!createRes.ok || !sessionData?.payment_session_id) {
          setCheckoutError(sessionData?.error || 'Could not start online payment. Please try again.')
          setIsCheckingOut(false)
          return
        }

        const cashfree = await load({
          mode: sessionData.mode === 'production' ? 'production' : 'sandbox',
        })
        if (!cashfree) {
          setCheckoutError('Unable to load Cashfree payment modal. Please disable ad-blockers or try again.')
          setIsCheckingOut(false)
          return
        }

        const checkoutResult = await cashfree.checkout({
          paymentSessionId: sessionData.payment_session_id,
          redirectTarget: '_modal',
        })

        if (checkoutResult?.error) {
          setCheckoutError(
            checkoutResult.error.message || 'Payment was cancelled or could not be completed.'
          )
          setIsCheckingOut(false)
          return
        }

        const verifyRes = await fetch('/api/cashfree/verify-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId }),
        })
        const verifyData = await verifyRes.json()

        if (!verifyRes.ok || !verifyData?.verified) {
          setCheckoutError(
            `Payment not completed (${verifyData?.order_status || 'PENDING'}). No order was placed.`
          )
          setIsCheckingOut(false)
          return
        }

        const group = String(verifyData.payment_group || '').toUpperCase()
        const methodLabel: NonNullable<Order['payment']>['method'] =
          group.includes('CARD')
            ? 'Prepaid Cards'
            : group.includes('NET_BANKING')
              ? 'Prepaid NetBanking'
              : 'Prepaid UPI'

        verifiedPayment = {
          method: methodLabel,
          status: 'paid',
          razorpayOrderId: sessionData.cf_order_id ? String(sessionData.cf_order_id) : orderId,
          razorpayPaymentId: verifyData.cf_payment_id,
          paidAt: verifyData.payment_time || now.toISOString(),
          refundedAmount: 0,
          refunds: [],
        }
      } catch (cfErr) {
        console.error('Cashfree checkout error:', cfErr)
        setCheckoutError('Network error while connecting to Cashfree. Please try again.')
        setIsCheckingOut(false)
        return
      }
    }

    const newOrder: Order = {
      id: orderId,
      customerName: formData.name.trim(),
      email: formData.email.trim() || (user?.email ?? 'client@scentmaverick.in'),
      phone: formData.phone.trim(),
      city: fullAddress,
      items: resolvedItems.map(({ item, variantLabel }) => ({
        productName: `${item.product.name} (${variantLabel})`,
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
      detailedItems: resolvedItems.map(({ item, variantId, variantSku, variantLabel }) => ({
        variantId,
        sku: variantSku,
        productName: item.product.name,
        size: variantLabel,
        quantity: item.quantity,
        unitPrice: item.product.price,
        totalPrice: item.product.price * item.quantity,
        hsnCode: storeSettings.hsnCode || '330300',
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
        shippingFee,
        totalAmount: payableTotal,
      },
      payment: verifiedPayment,
      fulfillment: {
        status: 'Processing',
        courier: porterDelivery ? 'Porter Local' : 'Shiprocket Bluedart',
        isDangerousGoodsApproved: true,
        packageWeightGrams: resolvedItems.reduce((acc, r) => acc + r.item.quantity * r.weightGrams, 0),
      },
      invoice: {
        invoiceNumber: invoiceNum,
        invoiceDate: dateFormatted,
        sellerName: storeSettings.legalEntityName || 'Luxsiva Scentura LLP',
        sellerGSTIN: storeSettings.gstin || '27AAHCL8829M1Z8',
        sellerAddress:
          storeSettings.registeredAddress ||
          'Unit 402, Trade Square, Senapati Bapat Marg, Lower Parel, Mumbai, Maharashtra 400013',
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
      // Atomic stock check, reservation lock & decrement on the exact chosen variant SKU(s)
      const lockItems = resolvedItems.map(({ item, variantSku }) => ({
        productId: item.product.id,
        productName: item.product.name,
        variantSku,
        quantity: item.quantity,
      }))

      const stockLock = await reserveAndCommitCartStock(lockItems, orderId)
      if (!stockLock.ok) {
        setIsCheckingOut(false)
        setCheckoutError(stockLock.error || 'Selected bottle just went out of stock. Please update your bag.')
        return
      }

      await createStoredOrder(newOrder)

      // Fire non-blocking EmailJS confirmation (Prepaid or COD)
      void sendOrderLifecycleEmail({
        event: isPrepaid ? 'order_paid' : 'order_cod',
        orderId: newOrder.id,
        customerName: newOrder.customerName,
        customerEmail: newOrder.email,
        items: newOrder.items,
        totalAmount: newOrder.totalAmount,
        paymentMethod: newOrder.paymentMethod,
        paymentId: verifiedPayment?.razorpayPaymentId,
        shippingCity: newOrder.city,
      })

      // Increment usedCount safely in Supabase (via RPC or storeService)
      if (appliedCoupon) {
        await incrementCouponUsageSafely(appliedCoupon)
      }

      // Sync customer record cleanly (increment stats if returning client)
      const customerEmail = formData.email.trim() || user.email || 'client@scentmaverick.in'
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
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${isCartOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Slide-over Panel */}
      <aside
        data-lenis-prevent
        className={`absolute top-0 right-0 flex h-full w-full max-w-md flex-col p-5 sm:p-7 transition-transform duration-300 ease-out border-l border-[#C8AD77]/30 bg-background shadow-2xl overscroll-contain ${isCartOpen ? 'translate-x-0' : 'translate-x-full'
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
          <div data-lenis-prevent className="min-h-0 flex-1 flex flex-col justify-between py-6 overflow-y-auto overscroll-contain pr-1">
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
                  href={`https://wa.me/${hotline}?text=${encodeURIComponent(
                    `Hello The Scent Maverick Concierge,\n\nI have placed an order for sealed luxury fragrance bottles on your website.\n\n*Order Reference:* ${lastOrderDetails.id}\n*Customer:* ${lastOrderDetails.name}\n*Phone:* ${lastOrderDetails.phone}\n*Delivery City:* ${lastOrderDetails.city}\n*Total Value:* ${formatINR(lastOrderDetails.total)}\n*Payment Method:* ${lastOrderDetails.paymentMethod}\n\nPlease confirm dispatch ETA and share tracking details.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-4 rounded-2xl bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/50 text-[#25D366] text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Confirm / Track via WhatsApp (+{hotline})</span>
                </a>
              </div>
            </div>

            <div className="pt-4 border-t border-[#C8AD77]/20 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  handleClose()
                  router.push('/account?tab=orders')
                }}
                className="w-full py-3 rounded-full border border-[#C8AD77] text-[#8E6F36] dark:text-[#C8AD77] hover:bg-[#C8AD77]/10 text-xs font-extrabold uppercase tracking-wider cursor-pointer transition-colors"
              >
                View &amp; Track in My Orders
              </button>
              <button
                onClick={handleClose}
                className="w-full gold-button py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider cursor-pointer shadow-lg"
              >
                Continue Exploring The Vault
              </button>
            </div>
          </div>
        ) : step === 'shipping' && !user ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-4 space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#C8AD77]/15 border border-[#C8AD77]/40 flex items-center justify-center text-[#C8AD77]">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-1.5 max-w-xs">
              <h3 className="font-display text-xl font-bold text-foreground">
                Sign In Required
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Please sign in to your account before placing an order so you can track delivery and manage returns anytime.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRequireLogin}
              className="w-full max-w-xs gold-button py-3.5 rounded-full flex items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-wider cursor-pointer shadow-lg"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Sign In to Continue</span>
            </button>
          </div>
        ) : step === 'shipping' ? (
          /* Step 2: Customer Shipping & Payment Form */
          <form onSubmit={handleCheckoutSubmit} data-lenis-prevent className="min-h-0 flex-1 flex flex-col justify-between overflow-y-auto overscroll-contain pr-1 pt-3">
            <div className="space-y-4">
              {user && (
                <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-2 text-[11px] text-emerald-700 dark:text-emerald-300">
                  <span className="flex items-center gap-1.5 font-semibold truncate">
                    <UserCheck className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Ordering as {user.email}</span>
                  </span>
                  <span className="text-[10px] uppercase tracking-wider font-bold shrink-0">Verified</span>
                </div>
              )}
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
                      className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${isGiftOrder ? 'bg-[#C8AD77] border-[#C8AD77] text-[#16100C]' : 'border-foreground/30'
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
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${formData.paymentMethod.startsWith('Prepaid')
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
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${formData.paymentMethod.startsWith('Prepaid')
                          ? 'border-[#C8AD77] bg-[#C8AD77]'
                          : 'border-foreground/30'
                          }`}
                      >
                        {formData.paymentMethod.startsWith('Prepaid') && (
                          <div className="w-1.5 h-1.5 rounded-full bg-[#16100C]" />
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
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${formData.paymentMethod.startsWith('Cash')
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
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${formData.paymentMethod.startsWith('Cash')
                          ? 'border-[#C8AD77] bg-[#C8AD77]'
                          : 'border-foreground/30'
                          }`}
                      >
                        {formData.paymentMethod.startsWith('Cash') && (
                          <div className="w-1.5 h-1.5 rounded-full bg-[#16100C]" />
                        )}
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Submit Button */}
            <div className="border-t border-[#C8AD77]/20 pt-4 mt-5 space-y-3">
              {checkoutError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-700 dark:text-rose-200 text-xs font-semibold flex items-start gap-2">
                  <ShieldBan className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{checkoutError}</span>
                </div>
              )}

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
                    <span className="animate-pulse">
                      {formData.paymentMethod.startsWith('Prepaid')
                        ? 'Processing Payment...'
                        : 'Confirming Allocation...'}
                    </span>
                  ) : (
                    <>
                      <span>
                        {formData.paymentMethod.startsWith('Prepaid')
                          ? `Pay ${formatINR(payableTotal)} Online`
                          : 'Place COD Order'}
                      </span>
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
            <div data-lenis-prevent className="mt-5 min-h-0 flex-1 space-y-3.5 overflow-y-auto overscroll-contain pr-1">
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
                cart.map((item) => {
                  const lineKey = getCartLineKey(item)
                  const resolved = resolveCartVariant(item.product)
                  const variantLabel = item.variantLabel || resolved.variantLabel
                  const variantSku = item.variantSku || resolved.variantSku
                  return (
                    <div
                      key={lineKey}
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
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] uppercase tracking-wider text-[#C8AD77] font-bold block">
                            {item.product.house}
                          </span>
                          <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-foreground/[0.06] text-foreground/80">
                            {variantLabel} · {variantSku}
                          </span>
                        </div>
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
                                updateQuantity(lineKey, item.quantity - 1)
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
                                updateQuantity(lineKey, item.quantity + 1)
                              }
                              className="p-1 hover:text-[#C8AD77] text-muted-foreground cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            onClick={() => removeFromCart(lineKey)}
                            className="text-muted-foreground hover:text-red-400 p-1 transition-colors cursor-pointer"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })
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
                  <span className="text-[#C8AD77] font-bold uppercase">
                    {shippingFee === 0 ? 'Free' : formatINR(shippingFee)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-foreground/[0.06]">
                  <span className="text-foreground font-bold">Estimated Payable</span>
                  <span className="font-display text-lg font-extrabold text-[#C8AD77]">
                    {formatINR(payableTotal)}
                  </span>
                </div>

                {user ? (
                  <button
                    onClick={() => setStep('shipping')}
                    className="w-full gold-button py-3 rounded-full flex items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-wider cursor-pointer shadow-lg"
                  >
                    <span>Proceed to Delivery Details</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="space-y-2">
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={handleRequireLogin}
                      className="w-full gold-button py-3 rounded-full flex items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-wider cursor-pointer shadow-lg disabled:opacity-60"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>{authLoading ? 'Checking Session...' : 'Sign In to Place Order'}</span>
                    </button>
                    <p className="text-[11px] text-center text-muted-foreground">
                      Login required to track your order &amp; manage returns
                    </p>
                  </div>
                )}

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
