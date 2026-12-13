'use client'

import React, { useState, useMemo } from 'react'
import Image from 'next/image'
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  PackageX,
  PackageCheck,
  Minus,
  Plus,
  Save,
  History,
  X,
} from 'lucide-react'
import { Product, formatINR } from '@/data/fragrances'
import {
  ProductVariant,
  InventoryLedgerEntry,
  adjustProductVariantStock,
  getNormalizedProductVariants,
} from '@/lib/services/storeService'

interface QuickStockTabProps {
  products: Product[]
  onStockAdjusted?: (updatedProducts: Product[], updatedLedger: InventoryLedgerEntry[]) => void
  onOpenLedger?: () => void
}

type StockFilter = 'all' | 'low' | 'out'

interface VariantStockRow {
  rowKey: string
  product: Product
  variant: ProductVariant
}

export default function QuickStockTab({
  products,
  onStockAdjusted,
  onOpenLedger,
}: QuickStockTabProps) {
  const [search, setSearch] = useState('')
  const [stockFilter, setStockFilter] = useState<StockFilter>('all')
  // Draft stock_on_hand edits keyed by `${product.id}::${variant.sku}`
  const [draftStockMap, setDraftStockMap] = useState<Record<string, number>>({})
  const [savingKeys, setSavingKeys] = useState<Record<string, boolean>>({})
  const [savedNoticeKey, setSavedNoticeKey] = useState<string | null>(null)
  const [bannerMsg, setBannerMsg] = useState<string | null>(null)

  const allVariantRows = useMemo<VariantStockRow[]>(() => {
    const rows: VariantStockRow[] = []
    products.forEach((product) => {
      const variants = getNormalizedProductVariants(product)
      variants.forEach((variant) => {
        rows.push({
          rowKey: `${product.id}::${variant.sku}`,
          product,
          variant,
        })
      })
    })
    return rows
  }, [products])

  const counts = useMemo(() => {
    let low = 0
    let out = 0
    let totalReserved = 0
    let totalUnits = 0

    allVariantRows.forEach(({ variant }) => {
      const avail = Number(variant.stock_available ?? 0)
      const onHand = Number(variant.stock_on_hand ?? 0)
      totalReserved += Number(variant.stock_reserved ?? 0)
      totalUnits += onHand
      if (avail <= 0) {
        out += 1
      } else if (avail < 5) {
        low += 1
      }
    })

    return {
      all: allVariantRows.length,
      low,
      out,
      totalReserved,
      totalUnits,
    }
  }, [allVariantRows])

  const filteredRows = useMemo(() => {
    const q = search.toLowerCase().trim()
    return allVariantRows.filter(({ product, variant }) => {
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.house.toLowerCase().includes(q) ||
        variant.sku.toLowerCase().includes(q) ||
        `${variant.volume_ml}ml`.includes(q)

      if (!matchesSearch) return false

      const avail = Number(variant.stock_available ?? 0)
      if (stockFilter === 'low') return avail > 0 && avail < 5
      if (stockFilter === 'out') return avail <= 0
      return true
    })
  }, [allVariantRows, search, stockFilter])

  const modifiedRows = useMemo(() => {
    return allVariantRows.filter(
      ({ rowKey, variant }) =>
        draftStockMap[rowKey] !== undefined && draftStockMap[rowKey] !== variant.stock_on_hand
    )
  }, [allVariantRows, draftStockMap])

  const setRowDraftValue = (rowKey: string, nextValue: number) => {
    const clamped = Math.max(0, Math.floor(Number.isNaN(nextValue) ? 0 : nextValue))
    setDraftStockMap((prev) => ({ ...prev, [rowKey]: clamped }))
  }

  const handleSaveRow = async (row: VariantStockRow) => {
    const targetOnHand =
      draftStockMap[row.rowKey] !== undefined ? draftStockMap[row.rowKey] : row.variant.stock_on_hand
    const delta = targetOnHand - row.variant.stock_on_hand
    if (delta === 0) return

    setSavingKeys((prev) => ({ ...prev, [row.rowKey]: true }))
    try {
      const res = await adjustProductVariantStock({
        productId: row.product.id,
        variantSku: row.variant.sku,
        deltaQty: delta,
        reason: delta > 0 ? 'SUPPLIER_RECEIPT' : 'MANUAL_ADJUSTMENT',
        actor: 'Quick Stock Manager',
      })
      onStockAdjusted?.(res.products, res.ledger)
      setDraftStockMap((prev) => {
        const next = { ...prev }
        delete next[row.rowKey]
        return next
      })
      setSavedNoticeKey(row.rowKey)
      setBannerMsg(
        `Updated ${row.product.name} (${row.variant.volume_ml}ml · ${row.variant.sku}) to ${res.newBalance} units.`
      )
      setTimeout(() => {
        setSavedNoticeKey((curr) => (curr === row.rowKey ? null : curr))
      }, 2500)
      setTimeout(() => setBannerMsg(null), 4000)
    } finally {
      setSavingKeys((prev) => ({ ...prev, [row.rowKey]: false }))
    }
  }

  const handleSaveAllModified = async () => {
    for (const row of modifiedRows) {
      await handleSaveRow(row)
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Inventory / Quick Stock Manager ({allVariantRows.length} Variants)
          </h2>
          <p className="text-xs text-slate-500">
            Update variant stock levels directly inline without opening modals. Every change is written to the immutable stock ledger.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {modifiedRows.length > 0 && (
            <button
              type="button"
              onClick={handleSaveAllModified}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save All Changes ({modifiedRows.length})</span>
            </button>
          )}
          {onOpenLedger && (
            <button
              type="button"
              onClick={onOpenLedger}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <History className="w-3.5 h-3.5" />
              <span>Audit Ledger</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Total Active SKUs
          </span>
          <span className="text-2xl font-black text-slate-900 mt-0.5 block">{counts.all}</span>
          <span className="text-[11px] text-slate-500">{counts.totalUnits} total bottles on hand</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-amber-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block">
            Low Stock (&lt; 5)
          </span>
          <span className="text-2xl font-black text-amber-700 mt-0.5 block">{counts.low}</span>
          <span className="text-[11px] text-amber-800/80">Variants needing restock soon</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-rose-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 block">
            Out of Stock
          </span>
          <span className="text-2xl font-black text-rose-700 mt-0.5 block">{counts.out}</span>
          <span className="text-[11px] text-rose-800/80">Unavailable on storefront</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Reserved Units
          </span>
          <span className="text-2xl font-black text-[#0E3231] mt-0.5 block">{counts.totalReserved}</span>
          <span className="text-[11px] text-slate-500">Locked in active orders/carts</span>
        </div>
      </div>

      {bannerMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{bannerMsg}</span>
        </div>
      )}

      {/* Search & Filter Pills */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setStockFilter('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors shrink-0 ${
              stockFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            All ({counts.all})
          </button>
          <button
            type="button"
            onClick={() => setStockFilter('low')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors shrink-0 flex items-center gap-1.5 ${
              stockFilter === 'low'
                ? 'bg-amber-600 text-white'
                : 'bg-white border border-amber-200 text-amber-800 hover:bg-amber-50'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Low Stock (&lt;5) ({counts.low})</span>
          </button>
          <button
            type="button"
            onClick={() => setStockFilter('out')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors shrink-0 flex items-center gap-1.5 ${
              stockFilter === 'out'
                ? 'bg-rose-700 text-white'
                : 'bg-white border border-rose-200 text-rose-800 hover:bg-rose-50'
            }`}
          >
            <PackageX className="w-3.5 h-3.5" />
            <span>Out of Stock ({counts.out})</span>
          </button>
        </div>

        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Instant search by Product Name, Brand, or SKU..."
            className="w-full bg-white border border-slate-300 focus:border-[#0E3231] rounded-xl pl-10 pr-8 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Inline Editable Variants Stock Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 uppercase font-semibold text-[10px]">
                <th className="py-3 px-4">Product &amp; Brand</th>
                <th className="py-3 px-4">Size Variant &amp; SKU</th>
                <th className="py-3 px-4">Current Stock</th>
                <th className="py-3 px-4">Reserved</th>
                <th className="py-3 px-4">Available</th>
                <th className="py-3 px-4 text-right">Quick Adjust &amp; Save</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No matching product variants found for this search/filter.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const { rowKey, product, variant } = row
                  const draftVal =
                    draftStockMap[rowKey] !== undefined
                      ? draftStockMap[rowKey]
                      : variant.stock_on_hand
                  const isDirty = draftVal !== variant.stock_on_hand
                  const isSaving = !!savingKeys[rowKey]
                  const justSaved = savedNoticeKey === rowKey
                  const avail = Number(variant.stock_available ?? 0)
                  const reserved = Number(variant.stock_reserved ?? 0)
                  const previewAvail = Math.max(0, draftVal - reserved)

                  return (
                    <tr
                      key={rowKey}
                      className={
                        isDirty
                          ? 'bg-amber-50/50 transition-colors'
                          : avail <= 0
                            ? 'bg-rose-50/20 hover:bg-slate-50/80'
                            : 'hover:bg-slate-50/80'
                      }
                    >
                      {/* Product & Brand */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-[#EFEBD9] border border-slate-200 overflow-hidden relative shrink-0">
                            <Image
                              src={product.image || '/images/products/nocturno.webp'}
                              alt={product.name}
                              fill
                              className="object-contain p-0.5"
                            />
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold text-slate-900 block truncate max-w-[220px]">
                              {product.name}
                            </span>
                            <span className="text-[11px] text-slate-500 font-medium">
                              {product.house} · {formatINR(variant.price || product.price)}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Size & SKU */}
                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 font-bold text-[11px] mr-1.5">
                          {variant.volume_ml}ml
                        </span>
                        <span className="font-mono text-[11px] text-slate-600 font-semibold block mt-1">
                          {variant.sku}
                        </span>
                      </td>

                      {/* Current On Hand */}
                      <td className="py-3 px-4">
                        <span className="font-black text-slate-900 text-sm">{variant.stock_on_hand}</span>
                        {isDirty && (
                          <span className="text-[10px] font-bold text-amber-700 block">
                            → {draftVal} pending ({draftVal - variant.stock_on_hand > 0 ? '+' : ''}
                            {draftVal - variant.stock_on_hand})
                          </span>
                        )}
                      </td>

                      {/* Reserved */}
                      <td className="py-3 px-4">
                        <span
                          className={`font-bold ${
                            reserved > 0 ? 'text-amber-700' : 'text-slate-400'
                          }`}
                        >
                          {reserved}
                        </span>
                      </td>

                      {/* Available Badge */}
                      <td className="py-3 px-4">
                        {avail <= 0 ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 font-bold text-[10px] uppercase">
                            <PackageX className="w-3 h-3" />
                            <span>0 (Out of Stock)</span>
                          </span>
                        ) : avail < 5 ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[10px] uppercase">
                            <AlertTriangle className="w-3 h-3" />
                            <span>{avail} Left (Low)</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-[10px] uppercase">
                            <PackageCheck className="w-3 h-3" />
                            <span>{avail} Ready</span>
                          </span>
                        )}
                        {isDirty && (
                          <span className="block text-[10px] text-slate-500 mt-0.5">
                            After save: {previewAvail} avail
                          </span>
                        )}
                      </td>

                      {/* Inline +/- + Direct Input + Save Button */}
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden">
                            <button
                              type="button"
                              onClick={() => setRowDraftValue(rowKey, draftVal - 1)}
                              disabled={draftVal <= 0 || isSaving}
                              className="p-1.5 hover:bg-slate-100 text-slate-700 disabled:opacity-40 cursor-pointer"
                              title="Decrease stock by 1"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <input
                              type="number"
                              min={0}
                              value={draftVal}
                              onChange={(e) => setRowDraftValue(rowKey, Number(e.target.value))}
                              className="w-14 text-center py-1 text-xs font-black text-slate-900 outline-none border-x border-slate-200 bg-transparent"
                            />
                            <button
                              type="button"
                              onClick={() => setRowDraftValue(rowKey, draftVal + 1)}
                              disabled={isSaving}
                              className="p-1.5 hover:bg-slate-100 text-slate-700 disabled:opacity-40 cursor-pointer"
                              title="Increase stock by 1"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleSaveRow(row)}
                            disabled={!isDirty || isSaving}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                              justSaved
                                ? 'bg-emerald-600 text-white'
                                : isDirty
                                  ? 'bg-[#0E3231] hover:bg-[#174E4C] text-[#F0E2C8] shadow-xs'
                                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            {justSaved ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Saved</span>
                              </>
                            ) : (
                              <>
                                <Save className="w-3.5 h-3.5" />
                                <span>{isSaving ? 'Saving...' : 'Save'}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
