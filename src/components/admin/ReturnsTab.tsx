'use client'

import React, { useState, useMemo } from 'react'
import {
  AlertTriangle,
  ShieldAlert,
  ExternalLink,
  Link2,
  CheckCircle2,
  XCircle,
  Search,
  Plus,
  Trash2,
  X,
  PackageCheck,
  RotateCcw,
} from 'lucide-react'
import {
  Order,
  OrderReturn,
  RefundRecord,
  updateStoredReturn,
  deleteStoredReturn,
  updateStoredOrder,
} from '@/lib/services/storeService'
import { formatINR } from '@/data/fragrances'
import { sendOrderLifecycleEmail } from '@/lib/services/emailService'

interface ReturnsTabProps {
  returns: OrderReturn[]
  orders?: Order[]
  onReturnsUpdated: (updated: OrderReturn[]) => void
  onOpenOrder?: (order: Order) => void
  onOrderUpdated?: (updatedOrder: Order) => void
}

interface VerifiedOrderSnapshot {
  order: Order
  purchasedSku: string
  purchasedItemName: string
  quantity: number
  totalOrderQty: number
  matchedItemTotal: number
  amountPaid: number
  previousRefunds: number
  priorRefundCount: number
  remainingRefundable: number
}

function findMatchingOrder(ret: OrderReturn, orders: Order[]): Order | undefined {
  const targetId = (ret.orderId || '').trim().toLowerCase()
  if (!targetId) return undefined
  return orders.find((o) => o.id.trim().toLowerCase() === targetId)
}

function buildOrderSnapshot(order: Order, ret: OrderReturn): VerifiedOrderSnapshot {
  const retSku = (ret.sku || '').trim().toLowerCase()
  const retName = (ret.productName || '').trim().toLowerCase()

  const detailed = order.detailedItems && order.detailedItems.length > 0
    ? order.detailedItems
    : order.items.map((it) => ({
        sku: `SKU-${it.productName.slice(0, 6).toUpperCase().replace(/[^A-Z0-9]/g, '')}`,
        productName: it.productName,
        quantity: it.quantity,
        unitPrice: it.price,
        totalPrice: it.price * it.quantity,
      }))

  const matchedItem =
    detailed.find((d) => retSku && d.sku.toLowerCase() === retSku) ||
    detailed.find(
      (d) =>
        retName &&
        (d.productName.toLowerCase().includes(retName) ||
          retName.includes(d.productName.toLowerCase()))
    ) ||
    detailed[0]

  const totalOrderQty = detailed.reduce((sum, d) => sum + Number(d.quantity || 1), 0)
  const amountPaid = Number(order.totalAmount || 0)
  const previousRefunds = Number(order.payment?.refundedAmount || 0)
  const priorRefundCount = order.payment?.refunds?.length || 0

  return {
    order,
    purchasedSku: matchedItem?.sku || ret.sku || 'N/A',
    purchasedItemName: matchedItem?.productName || ret.productName || 'Order Item',
    quantity: Number(matchedItem?.quantity || 1),
    totalOrderQty,
    matchedItemTotal: Number(
      matchedItem?.totalPrice ??
        (matchedItem?.unitPrice || 0) * Number(matchedItem?.quantity || 1)
    ),
    amountPaid,
    previousRefunds,
    priorRefundCount,
    remainingRefundable: Math.max(0, amountPaid - previousRefunds),
  }
}

