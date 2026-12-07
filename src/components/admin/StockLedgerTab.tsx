'use client'

import React, { useState, useMemo } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  Plus,
  Search,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react'
import { Product } from '@/data/fragrances'
import {
  InventoryLedgerEntry,
  adjustProductVariantStock,
} from '@/lib/services/storeService'

interface StockLedgerTabProps {
  ledger: InventoryLedgerEntry[]
  products?: Product[]
  onStockAdjusted?: (updatedProducts: Product[], updatedLedger: InventoryLedgerEntry[]) => void
}

const REASON_OPTIONS: {
  id: InventoryLedgerEntry['reason']
  label: string
  signHint: 'positive' | 'negative' | 'any'
}[] = [
  { id: 'SUPPLIER_RECEIPT', label: 'Restock / Supplier Receipt (+)', signHint: 'positive' },
  { id: 'MANUAL_SALE', label: 'Manual / Offline Sale (-)', signHint: 'negative' },
  { id: 'DAMAGE_WRITEOFF', label: 'Damaged / Breakage Write-Off (-)', signHint: 'negative' },
  { id: 'RETURN_RESTOCK', label: 'Customer Return Restock (+)', signHint: 'positive' },
  { id: 'CANCEL_RESTOCK', label: 'Cancelled Order Restock (+)', signHint: 'positive' },
  { id: 'MANUAL_ADJUSTMENT', label: 'Manual Audit Correction (+/-)', signHint: 'any' },
]

