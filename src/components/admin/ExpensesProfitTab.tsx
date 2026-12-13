'use client'

import React, { useState, useMemo } from 'react'
import {
  TrendingUp,
  Receipt,
  Plus,
  Trash2,
  Search,
  Download,
  CheckCircle2,
  Calculator,
  Building2,
  FileText,
  Calendar,
  BarChart3,
} from 'lucide-react'
import { Product, formatINR } from '@/data/fragrances'
import {
  Order,
  WholesaleExpense,
  saveStoredExpense,
  deleteStoredExpense,
  computeOrdersCogsAndProfit,
} from '@/lib/services/storeService'

interface ExpensesProfitTabProps {
  orders: Order[]
  products: Product[]
  expenses: WholesaleExpense[]
  onExpensesUpdated?: (updated: WholesaleExpense[]) => void
  onOpenReports?: () => void
}

type PnLView = 'cogs' | 'ledger'

export default function ExpensesProfitTab({
  orders,
  products,
  expenses,
  onExpensesUpdated,
  onOpenReports,
}: ExpensesProfitTabProps) {
  const [activeView, setActiveView] = useState<PnLView>('cogs')
  const [skuSearch, setSkuSearch] = useState('')
  const [expenseSearch, setExpenseSearch] = useState('')
  const [notice, setNotice] = useState<string | null>(null)

  // Expense Ledger Form State
  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], [])
  const [supplierName, setSupplierName] = useState('')
  const [invoiceBatch, setInvoiceBatch] = useState('')
  const [amountPaid, setAmountPaid] = useState<string>('')
  const [purchaseDate, setPurchaseDate] = useState(todayIso)
  const [paymentMode, setPaymentMode] = useState('Bank Transfer / NEFT')
  const [notes, setNotes] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  // Live Auto-Calculated COGS & Gross Profit
  const cogsSummary = useMemo(
    () => computeOrdersCogsAndProfit(orders, products),
    [orders, products]
  )

  const totalWholesaleSpend = useMemo(
    () => expenses.reduce((acc, e) => acc + Number(e.amountPaid || 0), 0),
    [expenses]
  )

  const netCashflow = cogsSummary.netRevenue - totalWholesaleSpend

  const filteredSkuRows = useMemo(() => {
    const q = skuSearch.toLowerCase().trim()
    if (!q) return cogsSummary.skuRows
    return cogsSummary.skuRows.filter(
      (r) =>
        r.productName.toLowerCase().includes(q) ||
        r.brand.toLowerCase().includes(q) ||
        r.sku.toLowerCase().includes(q)
    )
  }, [cogsSummary.skuRows, skuSearch])

  const filteredExpenses = useMemo(() => {
    const q = expenseSearch.toLowerCase().trim()
    if (!q) return expenses
    return expenses.filter(
      (e) =>
        e.supplierName.toLowerCase().includes(q) ||
        e.invoiceBatch.toLowerCase().includes(q) ||
        (e.notes || '').toLowerCase().includes(q)
    )
  }, [expenses, expenseSearch])

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault()
    const amt = Number(amountPaid)
    if (!supplierName.trim() || !invoiceBatch.trim() || !amt || amt <= 0) return

    setIsSaving(true)
    try {
      const entry: WholesaleExpense = {
        id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        supplierName: supplierName.trim(),
        invoiceBatch: invoiceBatch.trim(),
        amountPaid: amt,
        purchaseDate: purchaseDate || todayIso,
        paymentMode,
        notes: notes.trim() || undefined,
      }
      const updated = await saveStoredExpense(entry)
      onExpensesUpdated?.(updated)
      setNotice(`Logged wholesale purchase: ${entry.supplierName} (${entry.invoiceBatch}) — ${formatINR(amt)}`)
      setSupplierName('')
      setInvoiceBatch('')
      setAmountPaid('')
      setNotes('')
      setTimeout(() => setNotice(null), 4000)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteExpense = async (id: string) => {
    if (!window.confirm('Delete this wholesale purchase entry from the expense ledger?')) return
    const updated = await deleteStoredExpense(id)
    onExpensesUpdated?.(updated)
  }

  const handleExportCsv = () => {
    const headers = ['Type', 'Name / SKU', 'Batch / Units', 'Amount (INR)', 'Date / Margin', 'Notes']
    const rows: (string | number)[][] = [
      ...cogsSummary.skuRows.map((s) => [
        'Auto COGS SKU',
        `"${s.productName} (${s.sku})"`,
        `${s.unitsSold} units @ ${s.unitLandedCost}`,
        s.totalCogs,
        `GP ${s.grossProfit} (${s.marginPct}%)`,
        `"Revenue ${s.revenue}"`,
      ]),
      ...expenses.map((e) => [
        'Wholesale Expense',
        `"${e.supplierName}"`,
        `"${e.invoiceBatch}"`,
        e.amountPaid,
        e.purchaseDate,
        `"${e.paymentMode || ''} ${e.notes || ''}"`,
      ]),
    ]
    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const link = document.createElement('a')
    link.setAttribute('href', encodeURI(csvContent))
    link.setAttribute('download', `TSM_Expenses_PnL_${todayIso}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Wholesale Expenses &amp; P&amp;L Tracker
          </h2>
          <p className="text-xs text-slate-500">
            Track Auto-Calculated COGS &amp; Gross Margin from variant landed costs alongside wholesale stock purchase invoices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {onOpenReports && (
            <button
              type="button"
              onClick={onOpenReports}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Decision Reports</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export P&amp;L CSV</span>
          </button>
        </div>
      </div>

      {/* Top Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
            Net Realized Sales
          </span>
          <span className="text-2xl font-black text-slate-900 block">
            {formatINR(cogsSummary.netRevenue)}
          </span>
          <span className="text-[11px] text-slate-500">
            {cogsSummary.validOrdersCount} active orders · {cogsSummary.unitsSold} bottles sold
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-amber-200 shadow-xs space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 block">
            Auto-Calculated COGS
          </span>
          <span className="text-2xl font-black text-amber-800 block">
            {formatINR(cogsSummary.totalCogs)}
          </span>
          <span className="text-[11px] text-slate-500">
            Units sold × variant landed cost
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 shadow-xs space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 block">
            Gross Profit &amp; Margin
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-900">
              {formatINR(cogsSummary.grossProfit)}
            </span>
            <span className="text-xs font-black px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900">
              {cogsSummary.grossMarginPct}%
            </span>
          </div>
          <span className="text-[11px] text-emerald-800/80 block">
            Synced live to Decision Reports
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
            Wholesale Stock Spend ({expenses.length})
          </span>
          <span className="text-2xl font-black text-[#0E3231] block">
            {formatINR(totalWholesaleSpend)}
          </span>
          <span
            className={`text-[11px] font-semibold block ${
              netCashflow >= 0 ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            Cash Position: {netCashflow >= 0 ? '+' : ''}
            {formatINR(netCashflow)}
          </span>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Two-View Switcher */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveView('cogs')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
            activeView === 'cogs'
              ? 'bg-[#0E3231] text-[#F0E2C8] shadow-xs'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>1. Auto-Calculated COGS &amp; Gross Profit ({cogsSummary.skuRows.length} SKUs)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveView('ledger')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
            activeView === 'ledger'
              ? 'bg-[#0E3231] text-[#F0E2C8] shadow-xs'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>2. Wholesale Expense Ledger ({expenses.length} Purchases)</span>
        </button>
      </div>

      {/* ════ VIEW 1: AUTO-CALCULATED COGS ════ */}
      {activeView === 'cogs' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-700" />
                <span>SKU-Wise Auto-Calculated COGS &amp; Gross Margin</span>
              </h3>
              <p className="text-[11px] text-slate-500">
                Computed automatically by multiplying units sold (excluding cancelled/RTO/refunded orders) by each variant&apos;s stored Landed Cost.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={skuSearch}
                onChange={(e) => setSkuSearch(e.target.value)}
                placeholder="Filter by product, brand or SKU..."
                className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0E3231]"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 uppercase font-semibold text-[10px]">
                    <th className="py-3 px-4">Product &amp; SKU</th>
                    <th className="py-3 px-4">Units Sold</th>
                    <th className="py-3 px-4">Landed Cost / Unit</th>
                    <th className="py-3 px-4">Total COGS</th>
                    <th className="py-3 px-4">Net Sales</th>
                    <th className="py-3 px-4">Gross Profit</th>
                    <th className="py-3 px-4 text-right">Margin %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSkuRows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-500">
                        No completed orders found yet to calculate COGS.
                      </td>
                    </tr>
                  ) : (
                    filteredSkuRows.map((row) => (
                      <tr key={row.sku} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4">
                          <span className="font-bold text-slate-900 block">{row.productName}</span>
                          <span className="text-[11px] text-slate-500">
                            {row.brand} · <code className="font-mono">{row.sku}</code>
                          </span>
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900">{row.unitsSold}</td>
                        <td className="py-3 px-4 font-medium text-slate-700">
                          {formatINR(row.unitLandedCost)}
                        </td>
                        <td className="py-3 px-4 font-bold text-amber-800">
                          {formatINR(row.totalCogs)}
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900">
                          {formatINR(row.revenue)}
                        </td>
                        <td
                          className={`py-3 px-4 font-black ${
                            row.grossProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {formatINR(row.grossProfit)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                              row.marginPct >= 35
                                ? 'bg-emerald-100 text-emerald-800'
                                : row.marginPct >= 15
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {row.marginPct}%
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ════ VIEW 2: EXPENSE LEDGER ════ */}
      {activeView === 'ledger' && (
        <div className="space-y-5">
          {/* Log Wholesale Purchase Form */}
          <form
            onSubmit={handleAddExpense}
            className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-[#0E3231]" />
                  <span>Log Wholesale Stock Purchase</span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  Record distributor invoices, import shipments, and cash outlays against wholesale batches.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>Supplier Name *</span>
                </label>
                <input
                  type="text"
                  required
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  placeholder="e.g., Al-Haramain Dubai Wholesale"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  <span>Invoice / Batch *</span>
                </label>
                <input
                  type="text"
                  required
                  value={invoiceBatch}
                  onChange={(e) => setInvoiceBatch(e.target.value)}
                  placeholder="INV-DXB-2026-09 / BATCH-12"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono text-slate-900 outline-none focus:border-[#0E3231]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Amount Paid (₹) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  placeholder="75000"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-black text-slate-900 outline-none focus:border-[#0E3231]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Purchase Date *</span>
                </label>
                <input
                  type="date"
                  required
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-semibold outline-none focus:border-[#0E3231]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Payment Mode</label>
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                >
                  <option value="Bank Transfer / NEFT">Bank Transfer / NEFT</option>
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                  <option value="Wire / LC">International Wire / Customs</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Notes (Optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="48x Nocturno 100ml + customs duty"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#0E3231] hover:bg-[#174E4C] text-[#F0E2C8] font-bold text-xs cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {isSaving ? 'Saving Purchase...' : 'Add Wholesale Expense'}
                </button>
              </div>
            </div>
          </form>

          {/* Search Bar & Ledger Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Wholesale Purchase Ledger ({filteredExpenses.length})
                </h3>
                <p className="text-[11px] text-slate-500">
                  Total Recorded Outflow: <strong className="text-slate-900">{formatINR(totalWholesaleSpend)}</strong>
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={expenseSearch}
                  onChange={(e) => setExpenseSearch(e.target.value)}
                  placeholder="Search supplier, invoice or batch..."
                  className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-700 uppercase font-semibold text-[10px]">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Supplier Name</th>
                    <th className="py-3 px-4">Invoice / Batch</th>
                    <th className="py-3 px-4">Payment Mode</th>
                    <th className="py-3 px-4">Amount Paid</th>
                    <th className="py-3 px-4">Notes</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredExpenses.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-500">
                        No wholesale purchases logged yet. Add your first supplier invoice above.
                      </td>
                    </tr>
                  ) : (
                    filteredExpenses.map((exp) => (
                      <tr key={exp.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4 font-semibold text-slate-700 whitespace-nowrap">
                          {exp.purchaseDate}
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900">{exp.supplierName}</td>
                        <td className="py-3 px-4 font-mono text-slate-700">{exp.invoiceBatch}</td>
                        <td className="py-3 px-4 text-slate-600">{exp.paymentMode || 'Bank Transfer'}</td>
                        <td className="py-3 px-4 font-black text-rose-700">
                          {formatINR(exp.amountPaid)}
                        </td>
                        <td className="py-3 px-4 text-slate-500 max-w-[240px] truncate">
                          {exp.notes || '—'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteExpense(exp.id)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="Delete expense"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
      )}
    </div>
  )
}
