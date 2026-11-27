'use client'

import React from 'react'
import { RotateCcw, AlertCircle, ShieldAlert, CheckCircle2, XCircle } from 'lucide-react'
import { OrderReturn, updateStoredReturn } from '@/lib/services/storeService'

interface ReturnsTabProps {
  returns: OrderReturn[]
  onReturnsUpdated: (updated: OrderReturn[]) => void
}

export default function ReturnsTab({ returns, onReturnsUpdated }: ReturnsTabProps) {
  const handleUpdateStatus = async (ret: OrderReturn, newStatus: OrderReturn['status']) => {
    const updated = {
      ...ret,
      status: newStatus,
      // If approved or rejected, quarantine status can be resolved or maintained
      isQuarantined: newStatus === 'Inspection Pending',
    }
    const list = await updateStoredReturn(updated)
    onReturnsUpdated(list)
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Reverse Logistics & Returns Queue ({returns.length})
        </h2>
        <p className="text-xs text-slate-500">
          Manage damage/leakage claims, receipt inspection, and quarantine inventory status.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-700 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Order ID & Date</th>
                <th className="py-3 px-4">Customer & SKU</th>
                <th className="py-3 px-4">Claim Reason</th>
                <th className="py-3 px-4">Quarantine Status</th>
                <th className="py-3 px-4">Resolution Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {returns.map((ret) => (
                <tr key={ret.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-slate-900 block">{ret.orderId}</span>
                    <span className="text-[10px] text-slate-400">{ret.createdAt}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-slate-900 block">{ret.customerName}</span>
                    <span className="text-[11px] text-slate-500 block">{ret.productName}</span>
                    <span className="font-mono text-[10px] text-slate-400">{ret.sku}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-800 text-[11px] font-bold border border-rose-200 inline-block mb-1">
                      {ret.reason}
                    </span>
                    {ret.notes && (
                      <p className="text-[10px] text-slate-500 italic max-w-xs">{ret.notes}</p>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    {ret.isQuarantined ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1 w-max">
                        <ShieldAlert className="w-3 h-3 text-amber-700" />
                        Quarantined (Non-Saleable)
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-slate-100 text-slate-600">
                        Resolved
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                      ret.status === 'Approved Refund'
                        ? 'bg-rose-100 text-rose-800'
                        : ret.status === 'Approved Replacement'
                        ? 'bg-emerald-100 text-emerald-800'
                        : ret.status === 'Rejected'
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {ret.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleUpdateStatus(ret, 'Approved Replacement')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-[11px] cursor-pointer"
                        title="Approve linked replacement order"
                      >
                        Replacement
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(ret, 'Approved Refund')}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold text-[11px] cursor-pointer"
                        title="Approve refund"
                      >
                        Refund
                      </button>
                    </div>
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
