'use client'

import React from 'react'
import { Layers, ArrowDownRight, ArrowUpRight, Clock, ShieldCheck } from 'lucide-react'
import { InventoryLedgerEntry } from '@/lib/services/storeService'

interface StockLedgerTabProps {
  ledger: InventoryLedgerEntry[]
}

export default function StockLedgerTab({ ledger }: StockLedgerTabProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Immutable Inventory Ledger ({ledger.length} Movements)
        </h2>
        <p className="text-xs text-slate-500">
          Audited log of receipts, customer checkout allocations, returns restock, and damage write-offs.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-700 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Variant SKU & Fragrance</th>
                <th className="py-3 px-4">Change Qty</th>
                <th className="py-3 px-4">Balance</th>
                <th className="py-3 px-4">Reason / Event</th>
                <th className="py-3 px-4">Actor / Order Ref</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ledger.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4 text-slate-500 text-[11px] whitespace-nowrap">
                    {item.timestamp}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-slate-900 block">{item.productName}</span>
                    <span className="font-mono text-[10px] text-slate-400">{item.variantSku}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`font-mono font-bold text-xs flex items-center gap-1 ${
                      item.changeQty > 0 ? 'text-emerald-700' : 'text-rose-700'
                    }`}>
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
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                      item.reason === 'PURCHASE'
                        ? 'bg-blue-100 text-blue-800'
                        : item.reason === 'SUPPLIER_RECEIPT'
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.reason === 'DAMAGE_WRITEOFF'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {item.reason}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    <span className="block font-medium">{item.actor}</span>
                    {item.orderId && (
                      <span className="font-mono text-[10px] text-slate-400">Order: {item.orderId}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