export default function StockLedgerTab({
  ledger,
  products = [],
  onStockAdjusted,
}: StockLedgerTabProps) {
  const [search, setSearch] = useState('')
  const [reasonFilter, setReasonFilter] = useState<string>('ALL')
  const [showForm, setShowForm] = useState(false)

  // Manual Stock Adjustment Form State
  const firstProd = products[0]
  const [selectedProdId, setSelectedProdId] = useState<string>(firstProd?.id || '')
  const selectedProd = products.find((p) => p.id === selectedProdId) || firstProd
  const [selectedSku, setSelectedSku] = useState<string>(
    selectedProd?.variants?.[0]?.sku ||
      (selectedProd ? `TSM-${selectedProd.id.slice(0, 4).toUpperCase()}-100` : '')
  )
  const [reason, setReason] = useState<InventoryLedgerEntry['reason']>('SUPPLIER_RECEIPT')
  const [qtyInput, setQtyInput] = useState<number>(5)
  const [orderRef, setOrderRef] = useState('')
  const [actorName, setActorName] = useState('Inventory Manager')
  const [isSaving, setIsSaving] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const handleSelectProduct = (prodId: string) => {
    setSelectedProdId(prodId)
    const p = products.find((x) => x.id === prodId)
    if (p?.variants && p.variants.length > 0) {
      setSelectedSku(p.variants[0].sku)
    } else if (p) {
      setSelectedSku(`TSM-${p.id.slice(0, 6).toUpperCase()}-100ML`)
    }
  }

  const handleApplyAdjustment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedProd || !selectedSku || qtyInput === 0) return

    const meta = REASON_OPTIONS.find((r) => r.id === reason)
    let delta = Number(qtyInput)
    if (meta?.signHint === 'positive') delta = Math.abs(delta)
    else if (meta?.signHint === 'negative') delta = -Math.abs(delta)

    setIsSaving(true)
    const res = await adjustProductVariantStock({
      productId: selectedProd.id,
      variantSku: selectedSku,
      deltaQty: delta,
      reason,
      actor: actorName.trim() || 'Admin Staff',
      orderId: orderRef.trim() || undefined,
    })
    onStockAdjusted?.(res.products, res.ledger)
    setNotice(
      `Recorded ${delta > 0 ? `+${delta}` : delta} units on ${selectedSku} (New balance: ${res.newBalance})`
    )
    setOrderRef('')
    setIsSaving(false)
    setShowForm(false)
    setTimeout(() => setNotice(null), 4000)
  }

  const filteredLedger = useMemo(() => {
    return ledger.filter((entry) => {
      const q = search.toLowerCase().trim()
      const matchesSearch =
        !q ||
        entry.productName.toLowerCase().includes(q) ||
        entry.variantSku.toLowerCase().includes(q) ||
        entry.actor.toLowerCase().includes(q) ||
        (entry.orderId || '').toLowerCase().includes(q)
      const matchesReason = reasonFilter === 'ALL' || entry.reason === reasonFilter
      return matchesSearch && matchesReason
    })
  }, [ledger, search, reasonFilter])

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Immutable Stock Ledger &amp; Reservation Audit ({ledger.length})
          </h2>
          <p className="text-xs text-slate-500">
            Every restock, checkout lock, manual sale, return, and damage write-off is permanently logged in sequence.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="px-4 py-2 rounded-xl bg-[#0E3231] hover:bg-[#174E4C] text-[#F0E2C8] font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? 'Close Adjustment Form' : 'Record Stock Movement'}</span>
        </button>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Atomic Reservation Callout */}
      <div className="p-3.5 rounded-2xl bg-slate-100/80 border border-slate-200 text-xs text-slate-700 flex items-center gap-2.5">
        <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
        <span>
          <strong>Atomic Checkout Locking Enabled:</strong> Storefront orders verify &amp; lock{' '}
          <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">stock_available</code>{' '}
          row-by-row so two simultaneous buyers cannot purchase the last bottle.
        </span>
      </div>

      {/* Stock Adjustment Form Drawer */}
      {showForm && (
        <form
          onSubmit={handleApplyAdjustment}
          className="p-5 rounded-2xl bg-white border border-amber-300 shadow-sm space-y-4 text-xs"
        >
          <h3 className="text-sm font-bold text-slate-900">
            Record Audited Inventory Movement
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Select Fragrance *</label>
              <select
                value={selectedProd?.id || ''}
                onChange={(e) => handleSelectProduct(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.house})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Variant SKU *</label>
              {selectedProd?.variants && selectedProd.variants.length > 0 ? (
                <select
                  value={selectedSku}
                  onChange={(e) => setSelectedSku(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-slate-900 outline-none"
                >
                  {selectedProd.variants.map((v) => (
                    <option key={v.id} value={v.sku}>
                      {v.sku} · {v.volume_ml}ml ({v.stock_on_hand} on hand)
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={selectedSku}
                  onChange={(e) => setSelectedSku(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono text-slate-900 outline-none"
                />
              )}
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Movement Reason *</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as InventoryLedgerEntry['reason'])}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
              >
                {REASON_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Units Quantity *</label>
              <input
                type="number"
                required
                value={qtyInput}
                onChange={(e) => setQtyInput(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-900 outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Staff / Actor Name</label>
              <input
                type="text"
                value={actorName}
                onChange={(e) => setActorName(e.target.value)}
                placeholder="Warehouse / Rajesh"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Order / Invoice Ref (Optional)</label>
              <input
                type="text"
                value={orderRef}
                onChange={(e) => setOrderRef(e.target.value)}
                placeholder="PO-2026-09 or TSM-..."
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono text-slate-900 outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold cursor-pointer"
            >
              {isSaving ? 'Posting Entry...' : 'Commit Stock Adjustment'}
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by SKU, fragrance, staff name, or order ref..."
            className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 outline-none focus:border-[#0E3231]"
          />
        </div>
        <select
          value={reasonFilter}
          onChange={(e) => setReasonFilter(e.target.value)}
          className="bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 outline-none"
        >
          <option value="ALL">All Movement Types ({ledger.length})</option>
          <option value="PURCHASE">Storefront Purchases</option>
          <option value="SUPPLIER_RECEIPT">Restock / Receipts</option>
          <option value="MANUAL_SALE">Manual Sales</option>
          <option value="DAMAGE_WRITEOFF">Damaged Write-Offs</option>
          <option value="RETURN_RESTOCK">Returned Restock</option>
          <option value="CANCEL_RESTOCK">Cancelled Restock</option>
          <option value="MANUAL_ADJUSTMENT">Manual Corrections</option>
        </select>
      </div>

      {/* Ledger Audit Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-700 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Variant SKU &amp; Fragrance</th>
                <th className="py-3 px-4">Change Qty</th>
                <th className="py-3 px-4">Balance</th>
                <th className="py-3 px-4">Reason / Event</th>
                <th className="py-3 px-4">Actor / Ref</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLedger.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No inventory movements recorded yet. Edit variant stock or place an order to see live ledger entries.
                  </td>
                </tr>
              ) : (
                filteredLedger.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 text-slate-500 text-[11px] whitespace-nowrap">
                      {item.timestamp}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-900 block">{item.productName}</span>
                      <span className="font-mono text-[10px] text-slate-400">{item.variantSku}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`font-mono font-bold text-xs flex items-center gap-1 ${
                          item.changeQty > 0 ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {item.changeQty > 0 ? (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowDownRight className="w-3.5 h-3.5" />
                        )}
                        {item.changeQty > 0 ? `+${item.changeQty}` : item.changeQty} Units
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-black text-slate-900 text-xs">
                      {item.resultingBalance} on hand
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                          item.reason === 'PURCHASE' || item.reason === 'MANUAL_SALE'
                            ? 'bg-blue-100 text-blue-800'
                            : item.reason === 'SUPPLIER_RECEIPT' || item.reason === 'RETURN_RESTOCK'
                              ? 'bg-emerald-100 text-emerald-800'
                              : item.reason === 'DAMAGE_WRITEOFF'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.reason}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      <span className="block font-medium">{item.actor}</span>
                      {item.orderId && (
                        <span className="font-mono text-[10px] text-slate-400">
                          Ref: {item.orderId}
                        </span>
                      )}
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
