'use client'

import React, { useState } from 'react'
import { Plus, Trash2, Edit2, X, Calendar, Layers } from 'lucide-react'
import { Coupon, saveStoredCoupon, deleteStoredCoupon } from '@/lib/services/storeService'
import { Product, PRODUCTS, formatINR } from '@/data/fragrances'

interface CouponsTabProps {
  coupons: Coupon[]
  products?: Product[]
  onCouponsUpdated: (updated: Coupon[]) => void
}

const CATEGORY_OPTIONS = [
  { id: 'all', label: 'All Categories (Storewide)' },
  { id: 'middle-eastern', label: 'Middle Eastern Oud & Extrait' },
  { id: 'french-niche', label: 'French Niche & Parisian' },
  { id: 'designer', label: 'Designer Haute' },
  { id: 'extraits', label: 'Beast-Mode Extraits' },
]

export default function CouponsTab({ coupons, products = PRODUCTS, onCouponsUpdated }: CouponsTabProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null)

  const [code, setCode] = useState('')
  const [type, setType] = useState<'percentage' | 'flat'>('percentage')
  const [value, setValue] = useState(10)
  const [minSpend, setMinSpend] = useState(3000)
  const [maxDiscount, setMaxDiscount] = useState<number | undefined>(1000)
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0])
  const [endDate, setEndDate] = useState('2026-12-31')
  const [usageLimit, setUsageLimit] = useState(200)
  const [perCustomerLimit, setPerCustomerLimit] = useState(1)
  const [firstOrderOnly, setFirstOrderOnly] = useState(false)
  const [eligibleCategories, setEligibleCategories] = useState<string[]>(['all'])
  const [eligibleProductIds, setEligibleProductIds] = useState<string[]>([])

  const openCreateModal = () => {
    setEditingCoupon(null)
    setCode('')
    setType('percentage')
    setValue(10)
    setMinSpend(3000)
    setMaxDiscount(1000)
    setStartDate(new Date().toISOString().split('T')[0])
    setEndDate('2026-12-31')
    setUsageLimit(200)
    setPerCustomerLimit(1)
    setFirstOrderOnly(false)
    setEligibleCategories(['all'])
    setEligibleProductIds([])
    setIsModalOpen(true)
  }

  const openEditModal = (coupon: Coupon) => {
    setEditingCoupon(coupon)
    setCode(coupon.code)
    setType(coupon.type)
    setValue(coupon.value)
    setMinSpend(coupon.minSpend)
    setMaxDiscount(coupon.maxDiscount)
    setStartDate(coupon.startDate || new Date().toISOString().split('T')[0])
    setEndDate(coupon.endDate || '2026-12-31')
    setUsageLimit(coupon.totalUsageLimit || 200)
    setPerCustomerLimit(coupon.perCustomerLimit || 1)
    setFirstOrderOnly(coupon.firstOrderOnly)
    setEligibleCategories(coupon.eligibleCategories && coupon.eligibleCategories.length > 0 ? coupon.eligibleCategories : ['all'])
    setEligibleProductIds(coupon.eligibleProductIds || [])
    setIsModalOpen(true)
  }

  const toggleCategory = (catId: string) => {
    if (catId === 'all') {
      setEligibleCategories(['all'])
      return
    }
    const withoutAll = eligibleCategories.filter((c) => c !== 'all')
    const next = withoutAll.includes(catId)
      ? withoutAll.filter((c) => c !== catId)
      : [...withoutAll, catId]
    setEligibleCategories(next.length === 0 ? ['all'] : next)
  }

  const toggleProductEligibility = (prodId: string) => {
    setEligibleProductIds((prev) =>
      prev.includes(prodId) ? prev.filter((id) => id !== prodId) : [...prev, prodId]
    )
  }

  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim()) return

    const couponObj: Coupon = {
      id: editingCoupon ? editingCoupon.id : `c-${Date.now()}`,
      code: code.trim().toUpperCase(),
      type,
      value: Number(value) || 0,
      minSpend: Number(minSpend) || 0,
      maxDiscount: type === 'percentage' ? maxDiscount : undefined,
      startDate,
      endDate,
      totalUsageLimit: Number(usageLimit) || 1,
      usedCount: editingCoupon ? editingCoupon.usedCount : 0,
      perCustomerLimit: Number(perCustomerLimit) || 1,
      firstOrderOnly,
      eligibleCategories,
      eligibleProductIds: eligibleProductIds.length > 0 ? eligibleProductIds : undefined,
      active: editingCoupon ? editingCoupon.active : true,
    }

    const updated = await saveStoredCoupon(couponObj)
    onCouponsUpdated(updated)
    setIsModalOpen(false)
    setEditingCoupon(null)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Delete this promotional coupon code?')) {
      const updated = await deleteStoredCoupon(id)
      onCouponsUpdated(updated)
    }
  }

  const handleToggle = async (coupon: Coupon) => {
    const updatedCoupon = { ...coupon, active: !coupon.active }
    const updated = await saveStoredCoupon(updatedCoupon)
    onCouponsUpdated(updated)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Promotional Coupons &amp; Merchandising ({coupons.length})
          </h2>
          <p className="text-xs text-slate-500">
            Configure discount codes, expiry dates, max usage limits, and category/product eligibility rules.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-xs transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>Create Coupon</span>
        </button>
      </div>

      {/* Coupons Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-700 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Coupon Code &amp; Validity</th>
                <th className="py-3 px-4">Discount</th>
                <th className="py-3 px-4">Min Spend</th>
                <th className="py-3 px-4">Usage Limit</th>
                <th className="py-3 px-4">Eligibility Rules</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {coupons.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4">
                    <span className="font-mono font-black text-sm text-[#0E3231] block tracking-wider">
                      {c.code}
                    </span>
                    <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3 text-amber-600" />
                      {c.startDate} → <strong>{c.endDate}</strong>
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {c.type === 'percentage' ? `${c.value}% OFF` : `${formatINR(c.value)} FLAT OFF`}
                    {c.maxDiscount && (
                      <span className="text-[10px] text-slate-500 block font-normal">
                        Max Cap: {formatINR(c.maxDiscount)}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-700">{formatINR(c.minSpend)}</td>
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-slate-900">{c.usedCount}</span>
                    <span className="text-slate-400 text-[11px]"> / {c.totalUsageLimit} max</span>
                    <span className="text-[10px] text-slate-400 block">
                      {c.perCustomerLimit}/customer
                    </span>
                  </td>
                  <td className="py-3.5 px-4 space-y-1">
                    <div className="flex flex-wrap gap-1">
                      {c.firstOrderOnly && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-bold">
                          1st Order Only
                        </span>
                      )}
                      {c.eligibleCategories && !c.eligibleCategories.includes('all') ? (
                        c.eligibleCategories.map((cat) => (
                          <span
                            key={cat}
                            className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 text-[10px] font-bold uppercase"
                          >
                            {cat}
                          </span>
                        ))
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold">
                          All Categories
                        </span>
                      )}
                    </div>
                    {c.eligibleProductIds && c.eligibleProductIds.length > 0 && (
                      <span className="text-[10px] text-emerald-700 font-semibold block">
                        +{c.eligibleProductIds.length} Specific Product(s)
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => handleToggle(c)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase cursor-pointer transition-colors ${
                        c.active
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-slate-100 text-slate-500 border border-slate-300'
                      }`}
                    >
                      {c.active ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => openEditModal(c)}
                        title="Edit Coupon"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(c.id)}
                        title="Delete Coupon"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Coupon Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full border border-slate-200 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  {editingCoupon ? `Edit Coupon: ${editingCoupon.code}` : 'Create New Coupon Code'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Set validity dates, max redemptions, and category or product eligibility.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCoupon} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="font-bold text-slate-700 block mb-1">Coupon Code *</label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="e.g. LUXURY20"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono font-bold outline-none uppercase"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Discount Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Value {type === 'percentage' ? '(%)' : '(₹)'}
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={value}
                    onChange={(e) => setValue(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-bold outline-none"
                  />
                </div>
              </div>

              {/* Spend & Usage Limits */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Min Spend (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={minSpend}
                    onChange={(e) => setMinSpend(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Max Cap (₹)</label>
                  <input
                    type="number"
                    min={0}
                    disabled={type === 'flat'}
                    value={type === 'percentage' ? maxDiscount || '' : ''}
                    onChange={(e) => setMaxDiscount(e.target.value ? Number(e.target.value) : undefined)}
                    placeholder={type === 'flat' ? 'N/A' : 'Optional'}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Max Usage Limit *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={usageLimit}
                    onChange={(e) => setUsageLimit(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-bold outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Per Customer</label>
                  <input
                    type="number"
                    min={1}
                    value={perCustomerLimit}
                    onChange={(e) => setPerCustomerLimit(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
              </div>

              {/* Start & Expiry Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Expiry Date *</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-bold outline-none focus:border-[#0E3231]"
                  />
                </div>
              </div>

              {/* Category Eligibility */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#0E3231]" />
                  <span>Eligible Categories</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {CATEGORY_OPTIONS.map((cat) => {
                    const selected = eligibleCategories.includes(cat.id)
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleCategory(cat.id)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer transition-colors ${
                          selected
                            ? 'bg-[#0E3231] text-[#F0E2C8] border-[#0E3231]'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {cat.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Product Eligibility (Optional Override) */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">Specific Product Eligibility (Optional)</span>
                  <span className="text-[10px] text-slate-500">
                    {eligibleProductIds.length === 0
                      ? 'Applies to all products in selected categories'
                      : `${eligibleProductIds.length} product(s) restricted`}
                  </span>
                </div>
                <div className="max-h-28 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pr-1">
                  {products.map((p) => {
                    const checked = eligibleProductIds.includes(p.id)
                    return (
                      <label
                        key={p.id}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border cursor-pointer text-[11px] ${
                          checked ? 'bg-amber-50 border-amber-300 text-amber-950 font-bold' : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleProductEligibility(p.id)}
                          className="rounded text-[#0E3231]"
                        />
                        <span className="truncate">{p.name}</span>
                      </label>
                    )
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="firstOrderCheck"
                  checked={firstOrderOnly}
                  onChange={(e) => setFirstOrderOnly(e.target.checked)}
                  className="rounded text-[#0E3231] cursor-pointer"
                />
                <label htmlFor="firstOrderCheck" className="font-semibold text-slate-700 cursor-pointer">
                  Restrict to First-Time Customers Only
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer"
                >
                  {editingCoupon ? 'Update Coupon' : 'Create & Activate Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