export default function ReturnsTab({
  returns,
  orders = [],
  onReturnsUpdated,
  onOpenOrder,
  onOrderUpdated,
}: ReturnsTabProps) {
  const [search, setSearch] = useState('')
  const [filterMode, setFilterMode] = useState<'all' | 'matched' | 'unmatched' | 'pending'>('all')
  const [notice, setNotice] = useState<string | null>(null)

  // Pre-resolution confirmation modal (Replacement / Refund / Reject)
  const [resolvingModal, setResolvingModal] = useState<{
    ret: OrderReturn
    snapshot: VerifiedOrderSnapshot
    action: 'Approved Replacement' | 'Approved Refund' | 'Rejected'
  } | null>(null)
  const [refundAmountInput, setRefundAmountInput] = useState<number>(0)
  const [resolutionReasonInput, setResolutionReasonInput] = useState('')
  const [resolveError, setResolveError] = useState<string | null>(null)
  const [isSavingResolution, setIsSavingResolution] = useState(false)

  // Resolve / Link Unmatched Order Modal
  const [linkingReturn, setLinkingReturn] = useState<OrderReturn | null>(null)
  const [linkOrderSearch, setLinkOrderSearch] = useState('')
  const [manualOrderIdInput, setManualOrderIdInput] = useState('')

  // Log New Claim Modal (linked strictly to existing DB orders)
  const [isLogOpen, setIsLogOpen] = useState(false)
  const [newClaimOrderId, setNewClaimOrderId] = useState<string>(orders[0]?.id || '')
  const [newClaimReason, setNewClaimReason] = useState<OrderReturn['reason']>('Damaged Cap / Atomizer')
  const [newClaimNotes, setNewClaimNotes] = useState('')

  const enrichedReturns = useMemo(() => {
    return returns.map((ret) => {
      const matchedOrder = findMatchingOrder(ret, orders)
      const snapshot = matchedOrder ? buildOrderSnapshot(matchedOrder, ret) : null
      return {
        ret,
        matchedOrder,
        snapshot,
        isUnmatched: !matchedOrder,
      }
    })
  }, [returns, orders])

  const counts = useMemo(() => {
    const unmatched = enrichedReturns.filter((x) => x.isUnmatched).length
    const matched = enrichedReturns.length - unmatched
    const pending = enrichedReturns.filter((x) => x.ret.status === 'Inspection Pending').length
    return {
      all: enrichedReturns.length,
      matched,
      unmatched,
      pending,
    }
  }, [enrichedReturns])

  const filteredReturns = useMemo(() => {
    const q = search.toLowerCase().trim()
    return enrichedReturns.filter(({ ret, isUnmatched }) => {
      const matchesQuery =
        !q ||
        ret.orderId.toLowerCase().includes(q) ||
        ret.customerName.toLowerCase().includes(q) ||
        ret.productName.toLowerCase().includes(q) ||
        ret.sku.toLowerCase().includes(q)
      if (!matchesQuery) return false

      if (filterMode === 'matched') return !isUnmatched
      if (filterMode === 'unmatched') return isUnmatched
      if (filterMode === 'pending') return ret.status === 'Inspection Pending'
      return true
    })
  }, [enrichedReturns, search, filterMode])

  const openPreResolutionModal = (
    ret: OrderReturn,
    snapshot: VerifiedOrderSnapshot | null,
    action: 'Approved Replacement' | 'Approved Refund' | 'Rejected'
  ) => {
    if (!snapshot) return // Hard block financial actions for unmatched orders
    const defaultRefund = Math.min(
      snapshot.remainingRefundable,
      snapshot.matchedItemTotal || snapshot.remainingRefundable
    )
    setRefundAmountInput(defaultRefund)
    setResolutionReasonInput(
      action === 'Approved Refund'
        ? `Return claim ${ret.id}: ${ret.reason}`
        : action === 'Approved Replacement'
          ? `Approved replacement bottle for claim ${ret.id} (${ret.reason})`
          : `Claim ${ret.id} rejected after inspection`
    )
    setResolveError(null)
    setResolvingModal({ ret, snapshot, action })
  }

  const handleConfirmResolution = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!resolvingModal) return
    const { ret, snapshot, action } = resolvingModal

    if (action === 'Approved Refund') {
      if (snapshot.remainingRefundable <= 0) {
        setResolveError(
          `Order ${snapshot.order.id} has already been refunded in full (${formatINR(
            snapshot.previousRefunds
          )}). No refundable balance remains.`
        )
        return
      }
      if (!refundAmountInput || refundAmountInput <= 0 || refundAmountInput > snapshot.remainingRefundable) {
        setResolveError(
          `Refund amount must be between ₹1 and ${formatINR(snapshot.remainingRefundable)}.`
        )
        return
      }
    }

    setIsSavingResolution(true)
    setResolveError(null)
    try {
      const nowStr = new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })

      // Sync verified resolution back onto original Order
      if (action === 'Approved Refund') {
        const prevRefunded = Number(snapshot.order.payment?.refundedAmount || 0)
        const nextTotalRefunded = prevRefunded + Number(refundAmountInput)
        const isFullRefund = nextTotalRefunded >= snapshot.amountPaid

        const newRefundRecord: RefundRecord = {
          id: `REF-${Date.now().toString(36).toUpperCase()}`,
          amount: Number(refundAmountInput),
          reason: resolutionReasonInput.trim() || ret.reason,
          sku: snapshot.purchasedSku,
          status: 'PROCESSED',
          actor: 'Returns & Claims Admin',
          createdAt: nowStr,
        }

        const updatedOrder: Order = {
          ...snapshot.order,
          status: isFullRefund ? 'Returned' : snapshot.order.status,
          payment: {
            method: snapshot.order.payment?.method || 'Prepaid UPI',
            status: isFullRefund ? 'refunded' : 'partially_refunded',
            razorpayOrderId: snapshot.order.payment?.razorpayOrderId,
            razorpayPaymentId: snapshot.order.payment?.razorpayPaymentId,
            paidAt: snapshot.order.payment?.paidAt,
            refundedAmount: nextTotalRefunded,
            refunds: [...(snapshot.order.payment?.refunds || []), newRefundRecord],
          },
          timeline: [
            ...(snapshot.order.timeline || []),
            {
              timestamp: nowStr,
              actor: 'Returns & Claims',
              event: `Return Refund Approved (${formatINR(refundAmountInput)})`,
              note: `Claim ${ret.id} (${snapshot.purchasedSku}) · ${resolutionReasonInput.trim() || ret.reason}`,
            },
          ],
        }
        const savedOrders = await updateStoredOrder(updatedOrder)
        const syncedOrder = savedOrders.find((o) => o.id === updatedOrder.id) || updatedOrder
        onOrderUpdated?.(syncedOrder)
      } else if (action === 'Approved Replacement') {
        const updatedOrder: Order = {
          ...snapshot.order,
          timeline: [
            ...(snapshot.order.timeline || []),
            {
              timestamp: nowStr,
              actor: 'Returns & Claims',
              event: `Replacement Approved for Claim ${ret.id}`,
              note: `SKU ${snapshot.purchasedSku} · Qty ${snapshot.quantity} · ${resolutionReasonInput.trim() || ret.reason}`,
            },
          ],
        }
        const savedOrders = await updateStoredOrder(updatedOrder)
        const syncedOrder = savedOrders.find((o) => o.id === updatedOrder.id) || updatedOrder
        onOrderUpdated?.(syncedOrder)
      }

      const updatedReturn: OrderReturn = {
        ...ret,
        status: action,
        isQuarantined: action === 'Approved Replacement' ? true : false,
        notes: resolutionReasonInput.trim()
          ? `${ret.notes ? `${ret.notes} · ` : ''}[${action}]: ${resolutionReasonInput.trim()}`
          : ret.notes,
      }
      const nextReturns = await updateStoredReturn(updatedReturn)
      onReturnsUpdated(nextReturns)

      // Send customer email notification for Approved Refund / Replacement / Rejected
      const returnNote =
        action === 'Approved Refund'
          ? `Your return claim (${ret.id}) has been approved for a refund of ${formatINR(refundAmountInput)}. The amount will be credited to your original payment method within 5–7 business days.`
          : action === 'Approved Replacement'
            ? `Your replacement request (${ret.id}) has been approved! A fresh factory-sealed bottle for ${ret.productName} will be dispatched shortly.`
            : `Your return claim (${ret.id}) could not be approved after inspection. Note: ${resolutionReasonInput.trim() || ret.reason}`

      void sendOrderLifecycleEmail({
        event: 'order_returned',
        orderId: snapshot.order.id,
        customerName: snapshot.order.customerName,
        customerEmail: snapshot.order.email,
        items: snapshot.order.items,
        totalAmount: action === 'Approved Refund' ? Number(refundAmountInput) : snapshot.order.totalAmount,
        paymentMethod: snapshot.order.paymentMethod,
        shippingCity: snapshot.order.city,
        customNote: returnNote,
      })

      setNotice(
        `${ret.orderId} marked as ${action}${
          action === 'Approved Refund' ? ` (${formatINR(refundAmountInput)} synced to Order)` : ''
        }.`
      )
      setResolvingModal(null)
      setTimeout(() => setNotice(null), 4500)
    } finally {
      setIsSavingResolution(false)
    }
  }

  const handleResolveOrderLink = async (orderToLink: Order) => {
    if (!linkingReturn) return
    const firstItem = orderToLink.detailedItems?.[0] || orderToLink.items?.[0]
    const updated: OrderReturn = {
      ...linkingReturn,
      orderId: orderToLink.id,
      customerName: orderToLink.customerName || linkingReturn.customerName,
      sku:
        ('sku' in (firstItem || {}) && (firstItem as { sku?: string }).sku) ||
        linkingReturn.sku,
      productName: firstItem?.productName || linkingReturn.productName,
    }
    const nextList = await updateStoredReturn(updated)
    onReturnsUpdated(nextList)
    setLinkingReturn(null)
    setLinkOrderSearch('')
    setNotice(`Claim ${updated.id} linked cleanly to Order ${orderToLink.id}.`)
    setTimeout(() => setNotice(null), 4000)
  }

  const handleDeleteOrphan = async (ret: OrderReturn) => {
    if (
      !window.confirm(
        `Remove unmatched claim ${ret.id} (Order "${ret.orderId}") from Returns & Claims?`
      )
    ) {
      return
    }
    const updated = await deleteStoredReturn(ret.id)
    onReturnsUpdated(updated)
    setNotice(`Removed claim ${ret.id} (${ret.orderId}).`)
    setTimeout(() => setNotice(null), 3500)
  }

  const handleLogNewClaim = async (e: React.FormEvent) => {
    e.preventDefault()
    const targetOrder = orders.find((o) => o.id === newClaimOrderId)
    if (!targetOrder) return
    const firstDetailed = targetOrder.detailedItems?.[0]
    const firstItem = targetOrder.items?.[0]

    const created: OrderReturn = {
      id: `RET-${Date.now().toString(36).toUpperCase().slice(-5)}`,
      orderId: targetOrder.id,
      customerName: targetOrder.customerName,
      sku:
        firstDetailed?.sku ||
        `TSM-${(firstItem?.productName || 'FRG').slice(0, 4).toUpperCase()}`,
      productName: firstDetailed?.productName || firstItem?.productName || 'Order Bottle',
      reason: newClaimReason,
      status: 'Inspection Pending',
      isQuarantined: true,
      createdAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      notes: newClaimNotes.trim() || undefined,
    }
    const updated = await updateStoredReturn(created)
    onReturnsUpdated(updated)
    setIsLogOpen(false)
    setNewClaimNotes('')
    setNotice(`Logged return claim ${created.id} linked to Order ${targetOrder.id}.`)
    setTimeout(() => setNotice(null), 4000)
  }

  const linkableOrders = useMemo(() => {
    const q = linkOrderSearch.toLowerCase().trim()
    if (!q) return orders.slice(0, 12)
    return orders
      .filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.phone.toLowerCase().includes(q)
      )
      .slice(0, 15)
  }, [orders, linkOrderSearch])

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Reverse Logistics &amp; Returns Queue ({returns.length})
          </h2>
          <p className="text-xs text-slate-500">
            Every return claim is verified against its original order (SKU, qty, amount paid &amp; prior refunds) before resolution.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setNewClaimOrderId(orders[0]?.id || '')
            setIsLogOpen(true)
          }}
          disabled={orders.length === 0}
          className="px-4 py-2 rounded-xl bg-[#0E3231] hover:bg-[#174E4C] text-[#F0E2C8] font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Log Return Claim</span>
        </button>
      </div>

      {/* Unmatched / Flagged Claims Alert */}
      {counts.unmatched > 0 && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-rose-950">
                {counts.unmatched} Unmatched Return Claim{counts.unmatched > 1 ? 's' : ''} Flagged for Review
              </strong>
              <span>
                The referenced Order ID was not found in Orders. Financial resolution actions (<strong>Replacement</strong> &amp; <strong>Refund</strong>) are locked until the original order is matched.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFilterMode('unmatched')}
            className="px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-bold text-[11px] shrink-0 cursor-pointer self-start sm:self-auto"
          >
            Review Flagged ({counts.unmatched})
          </button>
        </div>
      )}

      {notice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Filter Pills & Search */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'matched', label: `Matched (${counts.matched})` },
              { id: 'unmatched', label: `Flagged Unmatched (${counts.unmatched})` },
              { id: 'pending', label: `Pending Inspection (${counts.pending})` },
            ] as const
          ).map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setFilterMode(pill.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer shrink-0 transition-colors ${
                filterMode === pill.id
                  ? pill.id === 'unmatched'
                    ? 'bg-rose-700 text-white'
                    : 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search claim by Order ID, customer, SKU..."
            className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0E3231]"
          />
        </div>
      </div>

      {/* Claims Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-700 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Order Link &amp; Verification</th>
                <th className="py-3 px-4">Customer, SKU &amp; Financials</th>
                <th className="py-3 px-4">Claim Reason</th>
                <th className="py-3 px-4">Quarantine &amp; Status</th>
                <th className="py-3 px-4 text-right">Financial Resolution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReturns.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No return claims found for this filter.
                  </td>
                </tr>
              ) : (
                filteredReturns.map(({ ret, matchedOrder, snapshot, isUnmatched }) => (
                  <tr
                    key={ret.id}
                    className={
                      isUnmatched
                        ? 'bg-rose-50/40 hover:bg-rose-50/70'
                        : 'hover:bg-slate-50/70'
                    }
                  >
                    {/* 1. Original Order ID & Link */}
                    <td className="py-3.5 px-4 align-top">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-black text-slate-900">{ret.orderId}</span>
                          {isUnmatched ? (
                            <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-900 border border-rose-300 text-[9px] font-black uppercase">
                              Flagged · Unmatched
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[9px] font-black uppercase">
                              Order Verified
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 block">{ret.createdAt}</span>

                        {matchedOrder ? (
                          <button
                            type="button"
                            onClick={() => onOpenOrder?.(matchedOrder)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0E3231] hover:bg-[#174E4C] text-[#F0E2C8] text-[10px] font-bold cursor-pointer shadow-2xs"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Open original order</span>
                          </button>
                        ) : (
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                setLinkingReturn(ret)
                                setManualOrderIdInput(ret.orderId)
                                setLinkOrderSearch('')
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-[10px] font-bold cursor-pointer"
                            >
                              <Link2 className="w-3 h-3" />
                              <span>Match Order</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteOrphan(ret)}
                              title="Remove unlinked orphan claim"
                              className="p-1 rounded-lg text-rose-600 hover:bg-rose-100 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* 2. Customer, Purchased SKU, Qty, Paid & Previous Refunds */}
                    <td className="py-3.5 px-4 align-top">
                      <span className="font-bold text-slate-900 block">{ret.customerName}</span>
                      <span className="text-[11px] text-slate-600 block">{ret.productName}</span>
                      <span className="font-mono text-[10px] text-slate-400 block mb-1.5">
                        Claim SKU: {ret.sku}
                      </span>

                      {snapshot ? (
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-[11px] min-w-[230px]">
                          <div className="flex justify-between gap-3">
                            <span className="text-slate-500">Purchased SKU:</span>
                            <span className="font-mono font-bold text-slate-900">
                              {snapshot.purchasedSku}
                            </span>
                          </div>
                          <div className="flex justify-between gap-3">
                            <span className="text-slate-500">Quantity:</span>
                            <span className="font-bold text-slate-900">
                              {snapshot.quantity} bottle{snapshot.quantity > 1 ? 's' : ''}
                              {snapshot.totalOrderQty > snapshot.quantity
                                ? ` (Order total: ${snapshot.totalOrderQty})`
                                : ''}
                            </span>
                          </div>
                          <div className="flex justify-between gap-3">
                            <span className="text-slate-500">Amount Paid:</span>
                            <span className="font-black text-slate-900">
                              {formatINR(snapshot.amountPaid)}
                            </span>
                          </div>
                          <div className="flex justify-between gap-3">
                            <span className="text-slate-500">Previous Refunds:</span>
                            <span
                              className={`font-black ${
                                snapshot.previousRefunds > 0 ? 'text-rose-700' : 'text-emerald-700'
                              }`}
                            >
                              {formatINR(snapshot.previousRefunds)}
                              {snapshot.priorRefundCount > 0 ? ` (${snapshot.priorRefundCount}x)` : ''}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="p-2 rounded-lg bg-rose-100/70 border border-rose-200 text-[10px] font-semibold text-rose-900 max-w-[240px]">
                          Flagged for review: Original order <strong>{ret.orderId}</strong> cannot be matched. Verify &amp; link before processing.
                        </div>
                      )}
                    </td>

                    {/* 3. Claim Reason */}
                    <td className="py-3.5 px-4 align-top">
                      <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-800 text-[11px] font-bold border border-rose-200 inline-block mb-1">
                        {ret.reason}
                      </span>
                      {ret.notes && (
                        <p className="text-[10px] text-slate-500 italic max-w-xs">{ret.notes}</p>
                      )}
                    </td>

                    {/* 4. Quarantine & Status */}
                    <td className="py-3.5 px-4 align-top space-y-1.5">
                      {ret.isQuarantined ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1 w-max">
                          <ShieldAlert className="w-3 h-3 text-amber-700" />
                          Quarantined
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-slate-100 text-slate-600 inline-block">
                          Cleared
                        </span>
                      )}
                      <div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase inline-block ${
                            ret.status === 'Approved Refund'
                              ? 'bg-rose-100 text-rose-800'
                              : ret.status === 'Approved Replacement'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ret.status === 'Rejected'
                                  ? 'bg-slate-100 text-slate-600'
                                  : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {ret.status}
                        </span>
                      </div>
                    </td>

                    {/* 5. Financial Resolution Actions (Disabled until order matched) */}
                    <td className="py-3.5 px-4 text-right align-top">
                      <div className="flex flex-col items-end gap-1.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={isUnmatched}
                            onClick={() =>
                              openPreResolutionModal(ret, snapshot, 'Approved Replacement')
                            }
                            title={
                              isUnmatched
                                ? 'Disabled: Match this claim to an existing order first'
                                : 'Inspect order details and approve replacement'
                            }
                            className={`px-2.5 py-1.5 rounded-lg font-bold text-[11px] transition-colors ${
                              isUnmatched
                                ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-pointer'
                            }`}
                          >
                            Replacement
                          </button>
                          <button
                            type="button"
                            disabled={isUnmatched}
                            onClick={() => openPreResolutionModal(ret, snapshot, 'Approved Refund')}
                            title={
                              isUnmatched
                                ? 'Disabled: Match this claim to an existing order first'
                                : 'Inspect order details and issue refund'
                            }
                            className={`px-2.5 py-1.5 rounded-lg font-bold text-[11px] transition-colors ${
                              isUnmatched
                                ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                                : 'bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 cursor-pointer'
                            }`}
                          >
                            Refund
                          </button>
                        </div>
                        {isUnmatched && (
                          <span className="text-[10px] text-rose-700 font-semibold">
                            Actions locked until order matched
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ════ PRE-RESOLUTION ORDER VERIFICATION MODAL ════ */}
      {resolvingModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs"
          onClick={() => setResolvingModal(null)}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-lg border border-slate-200 shadow-2xl overflow-hidden text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                  <PackageCheck className="w-4 h-4 text-[#0E3231]" />
                  <span>
                    Pre-Resolution Verification · {resolvingModal.action}
                  </span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  Verify original order numbers before committing financial or stock resolution.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResolvingModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmResolution} className="p-6 space-y-4">
              {/* Verified Original Order Summary Box */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <div>
                    <span className="text-[10px] font-black uppercase text-slate-400 block">
                      Linked Original Order
                    </span>
                    <span className="font-black text-sm text-slate-900">
                      {resolvingModal.snapshot.order.id}
                    </span>
                    <span className="text-[11px] text-slate-500 ml-2">
                      ({resolvingModal.snapshot.order.customerName})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenOrder?.(resolvingModal.snapshot.order)}
                    className="px-3 py-1.5 rounded-lg bg-[#0E3231] hover:bg-[#174E4C] text-[#F0E2C8] font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Open original order</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Purchased SKU
                    </span>
                    <span className="font-mono font-black text-slate-900 block mt-0.5">
                      {resolvingModal.snapshot.purchasedSku}
                    </span>
                    <span className="text-[10px] text-slate-500 truncate block">
                      {resolvingModal.snapshot.purchasedItemName}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Purchased Quantity
                    </span>
                    <span className="font-black text-sm text-slate-900 block mt-0.5">
                      {resolvingModal.snapshot.quantity} Unit
                      {resolvingModal.snapshot.quantity > 1 ? 's' : ''}
                    </span>
                    <span className="text-[10px] text-slate-500 block">
                      Item Value: {formatINR(resolvingModal.snapshot.matchedItemTotal)}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Amount Paid
                    </span>
                    <span className="font-black text-sm text-[#0E3231] block mt-0.5">
                      {formatINR(resolvingModal.snapshot.amountPaid)}
                    </span>
                    <span className="text-[10px] text-slate-500 block">
                      {resolvingModal.snapshot.order.paymentMethod}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Previous Refunds
                    </span>
                    <span
                      className={`font-black text-sm block mt-0.5 ${
                        resolvingModal.snapshot.previousRefunds > 0
                          ? 'text-rose-700'
                          : 'text-emerald-700'
                      }`}
                    >
                      {formatINR(resolvingModal.snapshot.previousRefunds)}
                    </span>
                    <span className="text-[10px] text-slate-500 block">
                      Remaining: {formatINR(resolvingModal.snapshot.remainingRefundable)}
                    </span>
                  </div>
                </div>
              </div>

              {resolveError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-semibold flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{resolveError}</span>
                </div>
              )}

              {resolvingModal.action === 'Approved Refund' && (
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Confirmed Refund Amount (₹) *{' '}
                    <span className="font-normal text-slate-400">
                      (Max {formatINR(resolvingModal.snapshot.remainingRefundable)})
                    </span>
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={Math.max(1, resolvingModal.snapshot.remainingRefundable)}
                    value={refundAmountInput}
                    onChange={(e) => setRefundAmountInput(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-black text-slate-900 outline-none focus:border-[#0E3231]"
                  />
                </div>
              )}

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Inspection &amp; Resolution Note
                </label>
                <input
                  type="text"
                  value={resolutionReasonInput}
                  onChange={(e) => setResolutionReasonInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setResolvingModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    isSavingResolution ||
                    (resolvingModal.action === 'Approved Refund' &&
                      resolvingModal.snapshot.remainingRefundable <= 0)
                  }
                  className={`px-5 py-2 rounded-xl font-bold text-white cursor-pointer disabled:opacity-50 ${
                    resolvingModal.action === 'Approved Refund'
                      ? 'bg-rose-700 hover:bg-rose-800'
                      : 'bg-emerald-700 hover:bg-emerald-800'
                  }`}
                >
                  {isSavingResolution
                    ? 'Applying Resolution...'
                    : `Confirm ${resolvingModal.action}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════ RESOLVE / LINK UNMATCHED CLAIM TO ORDER MODAL ════ */}
      {linkingReturn && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs"
          onClick={() => setLinkingReturn(null)}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-lg border border-slate-200 shadow-2xl overflow-hidden text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-amber-50 border-b border-amber-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-amber-950 flex items-center gap-1.5">
                  <Link2 className="w-4 h-4 text-amber-700" />
                  <span>Link Claim {linkingReturn.id} to Original Order</span>
                </h3>
                <p className="text-[11px] text-amber-900">
                  Current Order ID &ldquo;{linkingReturn.orderId}&rdquo; could not be matched. Select the actual original order below.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLinkingReturn(null)}
                className="p-1.5 rounded-lg text-amber-800 hover:bg-amber-200/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={linkOrderSearch}
                  onChange={(e) => setLinkOrderSearch(e.target.value)}
                  placeholder="Search orders by ID, buyer name or phone..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
                />
              </div>

              <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100">
                {linkableOrders.length === 0 ? (
                  <p className="p-4 text-center text-slate-500">
                    No matching orders in database yet.
                  </p>
                ) : (
                  linkableOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-3 flex items-center justify-between gap-3 hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-slate-900 block">
                          {ord.id} · {ord.customerName}
                        </span>
                        <span className="text-[10px] text-slate-500 block truncate">
                          {ord.items.map((i) => `${i.quantity}x ${i.productName}`).join(', ')} · Paid{' '}
                          {formatINR(ord.totalAmount)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleResolveOrderLink(ord)}
                        className="px-3 py-1.5 rounded-lg bg-[#0E3231] hover:bg-[#174E4C] text-[#F0E2C8] font-bold text-[11px] shrink-0 cursor-pointer"
                      >
                        Link Order
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Optional manual ID fallback check */}
              <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                <input
                  type="text"
                  value={manualOrderIdInput}
                  onChange={(e) => setManualOrderIdInput(e.target.value)}
                  placeholder="Or enter exact Order ID"
                  className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono text-slate-900 outline-none"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const matched = orders.find(
                      (o) => o.id.trim().toLowerCase() === manualOrderIdInput.trim().toLowerCase()
                    )
                    if (matched) {
                      await handleResolveOrderLink(matched)
                    } else {
                      alert(`Order "${manualOrderIdInput}" still not found in Orders.`)
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 text-white font-bold cursor-pointer"
                >
                  Verify ID
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ════ LOG NEW RETURN CLAIM MODAL ════ */}
      {isLogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs"
          onClick={() => setIsLogOpen(false)}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-md border border-slate-200 shadow-2xl overflow-hidden text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                <RotateCcw className="w-4 h-4 text-[#0E3231]" />
                <span>Log Return Claim Linked to Order</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsLogOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleLogNewClaim} className="p-6 space-y-4">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Original Order *</label>
                <select
                  value={newClaimOrderId}
                  onChange={(e) => setNewClaimOrderId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-semibold outline-none"
                >
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.id} — {o.customerName} ({formatINR(o.totalAmount)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Claim Reason *</label>
                <select
                  value={newClaimReason}
                  onChange={(e) => setNewClaimReason(e.target.value as OrderReturn['reason'])}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                >
                  <option value="Damaged Cap / Atomizer">Damaged Cap / Atomizer</option>
                  <option value="Leaking in Transit">Leaking in Transit</option>
                  <option value="Wrong Fragrance Shipped">Wrong Fragrance Shipped</option>
                  <option value="Defective Formulation">Defective Formulation</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Inspection Notes</label>
                <textarea
                  rows={2}
                  value={newClaimNotes}
                  onChange={(e) => setNewClaimNotes(e.target.value)}
                  placeholder="Describe seal / bottle condition upon return receipt..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsLogOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0E3231] text-[#F0E2C8] font-bold cursor-pointer"
                >
                  Log Quarantined Claim
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
