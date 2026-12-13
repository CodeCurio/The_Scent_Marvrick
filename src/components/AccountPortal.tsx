'use client'

import React, { useState, useEffect, useMemo, useCallback } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  User as UserIcon,
  Package,
  MapPin,
  Heart,
  Shield,
  LayoutDashboard,
  Crown,
  CheckCircle2,
  AlertCircle,
  Truck,
  Sparkles,
  LogOut,
  Plus,
  Trash2,
  Edit2,
  Star,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Printer,
  RotateCcw,
  MessageCircle,
  ShoppingBag,
  Lock,
  ExternalLink,
  RefreshCw,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/context/CartContext'
import { PRODUCTS, Product, formatINR } from '@/data/fragrances'
import {
  Order,
  StoreSettings,
  DEFAULT_STORE_SETTINGS,
  getStoredSettings,
  getStoredProducts,
  getWishlistIds,
  toggleWishlistId,
  formatWhatsAppNumber,
} from '@/lib/services/storeService'
import {
  UserAccountProfile,
  UserSavedAddress,
  fetchMyAccountProfile,
  saveMyAccountProfile,
  fetchMyOrders,
} from '@/lib/services/accountService'

type AccountTab = 'overview' | 'profile' | 'orders' | 'addresses' | 'wishlist' | 'security'

const SCENT_FAMILIES = [
  'Middle Eastern Oud',
  'Amber & Saffron',
  'French Haute Niche',
  'Vanilla & Tonka',
  'Fresh Marine & Citrus',
  'Smoky Leather & Spices',
]

function getOrderStatusStyle(status: Order['status']): string {
  switch (status) {
    case 'Delivered':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60'
    case 'Dispatched':
      return 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60'
    case 'Processing':
      return 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60'
    case 'Cancelled':
    case 'Returned':
    case 'RTO':
      return 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60'
    default:
      return 'bg-stone-100 text-stone-800 border-stone-200'
  }
}

