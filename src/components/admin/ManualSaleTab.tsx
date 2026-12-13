'use client'

import React, { useState, useMemo, useEffect } from 'react'
import {
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Banknote,
  Smartphone,
  Building2,
  Receipt,
  User,
  Phone,
  MapPin,
  FileText,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react'
import { Product, formatINR } from '@/data/fragrances'
import {
  Order,
  InventoryLedgerEntry,
  ProductVariant,
  createManualPosSale,
  getNormalizedProductVariants,
} from '@/lib/services/storeService'

interface ManualSaleTabProps {
  products: Product[]
  orders: Order[]
  onSaleCompleted?: (payload: {
    orders: Order[]
    products: Product[]
    ledger: InventoryLedgerEntry[]
  }) => void
  onOpenOrders?: () => void
  onOpenReports?: () => void
}

interface PosDraftLine {
  lineId: string
  productId: string
  variantSku: string
  quantity: number
  unitSalePrice: number
}

type PaymentMode = 'Cash' | 'UPI' | 'Bank Transfer'

const CHANNEL_PRESETS = [
  'WhatsApp DM',
  'Instagram DM',
  'Friend / Family',
  'Offline / Walk-In',
  'Corporate / Bulk',
]

export default function ManualSaleTab({
  products,
  orders,
  onSaleCompleted,
  onOpenOrders,
  onOpenReports,
}: ManualSaleTabProps) {
  const getDefaultProductAndVariant = () => {
    const first = products[0]
    if (!first) return { prodId: '', sku: '', price: 0 }
    const vars = getNormalizedProductVariants(first)
    const firstVar = vars[0]
    return {
      prodId: first.id,
      sku: firstVar?.sku || '',
      price: firstVar?.price || first.price || 0,
    }
  }

  const [lines, setLines] = useState<PosDraftLine[]>(() => {
    const def = getDefaultProductAndVariant()
    return [
      {
        lineId: 'pos-line-1',
        productId: def.prodId,
        variantSku: def.sku,
        quantity: 1,
        unitSalePrice: def.price,
      },
    ]
  })

  // Keep line defaults populated once products load asynchronously
  useEffect(() => {
    if (products.length === 0) return
    setLines((prev) =>
      prev.map((line) => {
        if (line.productId && products.some((p) => p.id === line.productId)) return line
        const def = getDefaultProductAndVariant()
        return {
          ...line,
          productId: def.prodId,
          variantSku: def.sku,
          unitSalePrice: def.price,
        }
      })
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products])

  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI')
  const [channelLabel, setChannelLabel] = useState('WhatsApp DM')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerCity, setCustomerCity] = useState('')
  const [notes, setNotes] = useState('')

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const handleSelectLineProduct = (lineId: string, productId: string) => {
    const prod = products.find((p) => p.id === productId)
    const vars = prod ? getNormalizedProductVariants(prod) : []
    const firstVar = vars[0]
    setLines((prev) =>
      prev.map((l) =>
        l.lineId === lineId
          ? {
              ...l,
              productId,
              variantSku: firstVar?.sku || '',
              unitSalePrice: firstVar?.price || prod?.price || 0,
            }
          : l
      )
    )
  }

  const handleSelectLineVariant = (lineId: string, variantSku: string, prod?: Product) => {
    const vars = prod ? getNormalizedProductVariants(prod) : []
    const matched = vars.find((v) => v.sku === variantSku)
    setLines((prev) =>
      prev.map((l) =>
        l.lineId === lineId
          ? {
              ...l,
              variantSku,
              unitSalePrice: matched ? matched.price : l.unitSalePrice,
            }
          : l
      )
    )
  }

  const handleAddLine = () => {
    const def = getDefaultProductAndVariant()
    setLines((prev) => [
      ...prev,
      {
        lineId: `pos-line-${Date.now()}`,
        productId: def.prodId,
        variantSku: def.sku,
        quantity: 1,
        unitSalePrice: def.price,
      },
    ])
  }

  const handleRemoveLine = (lineId: string) => {
    if (lines.length <= 1) return
    setLines((prev) => prev.filter((l) => l.lineId !== lineId))
  }

  const resolvedSummary = useMemo(() => {
    let catalogSubtotal = 0
    let customSaleTotal = 0

    const enriched = lines.map((line) => {
      const product = products.find((p) => p.id === line.productId)
      const variants: ProductVariant[] = product ? getNormalizedProductVariants(product) : []
      const variant =
        variants.find((v) => v.sku === line.variantSku) || variants[0]
      const listPrice = variant?.price || product?.price || 0
      const qty = Math.max(1, Number(line.quantity || 1))
      const unitSale = Math.max(0, Number(line.unitSalePrice || 0))
      catalogSubtotal += listPrice * qty
      customSaleTotal += unitSale * qty

      return {
        line,
        product,
        variants,
        variant,
        listPrice,
        qty,
        lineTotal: unitSale * qty,
      }
    })

    return {
      enriched,
      catalogSubtotal,
      customSaleTotal,
      customDiscount: Math.max(0, catalogSubtotal - customSaleTotal),
    }
  }, [lines, products])

  const handleSubmitManualSale = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setSuccessMsg(null)

    if (!customerName.trim()) {
      setErrorMsg('Please enter the customer name (e.g., Friend / WhatsApp buyer name).')
      return
    }
    if (!customerPhone.trim()) {
      setErrorMsg('Please enter the buyer phone number.')
      return
    }

    setIsSubmitting(true)
    try {
      const res = await createManualPosSale({
        items: lines.map((l) => ({
          productId: l.productId,
          variantSku: l.variantSku,
          quantity: Math.max(1, Math.floor(Number(l.quantity || 1))),
          unitSalePrice: Math.max(0, Number(l.unitSalePrice || 0)),
        })),
        paymentMode,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerCity: customerCity.trim() || undefined,
        notes: notes.trim() || undefined,
        channelLabel,
        actor: `Manual POS (${channelLabel})`,
      })

      if (!res.ok || !res.order) {
        setErrorMsg(res.error || 'Could not record manual sale.')
        return
      }

      if (res.orders && res.products && res.ledger) {
        onSaleCompleted?.({
          orders: res.orders,
          products: res.products,
          ledger: res.ledger,
        })
      }

      setSuccessMsg(
        `Sale ${res.order.id} recorded (${formatINR(res.order.totalAmount)} · ${paymentMode}). Stock deducted, Order logged as Manual / Offline, and Sales Analytics updated.`
      )

      // Reset customer fields & keep a clean single line for next quick entry
      const def = getDefaultProductAndVariant()
      setLines([
        {
          lineId: `pos-line-${Date.now()}`,
          productId: def.prodId,
          variantSku: def.sku,
          quantity: 1,
          unitSalePrice: def.price,
        },
      ])
      setCustomerName('')
      setCustomerPhone('')
      setCustomerCity('')
      setNotes('')
    } finally {
      setIsSubmitting(false)
    }
  }

  const manualOrders = useMemo(() => {
    return orders.filter(
      (o) =>
        o.fulfillment?.courier === 'Manual / Offline' ||
        o.paymentMethod?.toLowerCase().includes('manual / offline') ||
        o.id.startsWith('POS-')
    )
  }, [orders])

  const manualRevenue = useMemo(() => {
    return manualOrders
      .filter((o) => o.status !== 'Cancelled' && o.status !== 'Returned' && o.status !== 'RTO')
      .reduce((acc, o) => acc + Number(o.totalAmount || 0), 0)
  }, [manualOrders])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Manual Sales / Offline POS Entry
          </h2>
          <p className="text-xs text-slate-500">
            Record sales to friends, WhatsApp/Instagram DMs, or walk-in buyers. Automatically deducts variant stock, logs under Orders, and updates Sales Analytics.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {onOpenOrders && (
            <button
              type="button"
              onClick={onOpenOrders}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>View in Orders ({manualOrders.length})</span>
            </button>
          )}
          {onOpenReports && (
            <button
              type="button"
              onClick={onOpenReports}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Sales Analytics</span>
            </button>
          )}
        </div>
      </div>

      {/* Feedback Alerts */}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main POS Entry Form + Live Bill Summary */}
      <form onSubmit={handleSubmitManualSale} className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left 2 Columns: Line Items + Buyer Info */}
        <div className="lg:col-span-2 space-y-5">
          {/* Products & Variants Selection */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  1. Select Product, Variant, Quantity &amp; Custom Sale Price
                </h3>
                <p className="text-[11px] text-slate-500">
                  Edit the Sale Price field freely for friend/DM discounts or bundle pricing.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddLine}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Bottle</span>
              </button>
            </div>

            <div className="space-y-3">
              {resolvedSummary.enriched.map(({ line, product, variants, variant, listPrice, lineTotal }, idx) => {
                const avail = variant?.stock_available ?? 0
                const lowOrOut = avail < line.quantity

                return (
                  <div
                    key={line.lineId}
                    className={`p-4 rounded-xl border text-xs space-y-3 ${
                      lowOrOut
                        ? 'border-rose-300 bg-rose-50/40'
                        : 'border-slate-200 bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                        Line Item #{idx + 1}
                      </span>
                      <div className="flex items-center gap-3">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            avail <= 0
                              ? 'bg-rose-100 text-rose-800'
                              : avail < 5
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {avail} in stock
                        </span>
                        {lines.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveLine(line.lineId)}
                            className="text-rose-600 hover:text-rose-800 cursor-pointer"
                            title="Remove line item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      {/* Fragrance */}
                      <div className="sm:col-span-5">
                        <label className="font-bold text-slate-700 block mb-1">Fragrance *</label>
                        <select
                          value={line.productId}
                          onChange={(e) => handleSelectLineProduct(line.lineId, e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-semibold outline-none focus:border-[#0E3231]"
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} — {p.house}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Size Variant */}
                      <div className="sm:col-span-3">
                        <label className="font-bold text-slate-700 block mb-1">Variant *</label>
                        <select
                          value={line.variantSku}
                          onChange={(e) => handleSelectLineVariant(line.lineId, e.target.value, product)}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono font-semibold outline-none focus:border-[#0E3231]"
                        >
                          {variants.map((v) => (
                            <option key={v.id} value={v.sku}>
                              {v.volume_ml}ml · {v.sku} ({v.stock_available} left)
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Quantity */}
                      <div className="sm:col-span-2">
                        <label className="font-bold text-slate-700 block mb-1">Qty *</label>
                        <input
                          type="number"
                          min={1}
                          max={Math.max(1, avail || 99)}
                          value={line.quantity}
                          onChange={(e) =>
                            setLines((prev) =>
                              prev.map((x) =>
                                x.lineId === line.lineId
                                  ? { ...x, quantity: Math.max(1, Number(e.target.value)) }
                                  : x
                              )
                            )
                          }
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-black text-slate-900 outline-none focus:border-[#0E3231]"
                        />
                      </div>

                      {/* Editable Sale Price (per bottle) */}
                      <div className="sm:col-span-2">
                        <label className="font-bold text-slate-700 block mb-1">
                          Sale Price (₹)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={line.unitSalePrice}
                          onChange={(e) =>
                            setLines((prev) =>
                              prev.map((x) =>
                                x.lineId === line.lineId
                                  ? { ...x, unitSalePrice: Math.max(0, Number(e.target.value)) }
                                  : x
                              )
                            )
                          }
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-black text-slate-900 outline-none focus:border-[#0E3231]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1 border-t border-slate-200/70">
                      <span className="text-slate-500">
                        Catalog List Price: <strong>{formatINR(listPrice)}</strong>
                        {line.unitSalePrice < listPrice && (
                          <span className="ml-2 text-emerald-700 font-bold">
                            Custom Discount: -{formatINR(listPrice - line.unitSalePrice)}/bottle
                          </span>
                        )}
                      </span>
                      <span className="font-black text-slate-900">
                        Line Total: {formatINR(lineTotal)}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Buyer Details & Notes */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4 text-xs">
            <h3 className="text-sm font-bold text-slate-900">
              2. Buyer Details, Channel &amp; Notes
            </h3>

            {/* Channel Source Chips */}
            <div>
              <label className="font-bold text-slate-700 block mb-1.5">Sale Source</label>
              <div className="flex flex-wrap gap-1.5">
                {CHANNEL_PRESETS.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setChannelLabel(ch)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border transition-colors ${
                      channelLabel === ch
                        ? 'bg-[#0E3231] text-[#F0E2C8] border-[#0E3231]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Customer Name *</span>
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Rohan Verma / Instagram Buyer"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>Phone / WhatsApp *</span>
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98200 12345"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>City (Optional)</span>
                </label>
                <input
                  type="text"
                  value={customerCity}
                  onChange={(e) => setCustomerCity(e.target.value)}
                  placeholder="Mumbai / Handover"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 mb-1 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                <span>Notes (Deal context, courier/handover details, UTR ref)</span>
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Friend discount applied · Paid via GPay · Handed over personally in Bandra"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Payment Mode + Checkout Receipt Box */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4 text-xs sticky top-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#0E3231]" />
                <h3 className="text-sm font-bold text-slate-900">3. Payment &amp; Commit</h3>
              </div>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                Manual / Offline
              </span>
            </div>

            {/* Payment Mode Selection */}
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Payment Mode *</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMode('Cash')}
                  className={`p-2.5 rounded-xl border text-center font-bold cursor-pointer flex flex-col items-center gap-1 transition-all ${
                    paymentMode === 'Cash'
                      ? 'bg-[#0E3231] text-[#F0E2C8] border-[#0E3231] shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Banknote className="w-4 h-4" />
                  <span className="text-[11px]">Cash</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMode('UPI')}
                  className={`p-2.5 rounded-xl border text-center font-bold cursor-pointer flex flex-col items-center gap-1 transition-all ${
                    paymentMode === 'UPI'
                      ? 'bg-[#0E3231] text-[#F0E2C8] border-[#0E3231] shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                  <span className="text-[11px]">UPI</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMode('Bank Transfer')}
                  className={`p-2.5 rounded-xl border text-center font-bold cursor-pointer flex flex-col items-center gap-1 transition-all ${
                    paymentMode === 'Bank Transfer'
                      ? 'bg-[#0E3231] text-[#F0E2C8] border-[#0E3231] shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  <span className="text-[11px]">Bank Transfer</span>
                </button>
              </div>
            </div>

            {/* Totals Breakdown */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex justify-between text-slate-600">
                <span>Catalog List Total</span>
                <span>{formatINR(resolvedSummary.catalogSubtotal)}</span>
              </div>
              {resolvedSummary.customDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Custom POS Discount</span>
                  <span>-{formatINR(resolvedSummary.customDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-900 font-black text-base pt-2 border-t border-slate-200">
                <span>Final Sale Amount</span>
                <span className="text-[#0E3231]">{formatINR(resolvedSummary.customSaleTotal)}</span>
              </div>
            </div>

            {/* Automated Effects Checklist */}
            <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-[11px] text-emerald-900 space-y-1">
              <p className="font-bold">Automatically on Save:</p>
              <p>• Deducts stock from selected variant SKU(s)</p>
              <p>• Logs under Orders tagged <strong>Manual / Offline</strong></p>
              <p>• Includes revenue in Sales Analytics &amp; Reports</p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-[#0E3231] hover:bg-[#174E4C] text-[#F0E2C8] font-bold text-xs shadow-sm cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? 'Recording Sale & Deducting Stock...' : 'Save Manual Sale & Deduct Stock'}
            </button>
          </div>
        </div>
      </form>

      {/* Recent Manual / Offline Sales Log */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Recent Manual / Offline POS Orders ({manualOrders.length})
            </h3>
            <p className="text-[11px] text-slate-500">
              All manual entries are synchronized with Orders, Inventory Ledger, and Sales Analytics.
            </p>
          </div>
          <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-black text-xs self-start sm:self-auto">
            Offline Revenue: {formatINR(manualRevenue)}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-700 uppercase font-semibold text-[10px]">
                <th className="py-3 px-4">Order ID &amp; Date</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Items &amp; SKU</th>
                <th className="py-3 px-4">Payment Mode</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {manualOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No manual / offline POS sales recorded yet. Use the form above to log your first WhatsApp/Instagram or offline sale.
                  </td>
                </tr>
              ) : (
                manualOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-900 block">{ord.id}</span>
                      <span className="text-[11px] text-slate-500">{ord.date}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-900 block">{ord.customerName}</span>
                      <span className="text-[11px] text-slate-500">{ord.phone}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {ord.items.map((it, i) => (
                        <span key={i} className="block truncate max-w-[220px]">
                          {it.quantity}x {it.productName} ({formatINR(it.price)})
                        </span>
                      ))}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 font-bold text-[10px] uppercase">
                        {ord.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-black text-[#0E3231]">
                      {formatINR(ord.totalAmount)}
                    </td>
                    <td className="py-3 px-4 text-slate-500 max-w-[220px] truncate">
                      {ord.customerNote || '—'}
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
