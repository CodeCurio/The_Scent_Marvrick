'use client'

import React, { useState, useMemo } from 'react'
import { ShieldBan, ShieldCheck, Plus, Search, Phone, Mail, UserX, CheckCircle2 } from 'lucide-react'
import {
  BlockedIdentifier,
  blockIdentifier,
  unblockIdentifier,
} from '@/lib/services/storeService'

interface BlockedListTabProps {
  blockedList: BlockedIdentifier[]
  onBlockedUpdated: (updated: BlockedIdentifier[]) => void
}

const REASON_PRESETS = [
  'Fake COD / RTO Abuser',
  'Multiple Unaccepted Deliveries',
  'Fraudulent Chargeback / Dispute',
  'Prank / Invalid Shipping Details',
  'Abusive Conduct Towards Staff',
]

export default function BlockedListTab({
  blockedList,
  onBlockedUpdated,
}: BlockedListTabProps) {
  const [identifier, setIdentifier] = useState('')
  const [identifierType, setIdentifierType] = useState<'phone' | 'email' | 'account'>('phone')
  const [customerName, setCustomerName] = useState('')
  const [reason, setReason] = useState('Fake COD / RTO Abuser')
  const [search, setSearch] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const handleAddBlock = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!identifier.trim()) return
    setIsSaving(true)
    const updated = await blockIdentifier({
      identifier: identifier.trim(),
      identifierType,
      customerName: customerName.trim() || undefined,
      reason: reason.trim() || 'Fake COD / RTO Abuser',
    })
    onBlockedUpdated(updated)
    setNotice(`Blocked ${identifierType} "${identifier.trim()}" from checkout.`)
    setIdentifier('')
    setCustomerName('')
    setIsSaving(false)
    setTimeout(() => setNotice(null), 3500)
  }

  const handleUnblock = async (item: BlockedIdentifier) => {
    if (!confirm(`Unblock ${item.identifier} and allow checkout again?`)) return
    const updated = await unblockIdentifier(item.id)
    onBlockedUpdated(updated)
    setNotice(`Unblocked "${item.identifier}".`)
    setTimeout(() => setNotice(null), 3500)
  }

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    if (!q) return blockedList
    return blockedList.filter(
      (b) =>
        b.identifier.toLowerCase().includes(q) ||
        (b.customerName || '').toLowerCase().includes(q) ||
        b.reason.toLowerCase().includes(q)
    )
  }, [blockedList, search])

  return (
    <div className="space-y-6 text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldBan className="w-5 h-5 text-rose-600" />
            <span>Blocked Users, Phones &amp; Emails ({blockedList.length})</span>
          </h2>
          <p className="text-xs text-slate-500">
            Checkout automatically rejects orders matching any blocked phone number, email address, or suspended customer account.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search phone, email, reason..."
            className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-3 py-2 text-xs text-slate-900 outline-none focus:border-rose-500"
          />
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Block New Identifier Form */}
      <form
        onSubmit={handleAddBlock}
        className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4"
      >
        <h3 className="text-sm font-bold text-slate-900">
          Add Phone Number, Email or Account to Blocklist
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Block Type *</label>
            <select
              value={identifierType}
              onChange={(e) => setIdentifierType(e.target.value as BlockedIdentifier['identifierType'])}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-bold outline-none"
            >
              <option value="phone">Phone Number</option>
              <option value="email">Email Address</option>
              <option value="account">Customer Account</option>
            </select>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              {identifierType === 'phone' ? 'Phone Number *' : 'Email / Identifier *'}
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={
                identifierType === 'phone' ? '+91 98290 11223' : 'abuser@example.com'
              }
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Customer Name (Optional)</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Fake Order Buyer"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Reason *</label>
            <input
              type="text"
              required
              list="tsm-block-reasons"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Fake COD / RTO Abuser"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
            />
            <datalist id="tsm-block-reasons">
              {REASON_PRESETS.map((r) => (
                <option key={r} value={r} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>{isSaving ? 'Blocking...' : 'Block at Checkout'}</span>
          </button>
        </div>
      </form>

      {/* Blocked Identifiers Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-700 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Identifier (Phone / Email)</th>
                <th className="py-3 px-4">Type &amp; Customer</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4">Blocked Date</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No blocked phones, emails, or accounts. Add one above or block directly from Customer CRM.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-rose-50/30">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        {item.identifierType === 'phone' ? (
                          <Phone className="w-3.5 h-3.5 text-rose-600" />
                        ) : item.identifierType === 'email' ? (
                          <Mail className="w-3.5 h-3.5 text-rose-600" />
                        ) : (
                          <UserX className="w-3.5 h-3.5 text-rose-600" />
                        )}
                        <span>{item.identifier}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-black uppercase text-[9px] mr-2">
                        {item.identifierType}
                      </span>
                      <span className="text-slate-700 font-semibold">
                        {item.customerName || '—'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">{item.reason}</td>
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {item.blockedDate}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleUnblock(item)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Unblock</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