export default function AccountPortal() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, loading: authLoading, signOut, signInWithGoogle, updatePassword, resetPasswordForEmail } = useAuth()
  const { addToCart, setIsCartOpen } = useCart()

  const initialTabParam = searchParams.get('tab') as AccountTab | null
  const validTabs: AccountTab[] = ['overview', 'profile', 'orders', 'addresses', 'wishlist', 'security']
  const [activeTab, setActiveTab] = useState<AccountTab>(
    initialTabParam && validTabs.includes(initialTabParam) ? initialTabParam : 'overview'
  )

  const [profile, setProfile] = useState<UserAccountProfile | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS)
  const [wishlistIds, setWishlistIds] = useState<string[]>([])
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS)
  const [loadingData, setLoadingData] = useState(true)

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postcode: '',
    marketingOptIn: { whatsapp: true, sms: true, email: true },
    favoriteFamilies: [] as string[],
  })
  const [savingProfile, setSavingProfile] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'warn' | 'err'; text: string } | null>(null)

  // Orders filter & expanded state
  const [orderFilter, setOrderFilter] = useState<'all' | 'active' | 'delivered' | 'closed'>('all')
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null)

  // Address manager state
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null)
  const [addressForm, setAddressForm] = useState<Omit<UserSavedAddress, 'id'>>({
    label: 'Home',
    recipientName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postcode: '',
    isDefault: true,
  })
  const [savingAddress, setSavingAddress] = useState(false)

  // Security password change state
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  const showToast = (text: string, type: 'ok' | 'warn' | 'err' = 'ok') => {
    setFeedback({ type, text })
    setTimeout(() => setFeedback(null), 5000)
  }

  // Sync URL ?tab=...
  useEffect(() => {
    const t = searchParams.get('tab') as AccountTab | null
    if (t && validTabs.includes(t)) {
      setActiveTab(t)
    }
  }, [searchParams])

  const switchTab = (tab: AccountTab) => {
    setActiveTab(tab)
    router.replace(tab === 'overview' ? '/account' : `/account?tab=${tab}`, { scroll: false })
  }

  const loadAccountData = useCallback(async () => {
    if (!user) {
      setLoadingData(false)
      return
    }
    setLoadingData(true)
    try {
      const [acct, myOrders, prods, settings] = await Promise.all([
        fetchMyAccountProfile(user),
        fetchMyOrders(user.email || ''),
        getStoredProducts(),
        getStoredSettings(),
      ])

      const nonCancelled = myOrders.filter(
        (o) => o.status !== 'Cancelled' && o.status !== 'Returned' && o.status !== 'RTO'
      )
      const computedSpend = nonCancelled.reduce((s, o) => s + Number(o.totalAmount || 0), 0)

      const mergedAcct: UserAccountProfile = {
        ...acct,
        orderCount: myOrders.length,
        totalSpend: computedSpend,
        tier:
          computedSpend >= 25000
            ? 'VIP Sovereign'
            : computedSpend >= 8000
              ? 'Collector'
              : acct.tier || 'Client',
      }

      setProfile(mergedAcct)
      setProfileForm({
        fullName: mergedAcct.fullName,
        phone: mergedAcct.phone,
        address: mergedAcct.address,
        city: mergedAcct.city,
        state: mergedAcct.state,
        postcode: mergedAcct.postcode,
        marketingOptIn: mergedAcct.marketingOptIn,
        favoriteFamilies: mergedAcct.favoriteFamilies,
      })
      setOrders(myOrders)
      setProductsList(prods)
      setStoreSettings(settings)
      setWishlistIds(getWishlistIds())
      if (myOrders.length > 0) {
        setExpandedOrderId((prev) => prev || myOrders[0].id)
      }
    } finally {
      setLoadingData(false)
    }
  }, [user])

  useEffect(() => {
    if (!authLoading) {
      loadAccountData()
    }
  }, [authLoading, loadAccountData])

  useEffect(() => {
    const syncWish = () => setWishlistIds(getWishlistIds())
    window.addEventListener('tsm-wishlist-updated', syncWish)
    return () => window.removeEventListener('tsm-wishlist-updated', syncWish)
  }, [])

  const wishlistProducts = useMemo(
    () => productsList.filter((p) => wishlistIds.includes(p.id)),
    [productsList, wishlistIds]
  )

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'all') return orders
    if (orderFilter === 'active') {
      return orders.filter((o) => o.status === 'Processing' || o.status === 'Dispatched')
    }
    if (orderFilter === 'delivered') {
      return orders.filter((o) => o.status === 'Delivered')
    }
    return orders.filter(
      (o) => o.status === 'Cancelled' || o.status === 'Returned' || o.status === 'RTO'
    )
  }, [orders, orderFilter])

  const hotline = formatWhatsAppNumber(storeSettings.conciergeHotline)

  // Save personal profile handler
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    if (!profileForm.fullName.trim()) {
      showToast('Please enter your full name.', 'err')
      return
    }
    setSavingProfile(true)
    const res = await saveMyAccountProfile(user, {
      fullName: profileForm.fullName,
      phone: profileForm.phone,
      address: profileForm.address,
      city: profileForm.city,
      state: profileForm.state,
      postcode: profileForm.postcode,
      marketingOptIn: profileForm.marketingOptIn,
      favoriteFamilies: profileForm.favoriteFamilies,
    })
    setSavingProfile(false)

    if (!res.ok) {
      showToast(res.error || 'Failed to update profile.', 'err')
      return
    }
    if (res.profile) {
      setProfile((prev) => (prev ? { ...prev, ...res.profile } : res.profile!))
    }
    showToast(
      res.warning
        ? `Profile saved to Auth & CRM (${res.warning})`
        : 'Profile details & scent preferences saved cleanly to Supabase!',
      res.warning ? 'warn' : 'ok'
    )
  }

  const toggleFamily = (family: string) => {
    setProfileForm((prev) => {
      const exists = prev.favoriteFamilies.includes(family)
      return {
        ...prev,
        favoriteFamilies: exists
          ? prev.favoriteFamilies.filter((f) => f !== family)
          : [...prev.favoriteFamilies, family],
      }
    })
  }

  // Address handlers
  const handleOpenAddAddress = () => {
    setEditingAddressId(null)
    setAddressForm({
      label: profile?.addresses.length === 0 ? 'Home' : 'Office',
      recipientName: profile?.fullName || '',
      phone: profile?.phone || '',
      street: '',
      city: '',
      state: '',
      postcode: '',
      isDefault: (profile?.addresses.length || 0) === 0,
    })
    setShowAddressForm(true)
  }

  const handleEditAddress = (addr: UserSavedAddress) => {
    setEditingAddressId(addr.id)
    setAddressForm({
      label: addr.label,
      recipientName: addr.recipientName,
      phone: addr.phone,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      postcode: addr.postcode,
      isDefault: addr.isDefault,
    })
    setShowAddressForm(true)
  }

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !profile) return
    setSavingAddress(true)
    const id = editingAddressId || `addr-${Date.now()}`
    const newEntry: UserSavedAddress = { id, ...addressForm }

    let nextAddresses = editingAddressId
      ? profile.addresses.map((a) => (a.id === editingAddressId ? newEntry : a))
      : [...profile.addresses, newEntry]

    if (newEntry.isDefault || nextAddresses.length === 1) {
      nextAddresses = nextAddresses.map((a) => ({ ...a, isDefault: a.id === id }))
    }

    const res = await saveMyAccountProfile(user, { addresses: nextAddresses })
    setSavingAddress(false)
    if (!res.ok) {
      showToast(res.error || 'Could not save address.', 'err')
      return
    }
    if (res.profile) {
      setProfile((prev) => (prev ? { ...prev, ...res.profile } : res.profile!))
      setProfileForm((prev) => ({
        ...prev,
        address: res.profile!.address,
        city: res.profile!.city,
        state: res.profile!.state,
        postcode: res.profile!.postcode,
      }))
    }
    setShowAddressForm(false)
    showToast('Delivery address saved to Supabase & synced with Checkout.')
  }

  const handleSetDefaultAddress = async (addrId: string) => {
    if (!user || !profile) return
    const nextAddresses = profile.addresses.map((a) => ({
      ...a,
      isDefault: a.id === addrId,
    }))
    const res = await saveMyAccountProfile(user, { addresses: nextAddresses })
    if (res.ok && res.profile) {
      setProfile((prev) => (prev ? { ...prev, ...res.profile } : res.profile!))
      showToast('Default delivery address updated.')
    }
  }

  const handleDeleteAddress = async (addrId: string) => {
    if (!user || !profile) return
    if (!confirm('Remove this saved delivery address?')) return
    let nextAddresses = profile.addresses.filter((a) => a.id !== addrId)
    if (nextAddresses.length > 0 && !nextAddresses.some((a) => a.isDefault)) {
      nextAddresses[0] = { ...nextAddresses[0], isDefault: true }
    }
    const res = await saveMyAccountProfile(user, { addresses: nextAddresses })
    if (res.ok && res.profile) {
      setProfile((prev) => (prev ? { ...prev, ...res.profile } : res.profile!))
      showToast('Address removed.')
    }
  }

  // Reorder past items directly into bag
  const handleReorder = (order: Order) => {
    let added = 0
    for (const item of order.detailedItems || []) {
      const match = productsList.find(
        (p) =>
          p.variants?.some((v) => v.sku === item.sku) ||
          p.name.toLowerCase() === item.productName.toLowerCase()
      )
      if (match) {
        const variant = match.variants?.find((v) => v.sku === item.sku) || null
        addToCart(match, item.quantity || 1, variant)
        added++
      }
    }
    if (added === 0) {
      for (const line of order.items || []) {
        const match = productsList.find((p) =>
          line.productName.toLowerCase().includes(p.name.toLowerCase())
        )
        if (match) {
          addToCart(match, line.quantity || 1)
          added++
        }
      }
    }
    if (added > 0) {
      setIsCartOpen(true)
      showToast(`Added ${added} item(s) from ${order.id} to your shopping bag.`)
    } else {
      showToast('These exact catalog SKUs are no longer active. Browse current vault editions!', 'warn')
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword.length < 6) {
      showToast('New password must be at least 6 characters.', 'err')
      return
    }
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match.', 'err')
      return
    }
    setSavingPassword(true)
    const { error } = await updatePassword(newPassword)
    setSavingPassword(false)
    if (error) {
      showToast(error.message || 'Could not update password.', 'err')
      return
    }
    setNewPassword('')
    setConfirmPassword('')
    showToast('Account password updated securely in Supabase Auth!')
  }

  // Loading Skeleton
  if (authLoading) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#C9A96B] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  // Unauthenticated VIP Gate
  if (!user) {
    return (
      <section className="py-14 sm:py-20 px-4">
        <div className="max-w-lg mx-auto rounded-2xl bg-[#FAF8F4] dark:bg-[#1B140F] border border-[#E5DDD0] dark:border-[#34281E] p-7 sm:p-10 text-center shadow-lg">
          <div className="w-12 h-12 rounded-full bg-[#1E150E] dark:bg-[#C9A96B]/20 text-[#C9A96B] flex items-center justify-center mx-auto mb-5 border border-[#C9A96B]/40">
            <Crown className="w-6 h-6" />
          </div>
          <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#9A7B3F] dark:text-[#C9A96B]">
            VIP Collector Account
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#111111] dark:text-[#FAF7F2] mt-2">
            Sign in to Your Vault Panel
          </h1>
          <p className="text-xs sm:text-sm text-[#6E655A] dark:text-[#BDB2A4] mt-2.5 leading-relaxed">
            Access your saved profile details, track courier dispatches in real time, download GST invoices, and manage delivery addresses.
          </p>

          <div className="mt-7 space-y-3">
            <button
              type="button"
              onClick={() =>
                signInWithGoogle(
                  typeof window !== 'undefined'
                    ? `${window.location.origin}/auth/callback?next=/account`
                    : undefined
                )
              }
              className="w-full py-3 px-4 rounded-xl bg-white dark:bg-[#261D15] border border-[#DDD3C3] dark:border-[#3E3024] hover:border-[#C9A96B] text-[#111111] dark:text-[#FAF7F2] text-xs font-bold flex items-center justify-center gap-2.5 transition-colors cursor-pointer shadow-xs"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <Link
                href="/login?next=/account"
                className="py-3 px-4 rounded-xl bg-[#1E150E] dark:bg-[#C9A96B] text-[#FAF7F2] dark:text-[#16100C] text-[11px] font-bold uppercase tracking-[0.16em] text-center hover:opacity-90 transition-opacity"
              >
                Email Sign In
              </Link>
              <Link
                href="/signup?next=/account"
                className="py-3 px-4 rounded-xl border border-[#C9A96B] text-[#8E6F36] dark:text-[#DFC48C] text-[11px] font-bold uppercase tracking-[0.16em] text-center hover:bg-[#C9A96B]/10 transition-colors"
              >
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  const latestOrder = orders[0]

  return (
    <section className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      {/* Top VIP Profile Header */}
      <div className="rounded-2xl bg-gradient-to-br from-[#1E150E] via-[#261B12] to-[#17100A] text-[#FAF7F2] p-6 sm:p-8 border border-[#C9A96B]/30 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#C9A96B]/20 border border-[#C9A96B] flex items-center justify-center text-xl sm:text-2xl font-display font-bold text-[#DFC48C] shrink-0">
              {(profile?.fullName || user.email || 'U')[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#C9A96B]/20 border border-[#C9A96B]/40 text-[#DFC48C] text-[10px] font-bold uppercase tracking-[0.18em]">
                  <Crown className="w-3 h-3" />
                  {profile?.tier || 'Client'}
                </span>
                <span className="text-[11px] text-[#D7CCB9]/80">
                  Member since {profile?.joinedDate || '2026'}
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight mt-1 truncate">
                {profile?.fullName || user.user_metadata?.full_name || 'VIP Collector'}
              </h1>
              <p className="text-xs text-[#CAD8D5]/80 truncate">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={loadAccountData}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs font-semibold text-[#FAF7F2] transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#C9A96B] ${loadingData ? 'animate-spin' : ''}`} />
              <span>Sync DB</span>
            </button>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C9A96B] hover:bg-[#DFC48C] text-[#16100C] text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Explore Vault</span>
            </Link>
            <button
              type="button"
              onClick={() => signOut()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-400/25 text-xs font-semibold text-red-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Live Account Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10">
          <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#D7CCB9]/75 font-semibold block">
              Total Orders
            </span>
            <span className="font-display text-xl font-bold text-[#FAF7F2] mt-0.5 block">
              {profile?.orderCount ?? orders.length}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#D7CCB9]/75 font-semibold block">
              Vault Investment
            </span>
            <span className="font-display text-xl font-bold text-[#DFC48C] mt-0.5 block">
              {formatINR(profile?.totalSpend ?? 0)}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#D7CCB9]/75 font-semibold block">
              Saved Wishlist
            </span>
            <span className="font-display text-xl font-bold text-[#FAF7F2] mt-0.5 block">
              {wishlistProducts.length}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#D7CCB9]/75 font-semibold block">
              Saved Addresses
            </span>
            <span className="font-display text-xl font-bold text-[#FAF7F2] mt-0.5 block">
              {profile?.addresses.length ?? 0}
            </span>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`mt-5 p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2.5 ${
            feedback.type === 'err'
              ? 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-950/60 dark:border-rose-800 dark:text-rose-200'
              : feedback.type === 'warn'
                ? 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/60 dark:border-amber-800 dark:text-amber-200'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-200'
          }`}
        >
          {feedback.type === 'err' || feedback.type === 'warn' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Main Content Layout: Navigation Sidebar + Tab Viewport */}
      <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar / Mobile Horizontal Pills */}
        <aside className="lg:col-span-3 flex lg:flex-col gap-2 overflow-x-auto no-scrollbar pb-1 lg:pb-0 lg:sticky lg:top-24">
          {[
            { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
            { id: 'profile' as const, label: 'Profile Details', icon: UserIcon },
            { id: 'orders' as const, label: `Orders & History (${orders.length})`, icon: Package },
            { id: 'addresses' as const, label: `Saved Addresses (${profile?.addresses.length || 0})`, icon: MapPin },
            { id: 'wishlist' as const, label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
            { id: 'security' as const, label: 'Security & Password', icon: Shield },
          ].map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold tracking-wide whitespace-nowrap transition-all cursor-pointer border text-left ${
                  active
                    ? 'bg-[#1E150E] dark:bg-[#C9A96B] text-[#FAF7F2] dark:text-[#16100C] border-transparent shadow-sm'
                    : 'bg-[#FAF8F4] dark:bg-[#1B140F] border-[#E5DDD0] dark:border-[#32261C] text-[#4E453B] dark:text-[#D5CBBF] hover:border-[#C9A96B]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </aside>

        {/* Main Viewport */}
        <div className="lg:col-span-9 space-y-6">
          {/* 1. OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Latest Order Snapshot */}
              <div className="rounded-2xl bg-[#FAF8F4] dark:bg-[#1B140F] border border-[#E5DDD0] dark:border-[#32261C] p-6">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E5DDD0] dark:border-[#32261C]">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A7B3F] dark:text-[#C9A96B]">
                      Recent Dispatch Activity
                    </p>
                    <h2 className="font-display text-xl font-semibold text-[#111111] dark:text-[#FAF7F2] mt-0.5">
                      Latest Order Status
                    </h2>
                  </div>
                  {orders.length > 0 && (
                    <button
                      type="button"
                      onClick={() => switchTab('orders')}
                      className="text-xs font-bold text-[#8E6F36] dark:text-[#C9A96B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>View All Orders</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {loadingData ? (
                  <p className="text-xs text-[#6E655A] py-6">Loading your order history from Supabase...</p>
                ) : !latestOrder ? (
                  <div className="py-8 text-center">
                    <Package className="w-9 h-9 text-[#C9A96B]/70 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-[#111111] dark:text-[#FAF7F2]">
                      No orders placed under {user.email} yet
                    </p>
                    <p className="text-xs text-[#6E655A] dark:text-[#AFA395] mt-1 max-w-md mx-auto">
                      When you place an order using this account email, tracking updates, AWB links, and GST receipts appear right here.
                    </p>
                    <Link
                      href="/shop"
                      className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-xl bg-[#1E150E] dark:bg-[#C9A96B] text-[#FAF7F2] dark:text-[#16100C] text-[11px] font-bold uppercase tracking-wider"
                    >
                      <span>Browse Collection</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="pt-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono font-bold text-sm text-[#111111] dark:text-[#FAF7F2]">
                            {latestOrder.id}
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${getOrderStatusStyle(
                              latestOrder.status
                            )}`}
                          >
                            {latestOrder.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#6E655A] dark:text-[#AFA395] mt-1">
                          Placed {latestOrder.date} · {latestOrder.paymentMethod}
                        </p>
                      </div>
                      <span className="font-display text-xl font-bold text-[#111111] dark:text-[#DFC48C]">
                        {formatINR(latestOrder.totalAmount)}
                      </span>
                    </div>

                    {/* Visual Milestone Bar */}
                    {['Processing', 'Dispatched', 'Delivered'].includes(latestOrder.status) && (
                      <div className="grid grid-cols-3 gap-2 pt-2">
                        {(['Processing', 'Dispatched', 'Delivered'] as const).map((stepName, idx) => {
                          const currentIdx =
                            latestOrder.status === 'Delivered'
                              ? 2
                              : latestOrder.status === 'Dispatched'
                                ? 1
                                : 0
                          const reached = idx <= currentIdx
                          return (
                            <div
                              key={stepName}
                              className={`p-2.5 rounded-xl border text-center transition-colors ${
                                reached
                                  ? 'bg-[#EFE7D9] dark:bg-[#C9A96B]/15 border-[#C9A96B]/60 text-[#1E150E] dark:text-[#DFC48C]'
                                  : 'bg-transparent border-[#E5DDD0] dark:border-[#32261C] text-[#9A8E80]'
                              }`}
                            >
                              <span className="text-[10px] font-bold uppercase tracking-wider block">
                                {idx + 1}. {stepName}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-[#5E5449] dark:text-[#BFB5A7]">
                      <span>
                        {latestOrder.items
                          .map((i) => `${i.productName} ×${i.quantity}`)
                          .join(' · ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedOrderId(latestOrder.id)
                          switchTab('orders')
                        }}
                        className="font-bold text-[#8E6F36] dark:text-[#C9A96B] hover:underline cursor-pointer"
                      >
                        Inspect Order &amp; Invoice →
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Profile & Default Address Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-2xl bg-[#FAF8F4] dark:bg-[#1B140F] border border-[#E5DDD0] dark:border-[#32261C] p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A7B3F] dark:text-[#C9A96B]">
                        Collector Profile
                      </span>
                      <button
                        type="button"
                        onClick={() => switchTab('profile')}
                        className="text-[11px] font-bold text-[#8E6F36] dark:text-[#C9A96B] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                    <p className="font-display text-lg font-semibold text-[#111111] dark:text-[#FAF7F2] mt-2">
                      {profile?.fullName}
                    </p>
                    <p className="text-xs text-[#6E655A] dark:text-[#AFA395] mt-1">{user.email}</p>
                    <p className="text-xs text-[#6E655A] dark:text-[#AFA395] mt-0.5">
                      {profile?.phone || 'Phone number not added yet'}
                    </p>
                  </div>
                  {profile?.favoriteFamilies && profile.favoriteFamilies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-[#E5DDD0] dark:border-[#32261C]">
                      {profile.favoriteFamilies.map((f) => (
                        <span
                          key={f}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-[#EFE7D9] dark:bg-[#2A2018] text-[#5E5449] dark:text-[#DFC48C] font-semibold"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl bg-[#FAF8F4] dark:bg-[#1B140F] border border-[#E5DDD0] dark:border-[#32261C] p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A7B3F] dark:text-[#C9A96B]">
                        Default Delivery Address
                      </span>
                      <button
                        type="button"
                        onClick={() => switchTab('addresses')}
                        className="text-[11px] font-bold text-[#8E6F36] dark:text-[#C9A96B] hover:underline cursor-pointer"
                      >
                        Manage
                      </button>
                    </div>
                    {(() => {
                      const def =
                        profile?.addresses.find((a) => a.isDefault) || profile?.addresses[0]
                      if (!def && !profile?.address) {
                        return (
                          <p className="text-xs text-[#6E655A] dark:text-[#AFA395] mt-3">
                            No saved delivery address yet. Add one for instant 1-tap checkout.
                          </p>
                        )
                      }
                      return (
                        <div className="mt-2 space-y-1 text-xs text-[#4E453B] dark:text-[#D5CBBF]">
                          <p className="font-bold text-[#111111] dark:text-[#FAF7F2]">
                            {def?.recipientName || profile?.fullName}{' '}
                            {def?.label && (
                              <span className="ml-1.5 text-[10px] px-2 py-0.5 rounded bg-[#EFE7D9] dark:bg-[#2A2018] text-[#8E6F36] dark:text-[#C9A96B]">
                                {def.label}
                              </span>
                            )}
                          </p>
                          <p>{def?.street || profile?.address}</p>
                          <p>
                            {[def?.city || profile?.city, def?.state || profile?.state, def?.postcode || profile?.postcode]
                              .filter(Boolean)
                              .join(', ')}
                          </p>
                          {(def?.phone || profile?.phone) && (
                            <p className="text-[#6E655A] dark:text-[#AFA395]">
                              Phone: {def?.phone || profile?.phone}
                            </p>
                          )}
                        </div>
                      )
                    })()}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. PROFILE DETAILS TAB */}
          {activeTab === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="rounded-2xl bg-[#FAF8F4] dark:bg-[#1B140F] border border-[#E5DDD0] dark:border-[#32261C] p-6 sm:p-8 space-y-6"
            >
              <div className="pb-4 border-b border-[#E5DDD0] dark:border-[#32261C]">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A7B3F] dark:text-[#C9A96B]">
                  Supabase Cloud Synced
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#111111] dark:text-[#FAF7F2] mt-0.5">
                  Personal Profile &amp; Scent Preferences
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#4E453B] dark:text-[#D5CBBF] block mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    className="w-full rounded-xl bg-white dark:bg-[#140F0B] border border-[#DDD3C3] dark:border-[#382B20] px-3.5 py-2.5 text-xs text-[#111111] dark:text-[#FAF7F2] outline-none focus:border-[#C9A96B]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4E453B] dark:text-[#D5CBBF] block mb-1.5">
                    Account Email (Verified)
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user.email || ''}
                    className="w-full rounded-xl bg-[#EFE7D9]/50 dark:bg-[#241B14] border border-[#DDD3C3] dark:border-[#382B20] px-3.5 py-2.5 text-xs text-[#6E655A] dark:text-[#AFA395] cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4E453B] dark:text-[#D5CBBF] block mb-1.5">
                    WhatsApp / Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full rounded-xl bg-white dark:bg-[#140F0B] border border-[#DDD3C3] dark:border-[#382B20] px-3.5 py-2.5 text-xs text-[#111111] dark:text-[#FAF7F2] outline-none focus:border-[#C9A96B]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4E453B] dark:text-[#D5CBBF] block mb-1.5">
                    PIN Code
                  </label>
                  <input
                    type="text"
                    value={profileForm.postcode}
                    onChange={(e) => setProfileForm({ ...profileForm, postcode: e.target.value })}
                    placeholder="e.g. 400013"
                    className="w-full rounded-xl bg-white dark:bg-[#140F0B] border border-[#DDD3C3] dark:border-[#382B20] px-3.5 py-2.5 text-xs text-[#111111] dark:text-[#FAF7F2] outline-none focus:border-[#C9A96B]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-[#4E453B] dark:text-[#D5CBBF] block mb-1.5">
                    Primary Street Address
                  </label>
                  <input
                    type="text"
                    value={profileForm.address}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    placeholder="House / Flat No., Building, Street / Landmark"
                    className="w-full rounded-xl bg-white dark:bg-[#140F0B] border border-[#DDD3C3] dark:border-[#382B20] px-3.5 py-2.5 text-xs text-[#111111] dark:text-[#FAF7F2] outline-none focus:border-[#C9A96B]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4E453B] dark:text-[#D5CBBF] block mb-1.5">
                    City
                  </label>
                  <input
                    type="text"
                    value={profileForm.city}
                    onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                    placeholder="Mumbai"
                    className="w-full rounded-xl bg-white dark:bg-[#140F0B] border border-[#DDD3C3] dark:border-[#382B20] px-3.5 py-2.5 text-xs text-[#111111] dark:text-[#FAF7F2] outline-none focus:border-[#C9A96B]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4E453B] dark:text-[#D5CBBF] block mb-1.5">
                    State
                  </label>
                  <input
                    type="text"
                    value={profileForm.state}
                    onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                    placeholder="Maharashtra"
                    className="w-full rounded-xl bg-white dark:bg-[#140F0B] border border-[#DDD3C3] dark:border-[#382B20] px-3.5 py-2.5 text-xs text-[#111111] dark:text-[#FAF7F2] outline-none focus:border-[#C9A96B]"
                  />
                </div>
              </div>

              {/* Olfactory Preferences */}
              <div className="pt-2 border-t border-[#E5DDD0] dark:border-[#32261C]">
                <label className="text-xs font-bold text-[#4E453B] dark:text-[#D5CBBF] block mb-2.5">
                  Preferred Olfactory Profiles
                </label>
                <div className="flex flex-wrap gap-2">
                  {SCENT_FAMILIES.map((family) => {
                    const selected = profileForm.favoriteFamilies.includes(family)
                    return (
                      <button
                        key={family}
                        type="button"
                        onClick={() => toggleFamily(family)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#1E150E] dark:bg-[#C9A96B] text-[#FAF7F2] dark:text-[#16100C] border-transparent'
                            : 'bg-white dark:bg-[#140F0B] border-[#DDD3C3] dark:border-[#382B20] text-[#5E5449] dark:text-[#BFB5A7] hover:border-[#C9A96B]'
                        }`}
                      >
                        {family}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Notification Preferences */}
              <div className="pt-2 border-t border-[#E5DDD0] dark:border-[#32261C] flex flex-wrap gap-5">
                {[
                  { key: 'whatsapp' as const, label: 'WhatsApp Dispatch Updates' },
                  { key: 'email' as const, label: 'Email Order & New Drops' },
                  { key: 'sms' as const, label: 'SMS Courier Alerts' },
                ].map((opt) => (
                  <label key={opt.key} className="inline-flex items-center gap-2 text-xs font-semibold text-[#4E453B] dark:text-[#D5CBBF] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!profileForm.marketingOptIn[opt.key]}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          marketingOptIn: {
                            ...profileForm.marketingOptIn,
                            [opt.key]: e.target.checked,
                          },
                        })
                      }
                      className="rounded accent-[#C9A96B]"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-6 py-3 rounded-xl bg-[#1E150E] dark:bg-[#C9A96B] text-[#FAF7F2] dark:text-[#16100C] text-xs font-bold uppercase tracking-[0.16em] hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
                >
                  {savingProfile ? 'Saving to Supabase...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          )}

          {/* 3. ORDERS & TRACKING HISTORY TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#FAF8F4] dark:bg-[#1B140F] border border-[#E5DDD0] dark:border-[#32261C] p-5">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#111111] dark:text-[#FAF7F2]">
                    Your Orders &amp; Dispatches ({filteredOrders.length})
                  </h2>
                  <p className="text-xs text-[#6E655A] dark:text-[#AFA395]">
                    Fetched directly from Supabase for {user.email}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {[
                    { id: 'all' as const, label: 'All' },
                    { id: 'active' as const, label: 'In Transit' },
                    { id: 'delivered' as const, label: 'Delivered' },
                    { id: 'closed' as const, label: 'Returned / Cancelled' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setOrderFilter(f.id)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                        orderFilter === f.id
                          ? 'bg-[#1E150E] dark:bg-[#C9A96B] text-[#FAF7F2] dark:text-[#16100C] border-transparent'
                          : 'bg-white dark:bg-[#140F0B] border-[#DDD3C3] dark:border-[#382B20] text-[#5E5449] dark:text-[#BFB5A7]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="rounded-2xl bg-[#FAF8F4] dark:bg-[#1B140F] border border-[#E5DDD0] dark:border-[#32261C] p-10 text-center">
                  <Package className="w-10 h-10 text-[#C9A96B]/70 mx-auto mb-3" />
                  <p className="text-sm font-semibold text-[#111111] dark:text-[#FAF7F2]">
                    No orders match this filter
                  </p>
                  <p className="text-xs text-[#6E655A] dark:text-[#AFA395] mt-1">
                    Every purchase placed with {user.email} appears here automatically with live tracking.
                  </p>
                </div>
              ) : (
                filteredOrders.map((order) => {
                  const isExpanded = expandedOrderId === order.id
                  const waMessage = encodeURIComponent(
                    `Hello The Scent Maverick Concierge, I need an update on my order ${order.id} (${order.status}).`
                  )
                  return (
                    <div
                      key={order.id}
                      className="rounded-2xl bg-[#FAF8F4] dark:bg-[#1B140F] border border-[#E5DDD0] dark:border-[#32261C] overflow-hidden shadow-xs"
                    >
                      {/* Order Header */}
                      <div
                        onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                        className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-[#F4ECE0]/50 dark:hover:bg-white/[0.02] transition-colors"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono font-bold text-sm text-[#111111] dark:text-[#FAF7F2]">
                              {order.id}
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${getOrderStatusStyle(
                                order.status
                              )}`}
                            >
                              {order.status}
                            </span>
                            {order.payment?.status && (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#EFE7D9] dark:bg-[#2A2018] text-[#6A5F52] dark:text-[#DFC48C]">
                                Payment: {order.payment.status}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#6E655A] dark:text-[#AFA395]">
                            {order.date} ·{' '}
                            {order.items
                              .map((i) => `${i.productName} ×${i.quantity}`)
                              .join(', ')}
                          </p>
                        </div>

                        <div className="flex items-center gap-4 justify-between sm:justify-end">
                          <div className="text-left sm:text-right">
                            <span className="font-display text-lg font-bold text-[#111111] dark:text-[#DFC48C] block">
                              {formatINR(order.totalAmount)}
                            </span>
                            <span className="text-[10px] text-[#6E655A] dark:text-[#AFA395]">
                              {order.paymentMethod}
                            </span>
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-[#9A7B3F]" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-[#9A7B3F]" />
                          )}
                        </div>
                      </div>

                      {/* Expanded Order Details */}
                      {isExpanded && (
                        <div className="p-5 border-t border-[#E5DDD0] dark:border-[#32261C] bg-white/50 dark:bg-[#140F0B]/60 space-y-5 text-xs">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Line Items */}
                            <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-[#1B140F] border border-[#E5DDD0] dark:border-[#32261C] space-y-2.5">
                              <h4 className="font-bold uppercase tracking-wider text-[10px] text-[#9A7B3F] dark:text-[#C9A96B]">
                                Bottles &amp; Variants
                              </h4>
                              {order.detailedItems && order.detailedItems.length > 0 ? (
                                <div className="space-y-2">
                                  {order.detailedItems.map((it, idx) => (
                                    <div key={idx} className="flex items-center justify-between gap-2 pb-1.5 border-b last:border-b-0 border-[#EFE7D9] dark:border-[#2B2017]">
                                      <div>
                                        <p className="font-semibold text-[#111111] dark:text-[#FAF7F2]">
                                          {it.productName}
                                        </p>
                                        <p className="text-[10px] text-[#6E655A] dark:text-[#AFA395]">
                                          {it.size} · SKU: {it.sku} · Qty {it.quantity}
                                        </p>
                                      </div>
                                      <span className="font-bold text-[#111111] dark:text-[#DFC48C]">
                                        {formatINR(it.totalPrice)}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <ul className="space-y-1 text-[#4E453B] dark:text-[#D5CBBF]">
                                  {order.items.map((line, i) => (
                                    <li key={i} className="flex items-center justify-between gap-2">
                                      <span>
                                        • {line.productName} ×{line.quantity}
                                      </span>
                                      <span className="font-semibold">{formatINR(line.price * line.quantity)}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                              {order.financials && (
                                <div className="pt-2 border-t border-[#E5DDD0] dark:border-[#32261C] space-y-1 text-[11px] text-[#6E655A] dark:text-[#AFA395]">
                                  <div className="flex justify-between">
                                    <span>Subtotal</span>
                                    <span>{formatINR(order.financials.subtotal)}</span>
                                  </div>
                                  {order.financials.discountAmount > 0 && (
                                    <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                                      <span>
                                        Discount {order.financials.couponCode ? `(${order.financials.couponCode})` : ''}
                                      </span>
                                      <span>-{formatINR(order.financials.discountAmount)}</span>
                                    </div>
                                  )}
                                  <div className="flex justify-between">
                                    <span>Shipping</span>
                                    <span>
                                      {order.financials.shippingFee > 0
                                        ? formatINR(order.financials.shippingFee)
                                        : 'FREE'}
                                    </span>
                                  </div>
                                  <div className="flex justify-between font-bold text-[#111111] dark:text-[#FAF7F2] pt-1">
                                    <span>Total Paid (incl. GST)</span>
                                    <span>{formatINR(order.totalAmount)}</span>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Shipping & Tracking */}
                            <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-[#1B140F] border border-[#E5DDD0] dark:border-[#32261C] space-y-3">
                              <div>
                                <h4 className="font-bold uppercase tracking-wider text-[10px] text-[#9A7B3F] dark:text-[#C9A96B]">
                                  Shipping Destination
                                </h4>
                                <p className="font-semibold text-[#111111] dark:text-[#FAF7F2] mt-1">
                                  {order.shippingAddress?.fullName || order.customerName} ({order.shippingAddress?.phone || order.phone})
                                </p>
                                <p className="text-[#5E5449] dark:text-[#BFB5A7] mt-0.5">
                                  {order.shippingAddress
                                    ? `${order.shippingAddress.street}, ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postcode}`
                                    : order.city}
                                </p>
                                {order.customerNote && (
                                  <p className="mt-1.5 text-[11px] italic text-[#8E6F36] dark:text-[#C9A96B]">
                                    Note: &ldquo;{order.customerNote}&rdquo;
                                  </p>
                                )}
                              </div>

                              <div className="pt-2.5 border-t border-[#E5DDD0] dark:border-[#32261C]">
                                <h4 className="font-bold uppercase tracking-wider text-[10px] text-[#9A7B3F] dark:text-[#C9A96B] flex items-center gap-1.5">
                                  <Truck className="w-3.5 h-3.5" />
                                  Courier &amp; Tracking
                                </h4>
                                {order.fulfillment?.awb ? (
                                  <div className="mt-1 space-y-1">
                                    <p className="font-semibold text-[#111111] dark:text-[#FAF7F2]">
                                      {order.fulfillment.courier} · AWB:{' '}
                                      <span className="font-mono">{order.fulfillment.awb}</span>
                                    </p>
                                    {order.fulfillment.trackingUrl && (
                                      <a
                                        href={order.fulfillment.trackingUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#8E6F36] dark:text-[#C9A96B] hover:underline"
                                      >
                                        <span>Track Live Shipment</span>
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                    )}
                                  </div>
                                ) : (
                                  <p className="text-[#6E655A] dark:text-[#AFA395] mt-1">
                                    {order.fulfillment?.courier || 'Bluedart Express Air'} — Preparing parcel &amp; batch check
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Order Timeline */}
                          {order.timeline && order.timeline.length > 0 && (
                            <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-[#1B140F] border border-[#E5DDD0] dark:border-[#32261C]">
                              <h4 className="font-bold uppercase tracking-wider text-[10px] text-[#9A7B3F] dark:text-[#C9A96B] mb-2.5">
                                Activity Timeline
                              </h4>
                              <div className="space-y-2">
                                {order.timeline.map((ev, idx) => (
                                  <div key={idx} className="flex items-start justify-between gap-3 text-[11px]">
                                    <span className="font-medium text-[#111111] dark:text-[#FAF7F2]">
                                      • {ev.event}
                                    </span>
                                    <span className="text-[#6E655A] dark:text-[#AFA395] shrink-0">
                                      {ev.timestamp}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Action Buttons */}
                          <div className="flex flex-wrap items-center gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={() => handleReorder(order)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E150E] dark:bg-[#C9A96B] text-[#FAF7F2] dark:text-[#16100C] font-bold text-[11px] uppercase tracking-wider cursor-pointer hover:opacity-90"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Reorder Items</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => window.print()}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#DDD3C3] dark:border-[#382B20] text-[#4E453B] dark:text-[#D5CBBF] font-bold text-[11px] uppercase tracking-wider cursor-pointer hover:border-[#C9A96B]"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>Print Summary</span>
                            </button>
                            <a
                              href={`https://wa.me/${hotline}?text=${waMessage}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-emerald-600/30 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 font-bold text-[11px] uppercase tracking-wider hover:border-emerald-500"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>WhatsApp Concierge</span>
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          )}

          {/* 4. SAVED ADDRESSES TAB */}
          {activeTab === 'addresses' && (
            <div className="space-y-5">
              <div className="rounded-2xl bg-[#FAF8F4] dark:bg-[#1B140F] border border-[#E5DDD0] dark:border-[#32261C] p-5 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#111111] dark:text-[#FAF7F2]">
                    Saved Delivery Addresses ({profile?.addresses.length || 0})
                  </h2>
                  <p className="text-xs text-[#6E655A] dark:text-[#AFA395]">
                    Default address auto-fills cleanly during checkout.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenAddAddress}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E150E] dark:bg-[#C9A96B] text-[#FAF7F2] dark:text-[#16100C] text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Address</span>
                </button>
              </div>

              {showAddressForm && (
                <form
                  onSubmit={handleSaveAddress}
                  className="rounded-2xl bg-[#FAF8F4] dark:bg-[#1B140F] border border-[#C9A96B]/60 p-6 space-y-4 shadow-md"
                >
                  <h3 className="font-display text-lg font-semibold text-[#111111] dark:text-[#FAF7F2]">
                    {editingAddressId ? 'Edit Delivery Address' : 'New Delivery Address'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="text-xs font-bold text-[#4E453B] dark:text-[#D5CBBF] block mb-1">
                        Label (e.g. Home, Office) *
                      </label>
                      <input
                        type="text"
                        required
                        value={addressForm.label}
                        onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                        className="w-full rounded-xl bg-white dark:bg-[#140F0B] border border-[#DDD3C3] dark:border-[#382B20] px-3 py-2 text-xs text-[#111111] dark:text-[#FAF7F2] outline-none focus:border-[#C9A96B]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#4E453B] dark:text-[#D5CBBF] block mb-1">
                        Recipient Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={addressForm.recipientName}
                        onChange={(e) =>
                          setAddressForm({ ...addressForm, recipientName: e.target.value })
                        }
                        className="w-full rounded-xl bg-white dark:bg-[#140F0B] border border-[#DDD3C3] dark:border-[#382B20] px-3 py-2 text-xs text-[#111111] dark:text-[#FAF7F2] outline-none focus:border-[#C9A96B]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#4E453B] dark:text-[#D5CBBF] block mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={addressForm.phone}
                        onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                        className="w-full rounded-xl bg-white dark:bg-[#140F0B] border border-[#DDD3C3] dark:border-[#382B20] px-3 py-2 text-xs text-[#111111] dark:text-[#FAF7F2] outline-none focus:border-[#C9A96B]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#4E453B] dark:text-[#D5CBBF] block mb-1">
                        PIN Code *
                      </label>
                      <input
                        type="text"
                        required
                        value={addressForm.postcode}
                        onChange={(e) =>
                          setAddressForm({ ...addressForm, postcode: e.target.value })
                        }
                        className="w-full rounded-xl bg-white dark:bg-[#140F0B] border border-[#DDD3C3] dark:border-[#382B20] px-3 py-2 text-xs text-[#111111] dark:text-[#FAF7F2] outline-none focus:border-[#C9A96B]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-[#4E453B] dark:text-[#D5CBBF] block mb-1">
                        Street Address / Building / Landmark *
                      </label>
                      <input
                        type="text"
                        required
                        value={addressForm.street}
                        onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                        className="w-full rounded-xl bg-white dark:bg-[#140F0B] border border-[#DDD3C3] dark:border-[#382B20] px-3 py-2 text-xs text-[#111111] dark:text-[#FAF7F2] outline-none focus:border-[#C9A96B]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#4E453B] dark:text-[#D5CBBF] block mb-1">
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        value={addressForm.city}
                        onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                        className="w-full rounded-xl bg-white dark:bg-[#140F0B] border border-[#DDD3C3] dark:border-[#382B20] px-3 py-2 text-xs text-[#111111] dark:text-[#FAF7F2] outline-none focus:border-[#C9A96B]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#4E453B] dark:text-[#D5CBBF] block mb-1">
                        State *
                      </label>
                      <input
                        type="text"
                        required
                        value={addressForm.state}
                        onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                        className="w-full rounded-xl bg-white dark:bg-[#140F0B] border border-[#DDD3C3] dark:border-[#382B20] px-3 py-2 text-xs text-[#111111] dark:text-[#FAF7F2] outline-none focus:border-[#C9A96B]"
                      />
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4E453B] dark:text-[#D5CBBF] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!addressForm.isDefault}
                      onChange={(e) =>
                        setAddressForm({ ...addressForm, isDefault: e.target.checked })
                      }
                      className="rounded accent-[#C9A96B]"
                    />
                    <span>Set as default checkout address</span>
                  </label>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(false)}
                      className="px-4 py-2 rounded-xl border border-[#DDD3C3] dark:border-[#382B20] text-xs font-bold text-[#5E5449] dark:text-[#BFB5A7] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingAddress}
                      className="px-5 py-2 rounded-xl bg-[#1E150E] dark:bg-[#C9A96B] text-[#FAF7F2] dark:text-[#16100C] text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                    >
                      {savingAddress ? 'Saving...' : 'Save Address'}
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(profile?.addresses || []).length === 0 ? (
                  <div className="md:col-span-2 rounded-2xl bg-[#FAF8F4] dark:bg-[#1B140F] border border-[#E5DDD0] dark:border-[#32261C] p-10 text-center">
                    <MapPin className="w-9 h-9 text-[#C9A96B]/70 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-[#111111] dark:text-[#FAF7F2]">
                      No saved addresses yet
                    </p>
                    <p className="text-xs text-[#6E655A] dark:text-[#AFA395] mt-1">
                      Add your Home or Office address once to speed up future orders.
                    </p>
                  </div>
                ) : (
                  profile!.addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`rounded-2xl p-5 border flex flex-col justify-between gap-4 ${
                        addr.isDefault
                          ? 'bg-[#FAF8F4] dark:bg-[#1E1610] border-[#C9A96B]'
                          : 'bg-[#FAF8F4] dark:bg-[#1B140F] border-[#E5DDD0] dark:border-[#32261C]'
                      }`}
                    >
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#111111] dark:text-[#FAF7F2] text-sm">
                            {addr.label}
                          </span>
                          {addr.isDefault && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EFE7D9] dark:bg-[#C9A96B]/20 text-[#8E6F36] dark:text-[#DFC48C] text-[10px] font-bold uppercase">
                              <Star className="w-2.5 h-2.5 fill-current" />
                              Default
                            </span>
                          )}
                        </div>
                        <p className="font-semibold text-[#3C332B] dark:text-[#E5DCD0]">
                          {addr.recipientName}
                        </p>
                        <p className="text-[#5E5449] dark:text-[#BFB5A7]">{addr.street}</p>
                        <p className="text-[#5E5449] dark:text-[#BFB5A7]">
                          {addr.city}, {addr.state} — {addr.postcode}
                        </p>
                        <p className="text-[#6E655A] dark:text-[#AFA395]">Phone: {addr.phone}</p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-[#E5DDD0] dark:border-[#32261C] text-[11px] font-bold">
                        {!addr.isDefault ? (
                          <button
                            type="button"
                            onClick={() => handleSetDefaultAddress(addr.id)}
                            className="text-[#8E6F36] dark:text-[#C9A96B] hover:underline cursor-pointer"
                          >
                            Make Default
                          </button>
                        ) : (
                          <span className="text-emerald-700 dark:text-emerald-400">
                            Active for Checkout
                          </span>
                        )}
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleEditAddress(addr)}
                            className="inline-flex items-center gap-1 text-[#4E453B] dark:text-[#D5CBBF] hover:text-[#9A7B3F] cursor-pointer"
                          >
                            <Edit2 className="w-3 h-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(addr.id)}
                            className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 5. WISHLIST TAB */}
          {activeTab === 'wishlist' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#FAF8F4] dark:bg-[#1B140F] border border-[#E5DDD0] dark:border-[#32261C] p-5 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#111111] dark:text-[#FAF7F2]">
                    Saved Fragrance Wishlist ({wishlistProducts.length})
                  </h2>
                  <p className="text-xs text-[#6E655A] dark:text-[#AFA395]">
                    Reserve bottles you have your eye on or move them to your bag.
                  </p>
                </div>
                <Link
                  href="/shop"
                  className="text-xs font-bold text-[#8E6F36] dark:text-[#C9A96B] hover:underline"
                >
                  Browse Full Vault →
                </Link>
              </div>

              {wishlistProducts.length === 0 ? (
                <div className="rounded-2xl bg-[#FAF8F4] dark:bg-[#1B140F] border border-[#E5DDD0] dark:border-[#32261C] p-10 text-center">
                  <Heart className="w-9 h-9 text-[#C9A96B]/70 mx-auto mb-3" />
                  <p className="text-sm font-semibold text-[#111111] dark:text-[#FAF7F2]">
                    Your wishlist is currently empty
                  </p>
                  <p className="text-xs text-[#6E655A] dark:text-[#AFA395] mt-1">
                    Tap the heart icon on any perfume bottle to bookmark it here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {wishlistProducts.map((product) => (
                    <div
                      key={product.id}
                      className="rounded-2xl bg-[#FAF8F4] dark:bg-[#1B140F] border border-[#E5DDD0] dark:border-[#32261C] overflow-hidden flex flex-col justify-between"
                    >
                      <Link href={`/product/${product.id}`} className="block p-4">
                        <div className="aspect-square rounded-xl bg-white dark:bg-[#140F0B] overflow-hidden flex items-center justify-center p-3">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9A7B3F] dark:text-[#C9A96B] mt-3">
                          {product.house}
                        </p>
                        <h3 className="font-display text-base font-semibold text-[#111111] dark:text-[#FAF7F2] mt-0.5 truncate">
                          {product.name}
                        </h3>
                        <p className="text-xs font-bold text-[#111111] dark:text-[#DFC48C] mt-1">
                          {formatINR(product.price)} · {product.size}
                        </p>
                      </Link>
                      <div className="px-4 pb-4 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(product, 1)
                            setIsCartOpen(true)
                          }}
                          className="flex-1 py-2 px-3 rounded-xl bg-[#1E150E] dark:bg-[#C9A96B] text-[#FAF7F2] dark:text-[#16100C] text-[11px] font-bold uppercase tracking-wider cursor-pointer"
                        >
                          Add to Bag
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const res = toggleWishlistId(product.id)
                            setWishlistIds(res.ids)
                          }}
                          title="Remove from Wishlist"
                          className="p-2 rounded-xl border border-[#DDD3C3] dark:border-[#382B20] text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 6. SECURITY & PASSWORD TAB */}
          {activeTab === 'security' && (
            <div className="rounded-2xl bg-[#FAF8F4] dark:bg-[#1B140F] border border-[#E5DDD0] dark:border-[#32261C] p-6 sm:p-8 space-y-6">
              <div className="pb-4 border-b border-[#E5DDD0] dark:border-[#32261C]">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A7B3F] dark:text-[#C9A96B]">
                  Supabase Auth Protection
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#111111] dark:text-[#FAF7F2] mt-0.5">
                  Account Security &amp; Password
                </h2>
              </div>

              <div className="p-4 rounded-xl bg-[#EFE7D9]/50 dark:bg-[#241B14] border border-[#E5DDD0] dark:border-[#36291E] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-bold text-[#111111] dark:text-[#FAF7F2] block">
                    Signed in as {user.email}
                  </span>
                  <span className="text-[#6E655A] dark:text-[#AFA395]">
                    Authentication Provider:{' '}
                    {user.app_metadata?.provider === 'google' ? 'Google OAuth' : 'Email & Password'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!user.email) return
                    const { error } = await resetPasswordForEmail(user.email)
                    if (error) showToast(error.message, 'err')
                    else showToast(`Password reset link sent to ${user.email}.`)
                  }}
                  className="px-4 py-2 rounded-xl border border-[#C9A96B] text-[#8E6F36] dark:text-[#DFC48C] font-bold text-[11px] uppercase tracking-wider hover:bg-[#C9A96B]/10 cursor-pointer shrink-0"
                >
                  Send Reset Link
                </button>
              </div>

              <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
                <h3 className="font-bold text-sm text-[#111111] dark:text-[#FAF7F2] flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#C9A96B]" />
                  Set / Update Account Password
                </h3>
                <div>
                  <label className="text-xs font-bold text-[#4E453B] dark:text-[#D5CBBF] block mb-1">
                    New Password (min 6 characters)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-xl bg-white dark:bg-[#140F0B] border border-[#DDD3C3] dark:border-[#382B20] px-3.5 py-2.5 text-xs text-[#111111] dark:text-[#FAF7F2] outline-none focus:border-[#C9A96B]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#4E453B] dark:text-[#D5CBBF] block mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-xl bg-white dark:bg-[#140F0B] border border-[#DDD3C3] dark:border-[#382B20] px-3.5 py-2.5 text-xs text-[#111111] dark:text-[#FAF7F2] outline-none focus:border-[#C9A96B]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="px-5 py-2.5 rounded-xl bg-[#1E150E] dark:bg-[#C9A96B] text-[#FAF7F2] dark:text-[#16100C] text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                >
                  {savingPassword ? 'Updating Password...' : 'Update Password'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
