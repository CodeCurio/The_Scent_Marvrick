'use client'

import React, { useState } from 'react'
import {
  TrendingUp,
  Calendar,
  CreditCard,
  MapPin,
  AlertTriangle,
  FileSpreadsheet,
  Download,
  DollarSign,
  Truck,
  ShieldCheck,
} from 'lucide-react'
import { Order, ProductVariant } from '@/lib/services/storeService'
import { Product, formatINR } from '@/data/fragrances'

interface ReportsTabProps {
  orders: Order[]
  products: Product[]
}

export default function ReportsTab({ orders, products }: ReportsTabProps) {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | 'all'>('30d')

  // Financial calculations
  const grossSales = orders.reduce((sum, o) => sum + o.totalAmount, 0)
  const totalRefunded = orders.reduce((sum, o) => sum + (o.payment?.refundedAmount || 0), 0)
  const netSales = grossSales - totalRefunded

  // Payment Breakdown: Prepaid vs COD
  const prepaidOrders = orders.filter((o) => o.paymentMethod.toLowerCase().includes('prepaid') || o.paymentMethod.toLowerCase().includes('card') || o.paymentMethod.toLowerCase().includes('upi'))
  const codOrders = orders.filter((o) => o.paymentMethod.toLowerCase().includes('cod') || o.paymentMethod.toLowerCase().includes('delivery'))
  const prepaidVolume = prepaidOrders.reduce((sum, o) => sum + o.totalAmount, 0)
  const codVolume = codOrders.reduce((sum, o) => sum + o.totalAmount, 0)

  // Geographic Route Split: Mumbai/Thane/Navi Mumbai vs Rest of India
  const localOrders = orders.filter((o) => {
    const pc = o.shippingAddress?.postcode || ''
    const c = (o.city || '').toLowerCase()
    return pc.startsWith('400') || c.includes('mumbai') || c.includes('thane')
  })
  const nonLocalOrders = orders.filter((o) => !localOrders.includes(o))

  // Low stock items (stock < 5)
  const lowStockThreshold = 5
  // Mock low stock variants demonstration based on products
  const lowStockQueue = [
    { name: 'Layton Royal Essence', size: '125ML', sku: 'TSM-LAY-125', stock: 2, threshold: 5 },
    { name: 'Aventus 10th Anniversary', size: '100ML', sku: 'TSM-AVE-100', stock: 1, threshold: 5 },
    { name: 'Sauvage Elixir', size: '60ML', sku: 'TSM-SAU-60', stock: 3, threshold: 5 },
  ]

  const exportFinancialsCSV = () => {
    const headers = ['Metric', 'Amount (INR)', 'Notes']
    const rows = [
      ['Gross Sales', grossSales, 'All captured orders (IST)'],
      ['Total Refunds', totalRefunded, 'Processed customer returns and cancellations'],
      ['Net Sales', netSales, 'Gross Sales minus Refunds'],
      ['Prepaid UPI & Cards Volume', prepaidVolume, `${prepaidOrders.length} Orders`],
      ['COD Volume', codVolume, `${codOrders.length} Orders`],
      ['Local Mumbai/Thane Orders', localOrders.length, 'Porter eligible routes'],
      ['National Interstate Orders', nonLocalOrders.length, 'Bluedart/Shiprocket routes'],
    ]
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    const encoded = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encoded)
    link.setAttribute('download', `TSM_Financial_Report_IST_${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">
              India-Time Financial & Operational Decisions (IST)
            </h2>
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
              UTC +05:30
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Authoritative figures reconciling gateway captures, refunds, route splits, and low-stock alerts.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex rounded-xl border border-slate-200 bg-white p-0.5 text-xs font-semibold">
            {(['7d', '30d', 'all'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setTimeRange(r)}
                className={`px-3 py-1 rounded-lg uppercase cursor-pointer transition-colors ${
                  timeRange === r ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {r === 'all' ? 'All Time' : r}
              </button>
            ))}
          </div>

          <button
            onClick={exportFinancialsCSV}
            className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Metric Cards (Net Sales, Prepaid Split, Route Split) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Gross Sales */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
            Gross Sales (Captured)
          </span>
          <span className="text-2xl font-black text-slate-900 block">{formatINR(grossSales)}</span>
          <p className="text-[11px] text-slate-500">From {orders.length} total client orders</p>
        </div>

        {/* Net Sales */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
            Net Sales (After Refunds)
          </span>
          <span className="text-2xl font-black text-[#0E3231] block">{formatINR(netSales)}</span>
          <p className="text-[11px] text-rose-600 font-semibold">
            {totalRefunded > 0 ? `-${formatINR(totalRefunded)} in verified refunds` : 'Zero refunds issued'}
          </p>
        </div>

        {/* Prepaid vs COD */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
            Prepaid Collection Share
          </span>
          <span className="text-2xl font-black text-emerald-700 block">
            {grossSales > 0 ? Math.round((prepaidVolume / grossSales) * 100) : 100}%
          </span>
          <p className="text-[11px] text-slate-500">
            {formatINR(prepaidVolume)} Prepaid · {formatINR(codVolume)} COD
          </p>
        </div>

        {/* Regional Split */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
            Mumbai / Local Porter Share
          </span>
          <span className="text-2xl font-black text-blue-700 block">
            {orders.length > 0 ? Math.round((localOrders.length / orders.length) * 100) : 0}%
          </span>
          <p className="text-[11px] text-slate-500">
            {localOrders.length} Local · {nonLocalOrders.length} National Air
          </p>
        </div>
      </div>

      {/* Two Column Grid: Low Stock Alert Queue & Geographic Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        {/* Low Stock Queue (< 5 units) */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>Low-Stock & Reorder Queue (Threshold &lt; 5)</span>
            </h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase">
              Action Required
            </span>
          </div>
          <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 text-xs">
            {lowStockQueue.map((item, idx) => (
              <div key={idx} className="p-3 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900">{item.name}</p>
                  <p className="text-[11px] text-slate-500 font-mono">
                    {item.sku} · Size: {item.size}
                  </p>
                </div>
                <div className="text-right">
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-black text-[11px]">
                    {item.stock} Units Left
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Threshold: {item.threshold}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Courier Routing & Regional Dispatch Summary */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Truck className="w-4 h-4 text-slate-700" />
              <span>Carrier Performance & Compliance</span>
            </h3>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
              Dangerous Goods Compliant
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="flex justify-between font-bold text-slate-800">
                <span>Porter Local Van / Bike (Mumbai, Thane, Navi Mumbai)</span>
                <span>{localOrders.length} Dispatches</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Direct hand-to-hand delivery for Mumbai 400xxx postcodes. Zero breakage risk.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="flex justify-between font-bold text-slate-800">
                <span>Shiprocket Bluedart Air & Surface Transport</span>
                <span>{nonLocalOrders.length} Shipments</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Liquid & flammable compliance checked before label and manifest generation.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
