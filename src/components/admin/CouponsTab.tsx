'use client'

import React, { useState } from 'react'
import { Plus, Tag, Trash2, CheckCircle2, Clock, Percent, DollarSign, X } from 'lucide-react'
import { Coupon, saveStoredCoupon, deleteStoredCoupon } from '@/lib/services/storeService'
import { formatINR } from '@/data/fragrances'

interface CouponsTabProps {
  coupons: Coupon[]
  onCouponsUpdated: (updated: Coupon[]) => void
}

export default function CouponsTab({ coupons, onCouponsUpdated }: CouponsTabProps) {
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [code, setCode] = useState('')
  const [type, setType] = useState<'percentage' | 'flat'>('percentage')
  const [value, setValue] = useState(10)
  const [minSpend, setMinSpend] = useState(3000)
  const [maxDiscount, setMaxDiscount] = useState<number | undefined>(1000)
  const [usageLimit, setUsageLimit] = useState(200)
  const [firstOrderOnly, setFirstOrderOnly] = useState(false)

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim()) return

    const newCoupon: Coupon = {
      id: `c-${Date.now()}`,
      code: code.trim().toUpperCase(),
      type,
      value,
      minSpend,
      maxDiscount: type === 'percentage' ? maxDiscount : undefined,
      startDate: new Date().toISOString().split('T')[0],
      endDate: '2026-12-31',
      totalUsageLimit: usageLimit,
      usedCount: 0,
      perCustomerLimit: 1,
      firstOrderOnly,
      active: true,
    }

    const updated = await saveStoredCoupon(newCoupon)
    onCouponsUpdated(updated)
    setIsAddOpen(false)
    setCode('')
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
            Promotional Coupons & Merchandising ({coupons.length})
          </h2>
          <p className="text-xs text-slate-500">
            Configure discount codes, cart limits, maximum caps, and first-order rules.
          </p>
        </div>
        <button
          onClick={() => setIsAddOpen(true)}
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
                <th className="py-3 px-4">Coupon Code</th>
                <th className="py-3 px-4">Discount</th>
                <th className="py-3 px-4">Min Spend</th>
                <th className="py-3 px-4">Usage Count</th>
                <th className="py-3 px-4">Rules</th>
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
                    <span className="text-[10px] text-slate-400">Valid till {c.endDate}</span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {c.type === 'percentage' ? `${c.value}% OFF` : `${formatINR(c.value)} FLAT OFF`}
                    {c.maxDiscount && (
                      <span className="text-[10px] text-slate-500 block font-normal">
                        Max Cap: {formatINR(c.maxDiscount)}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-700">
                    {formatINR(c.minSpend)}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-slate-900">{c.usedCount}</span>
                    <span className="text-slate-400 text-[11px]"> / {c.totalUsageLimit}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    {c.firstOrderOnly && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-bold">
                        1st Order Only
                      </span>
                    )}
                    {!c.firstOrderOnly && (
                      <span className="text-slate-500 text-[11px]">All Customers</span>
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
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Coupon Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900">Create New Coupon Code</h3>
              <button onClick={() => setIsAddOpen(false)} className="p-1 rounded-md text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateCoupon} className="space-y-4 text-xs">
              <div>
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

              <div className="grid grid-cols-2 gap-3">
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
                    value={value}
                    onChange={(e) => setValue(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-bold outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Min Spend (₹)</label>
                  <input
                    type="number"
                    value={minSpend}
                    onChange={(e) => setMinSpend(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Max Cap (₹)</label>
                  <input
                    type="number"
                    value={maxDiscount || ''}
                    onChange={(e) => setMaxDiscount(e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="Optional"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="firstOrderCheck"
                  checked={firstOrderOnly}
                  onChange={(e) => setFirstOrderOnly(e.target.checked)}
                  className="rounded text-[#0E3231]"
                />
                <label htmlFor="firstOrderCheck" className="font-semibold text-slate-700 cursor-pointer">
                  Restrict to First-Time Customers Only
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer"
                >
                  Save Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
