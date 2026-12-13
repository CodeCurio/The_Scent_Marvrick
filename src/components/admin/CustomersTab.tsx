'use client'

import React, { useState, useMemo } from 'react'
import {
  Search,
  Mail,
  Phone,
  MapPin,
  Download,
  TrendingUp,
  UserCheck,
  UserX,
  X,
  Heart,
  ShoppingBag,
  Eye,
  MessageSquare,
  ShieldBan,
} from 'lucide-react'
import {
  BlockedIdentifier,
  CustomerProfile,
  Order,
  blockIdentifier,
  normalizeIdentifierValue,
  saveStoredCustomer,
} from '@/lib/services/storeService'
import { Product, PRODUCTS, formatINR } from '@/data/fragrances'
import { SimpleMonthlyBarChart, MonthlyCountPoint } from '@/components/admin/AnalyticsCharts'

interface CustomersTabProps {
  customers: CustomerProfile[]
  orders?: Order[]
  products?: Product[]
  blockedList?: BlockedIdentifier[]
  onCustomersUpdated?: (updated: CustomerProfile[]) => void
  onBlockedUpdated?: (updated: BlockedIdentifier[]) => void
}

function resolveCustomerMonthKey(c: CustomerProfile): string {
  if (c.createdAt) {
    const dt = new Date(c.createdAt)
    if (!Number.isNaN(dt.getTime())) {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
      })
        .format(dt)
        .slice(0, 7)
    }
  }
  if (c.joinedDate) {
    const dt = new Date(c.joinedDate)
    if (!Number.isNaN(dt.getTime())) {
      return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`
    }
  }
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export default function CustomersTab({
  customers,
  orders = [],
  products = PRODUCTS,
  blockedList = [],
  onCustomersUpdated,
  onBlockedUpdated,
}: CustomersTabProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Suspended'>('all')
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerProfile | null>(null)
  const [noteDraft, setNoteDraft] = useState('')

  const filtered = customers.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.city.toLowerCase().includes(search.toLowerCase())
    const currentStatus = c.status || 'Active'
    const matchesStatus = statusFilter === 'all' || currentStatus === statusFilter
    return matchesSearch && matchesStatus
  })

  // Genuine Monthly User Growth Chart derived strictly from DB customers
  const growthSeries = useMemo<MonthlyCountPoint[]>(() => {
    if (customers.length === 0) return []
    const monthBuckets = new Map<string, number>()

    customers.forEach((c) => {
      const mKey = resolveCustomerMonthKey(c)
      monthBuckets.set(mKey, (monthBuckets.get(mKey) || 0) + 1)
    })

    const sortedKeys = Array.from(monthBuckets.keys()).sort()
    let cumulative = 0
    return sortedKeys.map((key) => {
      const count = monthBuckets.get(key) || 0
      cumulative += count
      const [y, m] = key.split('-').map(Number)
      const label = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-IN', {
        month: 'short',
        year: '2-digit',
        timeZone: 'UTC',
      })
      return { key, label, count, cumulative }
    })
  }, [customers])

  const momGrowthLabel = useMemo(() => {
    if (growthSeries.length < 2) {
      return `${customers.length} Total Collectors`
    }
    const prev = growthSeries[growthSeries.length - 2].count
    const curr = growthSeries[growthSeries.length - 1].count
    if (prev === 0) return `+${curr} This Month`
    const pct = Math.round(((curr - prev) / prev) * 100)
    return `${pct >= 0 ? '+' : ''}${pct}% MoM`
  }, [growthSeries, customers.length])

  // Export CSV / Excel compatible sheet for WhatsApp & SMS campaigns
  const handleExportCampaignCSV = () => {
    const headers = [
      'Customer ID',
      'Full Name',
      'Phone (WhatsApp/SMS)',
      'Email',
      'City',
      'Tier',
      'Account Status',
      'WhatsApp Opt-In',
      'SMS Opt-In',
      'Order Count',
      'Net Spend (INR)',
    ]
    const rows = filtered.map((c) => [
      c.id,
      `"${c.name}"`,
      `"${c.phone}"`,
      c.email,
      `"${c.city}"`,
      c.tier,
      c.status || 'Active',
      c.marketingOptIn?.whatsapp !== false ? 'YES' : 'NO',
      c.marketingOptIn?.sms !== false ? 'YES' : 'NO',
      c.orderCount,
      c.netSpend,
    ])
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const encoded = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encoded)
    link.setAttribute('download', `TSM_CRM_WhatsApp_SMS_List_${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleToggleStatus = async (customer: CustomerProfile, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    const nextStatus: 'Active' | 'Suspended' = (customer.status || 'Active') === 'Active' ? 'Suspended' : 'Active'
    const updatedCustomer: CustomerProfile = { ...customer, status: nextStatus }
    const updatedList = await saveStoredCustomer(updatedCustomer)
    onCustomersUpdated?.(updatedList)
    if (selectedCustomer?.id === customer.id) {
      setSelectedCustomer(updatedCustomer)
    }
  }

  const blockedNormalizedSet = useMemo(() => {
    const set = new Set<string>()
    blockedList.forEach((b) => {
      set.add(`${b.identifierType}:${normalizeIdentifierValue(b.identifier, b.identifierType)}`)
    })
    return set
  }, [blockedList])

  const isCustomerBlocked = (c: CustomerProfile): boolean => {
    const phoneKey = c.phone ? `phone:${normalizeIdentifierValue(c.phone, 'phone')}` : ''
    const emailKey = c.email ? `email:${normalizeIdentifierValue(c.email, 'email')}` : ''
    const acctKey = `account:${normalizeIdentifierValue(c.email || c.name, 'account')}`
    return (
      (phoneKey !== '' && blockedNormalizedSet.has(phoneKey)) ||
      (emailKey !== '' && blockedNormalizedSet.has(emailKey)) ||
      blockedNormalizedSet.has(acctKey)
    )
  }

  const handleBlockCustomer = async (customer: CustomerProfile, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    const reasonInput = window.prompt(
      `Block ${customer.name} (${customer.phone || customer.email}) from checkout? Enter block reason:`,
      'Fake COD / RTO Abuser'
    )
    if (reasonInput === null) return
    const reason = reasonInput.trim() || 'Fake COD / RTO Abuser'

    let latestBlocked = blockedList
    if (customer.phone && customer.phone.trim()) {
      latestBlocked = await blockIdentifier({
        identifier: customer.phone.trim(),
        identifierType: 'phone',
        customerName: customer.name,
        reason,
      })
    }
    if (customer.email && customer.email.trim()) {
      latestBlocked = await blockIdentifier({
        identifier: customer.email.trim(),
        identifierType: 'email',
        customerName: customer.name,
        reason,
      })
    }
    onBlockedUpdated?.(latestBlocked)

    if ((customer.status || 'Active') !== 'Suspended') {
      const updatedCustomer: CustomerProfile = { ...customer, status: 'Suspended' }
      const updatedCustomers = await saveStoredCustomer(updatedCustomer)
      onCustomersUpdated?.(updatedCustomers)
      if (selectedCustomer?.id === customer.id) {
        setSelectedCustomer(updatedCustomer)
      }
    }
  }

  const handleOpenProfile = (c: CustomerProfile) => {
    setSelectedCustomer(c)
    setNoteDraft(c.notes || '')
  }

  const handleSaveNotes = async () => {
    if (!selectedCustomer) return
    const updatedCustomer: CustomerProfile = { ...selectedCustomer, notes: noteDraft }
    const updatedList = await saveStoredCustomer(updatedCustomer)
    onCustomersUpdated?.(updatedList)
    setSelectedCustomer(updatedCustomer)
  }

  // Orders & Wishlist matched for selected customer
  const customerOrders = useMemo(() => {
    if (!selectedCustomer) return []
    return orders.filter(
      (o) =>
        o.email.toLowerCase() === selectedCustomer.email.toLowerCase() ||
        o.customerName.toLowerCase() === selectedCustomer.name.toLowerCase()
    )
  }, [selectedCustomer, orders])

  const customerWishlist = useMemo(() => {
    if (!selectedCustomer?.wishlistIds) return []
    return products.filter((p) => selectedCustomer.wishlistIds?.includes(p.id))
  }, [selectedCustomer, products])

  return (
    <div className="space-y-6">
      {/* Header & Campaign CSV Export */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Customer Directory &amp; CRM ({customers.length})
          </h2>
          <p className="text-xs text-slate-500">
            Search profiles, export WhatsApp/SMS campaign lists, inspect order history &amp; wishlists, and control account status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex rounded-xl border border-slate-200 bg-white p-0.5 text-xs font-bold">
            {(['all', 'Active', 'Suspended'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg capitalize cursor-pointer ${
                  statusFilter === st ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, email, city..."
              className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-[#0E3231]"
            />
          </div>

          <button
            onClick={handleExportCampaignCSV}
            className="px-4 py-2 rounded-xl bg-[#0E3231] hover:bg-[#174E4C] text-[#F0E2C8] font-bold text-xs flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV (WhatsApp / SMS)</span>
          </button>
        </div>
      </div>

      {/* User Growth Chart (Database Driven) */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span>User Growth &amp; Collector Signups Chart</span>
            </h3>
            <p className="text-[11px] text-slate-500">
              Live monthly client acquisitions grouped directly from your Supabase customer directory
            </p>
          </div>
          <span className="text-xs font-black text-[#0E3231] bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            {momGrowthLabel}
          </span>
        </div>

        <SimpleMonthlyBarChart data={growthSeries} unitLabel="collectors" />
      </div>

      {/* Customer Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c) => {
          const isSuspended = (c.status || 'Active') === 'Suspended'
          const isBlocked = isCustomerBlocked(c)
          return (
            <div
              key={c.id}
              onClick={() => handleOpenProfile(c)}
              className={`p-5 rounded-2xl bg-white border shadow-xs space-y-4 hover:shadow-md transition-all cursor-pointer ${
                isSuspended ? 'border-rose-200 bg-rose-50/20' : 'border-slate-200 hover:border-[#C8AD77]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{c.name}</h4>
                  <span className="text-[10px] text-slate-400">Client since {c.joinedDate}</span>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span
                    className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      c.tier === 'VIP Sovereign'
                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {c.tier}
                  </span>
                  <span
                    className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                      isSuspended
                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    }`}
                  >
                    {isSuspended ? 'Suspended' : 'Active'}
                  </span>
                  {isBlocked && (
                    <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-900 text-white">
                      Blocked at Checkout
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600">
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{c.email}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{c.phone}</span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">
                    {c.addresses[0]?.street}, {c.city}
                  </span>
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Orders</span>
                  <span className="text-sm font-black text-slate-900">{c.orderCount} Orders</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Net Spend</span>
                  <span className="text-sm font-black text-[#0E3231]">{formatINR(c.netSpend)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleOpenProfile(c)}
                  className="flex-1 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Profile &amp; Orders</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => handleToggleStatus(c, e)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border ${
                    isSuspended
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  {isSuspended ? 'Reactivate' : 'Suspend'}
                </button>
                <button
                  type="button"
                  onClick={(e) => handleBlockCustomer(c, e)}
                  title={isBlocked ? 'Already in checkout blocklist (click to update/re-block)' : 'Block phone & email from checkout'}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border inline-flex items-center gap-1 ${
                    isBlocked
                      ? 'bg-rose-900 text-white border-rose-900'
                      : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  <ShieldBan className="w-3 h-3" />
                  <span>{isBlocked ? 'Blocked' : 'Block'}</span>
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Individual Profile Modal (Order History + Wishlist + Status + Notes) */}
      {selectedCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-3xl border border-slate-200 shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-5 sm:p-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900">{selectedCustomer.name}</h3>
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase">
                    {selectedCustomer.tier}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                      (selectedCustomer.status || 'Active') === 'Suspended'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {selectedCustomer.status || 'Active'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedCustomer.email} · {selectedCustomer.phone} · Client since {selectedCustomer.joinedDate}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleBlockCustomer(selectedCustomer)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border ${
                    isCustomerBlocked(selectedCustomer)
                      ? 'bg-rose-900 text-white border-rose-900'
                      : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  <ShieldBan className="w-3.5 h-3.5" />
                  <span>{isCustomerBlocked(selectedCustomer) ? 'Blocked at Checkout' : 'Block Phone & Email'}</span>
                </button>
                <button
                  onClick={() => handleToggleStatus(selectedCustomer)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border ${
                    (selectedCustomer.status || 'Active') === 'Suspended'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  {(selectedCustomer.status || 'Active') === 'Suspended' ? (
                    <>
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Activate Account</span>
                    </>
                  ) : (
                    <>
                      <UserX className="w-3.5 h-3.5" />
                      <span>Suspend Account</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
              {/* Order History */}
              <div className="space-y-2.5">
                <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-[#0E3231]" />
                  <span>Linked Order History ({customerOrders.length})</span>
                </h4>
                {customerOrders.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-500">
                    No matching orders in current dataset (Lifetime records: {selectedCustomer.orderCount} orders ·{' '}
                    {formatINR(selectedCustomer.netSpend)}).
                  </div>
                ) : (
                  <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                    {customerOrders.map((ord) => (
                      <div key={ord.id} className="p-3 flex items-center justify-between">
                        <div>
                          <span className="font-bold text-slate-900">{ord.id}</span> ·{' '}
                          <span className="text-slate-500">{ord.date}</span>
                          <p className="text-[11px] text-slate-600 mt-0.5">
                            {ord.items.map((it) => `${it.quantity}x ${it.productName}`).join(', ')}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="font-black text-slate-900 block">{formatINR(ord.totalAmount)}</span>
                          <span className="text-[10px] font-bold uppercase text-emerald-700">{ord.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Wishlist */}
              <div className="space-y-2.5">
                <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Heart className="w-4 h-4 text-rose-500" />
                  <span>Saved Fragrance Wishlist ({customerWishlist.length})</span>
                </h4>
                {customerWishlist.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-500">
                    No active wishlist items saved.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {customerWishlist.map((prod) => (
                      <div
                        key={prod.id}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3"
                      >
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="w-11 h-11 rounded-lg object-cover border border-slate-200 bg-white"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-slate-900 truncate">{prod.name}</p>
                          <p className="text-[10px] text-slate-500">
                            {prod.house} · <strong className="text-[#0E3231]">{formatINR(prod.price)}</strong>
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Staff Notes & Marketing Preferences */}
              <div className="space-y-2.5">
                <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-amber-600" />
                  <span>Concierge Staff Notes</span>
                </h4>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Add VIP scent preference or delivery note..."
                    className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold cursor-pointer"
                  >
                    Save Note
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
