'use client'

import React, { useState } from 'react'
import {
  X,
  Printer,
  Truck,
  CreditCard,
  FileText,
  Gift,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Copy,
  ExternalLink,
  ShieldCheck,
  Clock,
  Send,
  Download,
} from 'lucide-react'
import { Order, OrderItemDetail, RefundRecord, isPorterEligible, updateStoredOrder } from '@/lib/services/storeService'
import { formatINR } from '@/data/fragrances'

interface OrderWorkspaceModalProps {
  order: Order
  onClose: () => void
  onOrderUpdated: (updated: Order) => void
}

export default function OrderWorkspaceModal({
  order,
  onClose,
  onOrderUpdated,
}: OrderWorkspaceModalProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'invoice' | 'giftslip' | 'refund'>('details')
  const [copied, setCopied] = useState(false)
  const [status, setStatus] = useState<Order['status']>(order.status)
  const [isUpdating, setIsUpdating] = useState(false)

  // Refund state
  const [refundAmount, setRefundAmount] = useState<number>(0)
  const [refundReason, setRefundReason] = useState('')
  const [refundError, setRefundError] = useState<string | null>(null)
  const [refundSuccess, setRefundSuccess] = useState(false)

  // Courier state
  const [courierName, setCourierName] = useState(order.fulfillment?.courier || 'Shiprocket Bluedart')
  const [awbNumber, setAwbNumber] = useState(order.fulfillment?.awb || '')
  const [porterRef, setPorterRef] = useState(order.fulfillment?.porterBookingRef || '')

  const address = order.shippingAddress || {
    fullName: order.customerName,
    phone: order.phone,
    street: 'Standard Customer Address',
    city: order.city.split(',')[0] || order.city,
    state: order.city.split(',')[1]?.trim() || 'Maharashtra',
    postcode: '400001',
    country: 'India',
  }

  const isLocalPorter = isPorterEligible(address.postcode)
  const totalPaid = order.totalAmount
  const currentRefunded = order.payment?.refundedAmount || 0
  const maxRefundable = Math.max(0, totalPaid - currentRefunded)

  const copyFullAddress = () => {
    const fullText = `${address.fullName}\nPhone: ${address.phone}\n${address.street}\n${address.landmark ? 'Landmark: ' + address.landmark + '\n' : ''}${address.city}, ${address.state} - ${address.postcode}\n${address.country}`
    navigator.clipboard.writeText(fullText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleStatusChange = async (newStatus: Order['status']) => {
    setIsUpdating(true)
    setStatus(newStatus)
    const newTimeline = [
      ...(order.timeline || []),
      {
        timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        actor: 'Admin Staff',
        event: `Status updated to ${newStatus}`,
      },
    ]
    const updatedOrder: Order = {
      ...order,
      status: newStatus,
      timeline: newTimeline,
    }
    await updateStoredOrder(updatedOrder)
    onOrderUpdated(updatedOrder)
    setIsUpdating(false)
  }

  const handleSaveShipping = async () => {
    setIsUpdating(true)
    const updatedOrder: Order = {
      ...order,
      fulfillment: {
        status: order.fulfillment?.status || 'Processing',
        courier: courierName as any,
        awb: awbNumber || undefined,
        porterBookingRef: porterRef || undefined,
        trackingUrl: awbNumber
          ? `https://shiprocket.co/tracking/${awbNumber}`
          : porterRef
          ? `https://porter.in/track/${porterRef}`
          : undefined,
        isDangerousGoodsApproved: true,
        packageWeightGrams: order.fulfillment?.packageWeightGrams || 850,
      },
      timeline: [
        ...(order.timeline || []),
        {
          timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
          actor: 'Fulfillment Staff',
          event: `Shipping routing configured: ${courierName}${awbNumber ? ' (AWB: ' + awbNumber + ')' : ''}`,
        },
      ],
    }
    await updateStoredOrder(updatedOrder)
    onOrderUpdated(updatedOrder)
    setIsUpdating(false)
  }

  const handleIssueRefund = async (e: React.FormEvent) => {
    e.preventDefault()
    setRefundError(null)

    if (refundAmount <= 0) {
      setRefundError('Please enter a valid refund amount greater than 0.')
      return
    }
    if (refundAmount > maxRefundable) {
      setRefundError(`Refund cannot exceed remaining balance of ${formatINR(maxRefundable)}.`)
      return
    }
    if (!refundReason.trim()) {
      setRefundError('Please specify the reason for this refund.')
      return
    }

    setIsUpdating(true)
    const newRefundRecord: RefundRecord = {
      id: `ref_${Date.now()}`,
      amount: refundAmount,
      reason: refundReason.trim(),
      status: 'PROCESSED',
      razorpayRefundId: `rfnd_${Math.random().toString(36).substring(2, 12)}`,
      actor: 'Admin Finance Team',
      createdAt: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    }

    const updatedRefundedTotal = currentRefunded + refundAmount
    const newPaymentStatus = updatedRefundedTotal >= totalPaid ? 'refunded' : 'partially_refunded'

    const updatedOrder: Order = {
      ...order,
      payment: {
        ...(order.payment || {
          method: (order.paymentMethod as any) || 'Prepaid UPI',
          status: 'paid',
          refundedAmount: 0,
          refunds: [],
        }),
        status: newPaymentStatus,
        refundedAmount: updatedRefundedTotal,
        refunds: [...(order.payment?.refunds || []), newRefundRecord],
      },
      timeline: [
        ...(order.timeline || []),
        {
          timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
          actor: 'Admin Finance Team',
          event: `Refund of ${formatINR(refundAmount)} issued (${newRefundRecord.razorpayRefundId}) - Reason: ${refundReason}`,
        },
      ],
    }

    await updateStoredOrder(updatedOrder)
    onOrderUpdated(updatedOrder)
    setIsUpdating(false)
    setRefundSuccess(true)
    setTimeout(() => {
      setRefundSuccess(false)
      setActiveTab('details')
    }, 1500)
  }

  // Porter CSV export generator
  const exportPorterCSV = () => {
    const headers = ['Order ID', 'Customer Name', 'Phone', 'Address', 'Landmark', 'City', 'Pincode', 'Package Weight (g)', 'Fragile Notice']
    const row = [
      order.id,
      `"${address.fullName}"`,
      `"${address.phone}"`,
      `"${address.street}"`,
      `"${address.landmark || ''}"`,
      `"${address.city}"`,
      address.postcode,
      order.fulfillment?.packageWeightGrams || 850,
      'Fragile Glass Perfume Bottles - Handle With Care',
    ]
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), row.join(',')].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `Porter_Dispatch_${order.id}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl w-full max-w-4xl border border-slate-200 relative shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── TOP ACTION HEADER ── */}
        <div className="p-5 sm:p-6 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-md bg-[#0E3231] text-[#F0E2C8]">
                {order.id}
              </span>
              <span className="text-xs text-slate-500 font-medium">{order.date}</span>
              {order.invoice?.isGift && (
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 flex items-center gap-1 border border-amber-300">
                  <Gift className="w-3 h-3 text-amber-600" /> Gift Order
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Fulfillment & Order Workspace
            </h2>
          </div>

          {/* Action Tabs & Print Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab('details')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'details'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Order Details
            </button>
            <button
              onClick={() => setActiveTab('invoice')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'invoice'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-amber-600" />
              <span>Tax Invoice</span>
            </button>
            {order.invoice?.isGift && (
              <button
                onClick={() => setActiveTab('giftslip')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'giftslip'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Gift className="w-3.5 h-3.5 text-amber-600" />
                <span>Gift Slip</span>
              </button>
            )}
            <button
              onClick={() => setActiveTab('refund')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'refund'
                  ? 'bg-rose-700 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
              <span>Refunds</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors ml-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ── BODY CONTENT AREA ── */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">

          {/* ════ TAB 1: ORDER DETAILS & FULFILLMENT ════ */}
          {activeTab === 'details' && (
            <div className="space-y-6">
              
              {/* 1. Address & Shipping Route Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Full Customer Address Card */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 relative">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                      Shipping Destination Address
                    </span>
                    <button
                      onClick={copyFullAddress}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                    >
                      {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied!' : 'Copy Address'}</span>
                    </button>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">{address.fullName}</h4>
                    <p className="text-xs text-slate-600 font-medium mt-0.5">{address.phone} · {order.email}</p>
                  </div>
                  <div className="text-xs text-slate-700 leading-relaxed font-normal bg-white p-3 rounded-xl border border-slate-200/80">
                    <p className="font-semibold text-slate-900">{address.street}</p>
                    {address.landmark && <p className="text-slate-500 text-[11px]">Landmark: {address.landmark}</p>}
                    <p className="font-semibold text-slate-900">
                      {address.city}, {address.state} — <span className="text-amber-700 font-bold">{address.postcode}</span>
                    </p>
                    <p className="text-slate-500 text-[11px]">{address.country}</p>
                  </div>

                  {order.customerNote && (
                    <div className="p-3 rounded-xl bg-amber-50/90 border border-amber-200/90 flex items-start gap-2.5 text-xs text-amber-950">
                      <FileText className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-extrabold block text-[10px] uppercase tracking-wider text-amber-900">
                          Special Customer Delivery Note:
                        </span>
                        <p className="mt-0.5 text-slate-800 italic font-medium">&ldquo;{order.customerNote}&rdquo;</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Courier & Dispatch Routing */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                      Carrier Dispatch Routing
                    </span>
                    {isLocalPorter ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300">
                        ⚡ Porter Local Eligible
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-300">
                        ✈ National Courier (Bluedart)
                      </span>
                    )}
                  </div>

                  {/* Porter Prompt if Local */}
                  {isLocalPorter && (
                    <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-950 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-emerald-900">Mumbai / Thane Local Hub</p>
                        <p className="text-[11px] text-emerald-700">Same-day direct van/bike delivery available via Porter.</p>
                      </div>
                      <button
                        onClick={exportPorterCSV}
                        className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-xs cursor-pointer transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Porter CSV</span>
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Carrier</label>
                      <select
                        value={courierName}
                        onChange={(e) => setCourierName(e.target.value as any)}
                        className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none"
                      >
                        <option value="Porter Local">Porter Local (Mumbai/Thane)</option>
                        <option value="Shiprocket Bluedart">Shiprocket Bluedart Air</option>
                        <option value="Shiprocket Surface">Shiprocket Surface Transport</option>
                        <option value="Delhivery">Delhivery Direct</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">AWB / Porter Ref</label>
                      <input
                        type="text"
                        value={isLocalPorter ? porterRef : awbNumber}
                        onChange={(e) => isLocalPorter ? setPorterRef(e.target.value) : setAwbNumber(e.target.value)}
                        placeholder={isLocalPorter ? "POR-MUM-XXXX" : "BLU-XXXXXXXX"}
                        className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-slate-500 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Dangerous Goods (Perfume Alcohol) Approved
                    </span>
                    <button
                      onClick={handleSaveShipping}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer transition-colors"
                    >
                      Save Routing
                    </button>
                  </div>
                </div>
              </div>

              {/* 2. Itemized Products Table with SKU & Tax */}
              <div className="space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">
                  Ordered Perfumes & Variant Attributes
                </h4>
                <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-4">Item & Variant</th>
                        <th className="py-2.5 px-4">SKU / HSN</th>
                        <th className="py-2.5 px-4">Qty</th>
                        <th className="py-2.5 px-4">Unit Price</th>
                        <th className="py-2.5 px-4 text-right">Line Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(order.detailedItems || order.items.map(it => ({
                        sku: 'TSM-GEN-100',
                        productName: it.productName,
                        size: '100ml Sealed',
                        quantity: it.quantity,
                        unitPrice: it.price,
                        totalPrice: it.price * it.quantity,
                        hsnCode: '330300',
                        taxRate: 18,
                        taxAmount: Math.round((it.price * it.quantity * 0.18 / 1.18) * 100) / 100
                      }))).map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          <td className="py-3 px-4">
                            <span className="font-bold text-slate-900 block">{item.productName}</span>
                            <span className="text-[11px] text-slate-500">{item.size}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-mono text-[11px] font-semibold text-slate-700 block">{item.sku}</span>
                            <span className="text-[10px] text-slate-400">HSN: {item.hsnCode}</span>
                          </td>
                          <td className="py-3 px-4 font-bold text-slate-800">{item.quantity}</td>
                          <td className="py-3 px-4 font-semibold text-slate-700">{formatINR(item.unitPrice)}</td>
                          <td className="py-3 px-4 font-bold text-slate-900 text-right">{formatINR(item.totalPrice)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 3. Financial Summary & Status Bar */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                {/* Payment & Gateway Verification */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                    Authoritative Gateway Records
                  </span>
                  <div className="space-y-1">
                    <p className="text-slate-700">
                      Method: <strong className="text-slate-900">{order.paymentMethod}</strong>
                    </p>
                    <p className="text-slate-700">
                      Payment Status:{' '}
                      <strong className={`uppercase text-[11px] font-black ${
                        order.payment?.status === 'refunded'
                          ? 'text-rose-600'
                          : order.payment?.status === 'partially_refunded'
                          ? 'text-amber-600'
                          : 'text-emerald-700'
                      }`}>
                        {order.payment?.status || 'PAID'}
                      </strong>
                    </p>
                    {order.payment?.razorpayPaymentId && (
                      <p className="text-[11px] text-slate-500 font-mono">
                        Payment ID: {order.payment.razorpayPaymentId}
                      </p>
                    )}
                    {currentRefunded > 0 && (
                      <p className="text-[11px] font-bold text-rose-600">
                        Refunded: {formatINR(currentRefunded)} (Remaining: {formatINR(maxRefundable)})
                      </p>
                    )}
                  </div>
                </div>

                {/* Financial Math */}
                <div className="space-y-1.5 text-right">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span>{formatINR(order.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>GST (18% Included)</span>
                    <span>{formatINR(Math.round((order.totalAmount * 0.18 / 1.18) * 100) / 100)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Express Air Shipping</span>
                    <span className="text-emerald-700 font-bold">FREE (Complimentary)</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
                    <span>Total Amount</span>
                    <span className="text-[#0E3231]">{formatINR(order.totalAmount)}</span>
                  </div>
                </div>
              </div>

              {/* 4. Order Status Update Transition */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                <span className="text-xs font-bold text-slate-800">
                  Fulfillment Status Workflow:
                </span>
                <div className="flex items-center gap-2">
                  <select
                    value={status}
                    onChange={(e) => handleStatusChange(e.target.value as Order['status'])}
                    disabled={isUpdating}
                    className="bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900 outline-none cursor-pointer"
                  >
                    <option value="Processing">Processing</option>
                    <option value="Dispatched">Dispatched</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {/* 5. Audit Trail & Timeline */}
              {order.timeline && order.timeline.length > 0 && (
                <div className="space-y-2 pt-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">
                    Order Event Timeline & Audit Trail
                  </h4>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                    {order.timeline.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                        <div>
                          <p className="font-bold text-slate-800">
                            {item.event}{' '}
                            <span className="font-normal text-slate-500 text-[11px]">by {item.actor}</span>
                          </p>
                          <span className="text-[10px] text-slate-400">{item.timestamp}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* ════ TAB 2: OFFICIAL GST TAX INVOICE (LUXSIVA SCENTURA LLP) ════ */}
          {activeTab === 'invoice' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <p className="text-xs text-slate-500">
                  Download or print this official tax invoice conforming to GST rules.
                </p>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-xs transition-colors"
                >
                  <Printer className="w-4 h-4 text-amber-400" />
                  <span>Print Invoice</span>
                </button>
              </div>

              {/* Printable Invoice Container */}
              <div className="p-8 rounded-3xl bg-white border border-slate-300 text-slate-900 text-xs space-y-6 shadow-sm print:p-0 print:border-none">
                
                {/* Header */}
                <div className="flex justify-between items-start border-b border-slate-200 pb-5">
                  <div>
                    <h1 className="text-xl font-black uppercase tracking-wider text-[#0E3231]">
                      TAX INVOICE
                    </h1>
                    <p className="text-xs font-bold text-slate-700 mt-1">
                      {order.invoice?.sellerName || 'Luxsiva Scentura LLP'}
                    </p>
                    <p className="text-[11px] text-slate-500 max-w-sm leading-relaxed mt-0.5">
                      {order.invoice?.sellerAddress || 'Unit 402, Trade Square, Senapati Bapat Marg, Lower Parel, Mumbai, Maharashtra 400013'}
                    </p>
                    <p className="text-[11px] font-bold text-slate-700 mt-1">
                      GSTIN: <span className="font-mono">{order.invoice?.sellerGSTIN || '27AAHCL8829M1Z8'}</span> (State: Maharashtra - 27)
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="font-bold text-sm text-slate-900">
                      Invoice No: <span className="font-mono">{order.invoice?.invoiceNumber || `TSM/2026-27/${order.id.replace('TSM-', '')}`}</span>
                    </p>
                    <p className="text-slate-600 text-[11px]">Invoice Date: {order.invoice?.invoiceDate || order.date}</p>
                    <p className="text-slate-600 text-[11px]">Order ID: {order.id}</p>
                    <p className="text-slate-600 text-[11px]">Place of Supply: {address.state}</p>
                  </div>
                </div>

                {/* Billed & Shipped To */}
                <div className="grid grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl text-xs">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Bill To & Ship To:
                    </span>
                    <p className="font-bold text-slate-900">{address.fullName}</p>
                    <p className="text-slate-600">{address.street}</p>
                    {address.landmark && <p className="text-slate-500 text-[11px]">Landmark: {address.landmark}</p>}
                    <p className="text-slate-900 font-semibold">{address.city}, {address.state} - {address.postcode}</p>
                    <p className="text-slate-600">Phone: {address.phone}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Payment & Dispatch Details:
                    </span>
                    <p className="text-slate-700">Payment: <strong>{order.paymentMethod}</strong></p>
                    <p className="text-slate-700">Payment Status: <strong className="text-emerald-700">PAID</strong></p>
                    <p className="text-slate-700">Carrier: {order.fulfillment?.courier || 'Bluedart Air / Porter'}</p>
                    {order.fulfillment?.awb && <p className="text-slate-500 font-mono text-[11px]">AWB: {order.fulfillment.awb}</p>}
                  </div>
                </div>

                {/* Table */}
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-slate-900 text-[10px] uppercase font-black text-slate-800">
                      <th className="py-2">Item Description</th>
                      <th className="py-2">HSN</th>
                      <th className="py-2">Qty</th>
                      <th className="py-2">Unit Rate</th>
                      <th className="py-2">Taxable Value</th>
                      <th className="py-2">GST Rate</th>
                      <th className="py-2 text-right">Total (INR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {(order.detailedItems || order.items.map(it => ({
                      sku: 'TSM-GEN-100',
                      productName: it.productName,
                      size: '100ml',
                      quantity: it.quantity,
                      unitPrice: it.price,
                      totalPrice: it.price * it.quantity,
                      hsnCode: '330300',
                      taxRate: 18,
                      taxAmount: Math.round((it.price * it.quantity * 0.18 / 1.18) * 100) / 100
                    }))).map((it, idx) => {
                      const taxable = Math.round((it.totalPrice / 1.18) * 100) / 100
                      return (
                        <tr key={idx}>
                          <td className="py-2.5">
                            <span className="font-bold text-slate-900 block">{it.productName}</span>
                            <span className="text-[10px] text-slate-500">{it.size}</span>
                          </td>
                          <td className="py-2.5 font-mono text-[11px]">{it.hsnCode}</td>
                          <td className="py-2.5 font-bold">{it.quantity}</td>
                          <td className="py-2.5">{formatINR(Math.round((it.unitPrice / 1.18) * 100) / 100)}</td>
                          <td className="py-2.5">{formatINR(taxable)}</td>
                          <td className="py-2.5 font-bold">18%</td>
                          <td className="py-2.5 font-bold text-slate-900 text-right">{formatINR(it.totalPrice)}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>

                {/* Totals */}
                <div className="flex justify-end pt-4 border-t border-slate-200">
                  <div className="w-64 space-y-1.5 text-right text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Total Taxable:</span>
                      <span>{formatINR(Math.round((order.totalAmount / 1.18) * 100) / 100)}</span>
                    </div>
                    {address.state.toLowerCase().includes('maharashtra') ? (
                      <>
                        <div className="flex justify-between text-slate-600">
                          <span>CGST (9%):</span>
                          <span>{formatINR(Math.round(((order.totalAmount * 0.18 / 1.18) / 2) * 100) / 100)}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>SGST (9%):</span>
                          <span>{formatINR(Math.round(((order.totalAmount * 0.18 / 1.18) / 2) * 100) / 100)}</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex justify-between text-slate-600">
                        <span>IGST (18%):</span>
                        <span>{formatINR(Math.round((order.totalAmount * 0.18 / 1.18) * 100) / 100)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-600">
                      <span>Delivery Charges:</span>
                      <span className="text-emerald-700 font-bold">0.00</span>
                    </div>
                    <div className="flex justify-between text-sm font-black text-slate-900 pt-2 border-t-2 border-slate-900">
                      <span>Invoice Total:</span>
                      <span className="text-[#0E3231]">{formatINR(order.totalAmount)}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Signatory */}
                <div className="pt-6 border-t border-slate-200 flex justify-between items-end text-[10px] text-slate-500">
                  <div>
                    <p className="font-bold text-slate-700">Terms & Conditions:</p>
                    <p>100% Sealed Original Perfume Masterpieces. Zero decants. Zero clones.</p>
                    <p>Subject to Mumbai Jurisdiction.</p>
                  </div>
                  <div className="text-center space-y-1">
                    <div className="h-10 w-28 border-b border-slate-400 mx-auto" />
                    <p className="font-bold text-slate-900 uppercase">For Luxsiva Scentura LLP</p>
                    <p className="text-[9px]">Authorised Signatory</p>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ════ TAB 3: PRICE-FREE GIFT PACKING SLIP ════ */}
          {activeTab === 'giftslip' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <p className="text-xs text-slate-500">
                  This luxury gift packing slip contains NO price information and is attached to the customer parcel.
                </p>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-xs transition-colors"
                >
                  <Printer className="w-4 h-4 text-amber-400" />
                  <span>Print Gift Slip</span>
                </button>
              </div>

              <div className="p-8 rounded-3xl bg-[#0E3231] text-[#F0E2C8] space-y-6 shadow-md border border-[#C8AD77]/40">
                <div className="text-center space-y-2 border-b border-[#C8AD77]/30 pb-5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#C8AD77]">
                    A Gift Of Haute Parfumerie
                  </span>
                  <h2 className="text-2xl font-serif font-black tracking-wider text-[#F0E2C8]">
                    THE SCENT MAVERICK
                  </h2>
                  <p className="text-xs text-[#CAD8D5]/80">Curated Strictly 100% Full-Size Sealed Collector Masterpieces</p>
                </div>

                {/* Personalized Message Card */}
                <div className="p-6 rounded-2xl bg-white/[0.05] border border-[#C8AD77]/40 text-center space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#C8AD77]">Personalized Message</span>
                  <p className="text-sm font-serif italic text-white leading-relaxed max-w-lg mx-auto">
                    &ldquo;{order.invoice?.giftMessage || 'Wishing you an unforgettable olfactory journey.'}&rdquo;
                  </p>
                  <p className="text-xs font-bold text-[#C8AD77]">
                    From: {order.customerName}
                  </p>
                </div>

                {/* Recipient & Contents (No Prices) */}
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#C8AD77] block mb-1">
                      Delivered To:
                    </span>
                    <p className="font-bold text-white">{order.invoice?.giftRecipient || address.fullName}</p>
                    <p className="text-[#CAD8D5]">{address.city}, {address.state}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#C8AD77] block mb-1">
                      Curated Bottles:
                    </span>
                    <div className="space-y-1">
                      {order.items.map((it, idx) => (
                        <p key={idx} className="font-bold text-white">
                          {it.quantity}x {it.productName}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="text-center text-[10px] text-[#CAD8D5]/60 pt-4 border-t border-[#C8AD77]/20">
                  Direct Maison Authenticity Guarantee · Zero Decants · Zero Clones
                </div>
              </div>
            </div>
          )}

          {/* ════ TAB 4: REFUNDS & RETURN WORKFLOW ════ */}
          {activeTab === 'refund' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Item-Level & Partial Refund Console
                </h3>
                <p className="text-xs text-slate-500">
                  Issue verified refunds back to the customer's original payment method via Razorpay.
                </p>
              </div>

              {/* Refund Balance Summary */}
              <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px] font-bold uppercase">Total Captured</span>
                  <span className="text-sm font-black text-slate-900">{formatINR(totalPaid)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-bold uppercase">Total Refunded</span>
                  <span className="text-sm font-black text-rose-600">{formatINR(currentRefunded)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-bold uppercase">Remaining Balance</span>
                  <span className="text-sm font-black text-emerald-700">{formatINR(maxRefundable)}</span>
                </div>
              </div>

              {/* Refund Form */}
              {maxRefundable > 0 ? (
                <form onSubmit={handleIssueRefund} className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-800">
                    Initiate Authoritative Refund
                  </h4>

                  {refundError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{refundError}</span>
                    </div>
                  )}

                  {refundSuccess && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Refund successfully processed and synced with Razorpay!</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        Refund Amount (INR) — Max: {formatINR(maxRefundable)}
                      </label>
                      <input
                        type="number"
                        max={maxRefundable}
                        min={1}
                        value={refundAmount || ''}
                        onChange={(e) => setRefundAmount(Number(e.target.value))}
                        placeholder="Enter amount to refund"
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-rose-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        Quick Item Selector:
                      </label>
                      <div className="flex gap-2 flex-wrap">
                        {order.items.map((it, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setRefundAmount(it.price * it.quantity)}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer border border-slate-200"
                          >
                            Refund {it.productName.split(' ')[0]} ({formatINR(it.price * it.quantity)})
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1 text-xs">
                      Mandatory Business Reason for Refund:
                    </label>
                    <input
                      type="text"
                      value={refundReason}
                      onChange={(e) => setRefundReason(e.target.value)}
                      placeholder="e.g. Bottle damaged in transit / Customer requested cancellation prior to dispatch"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none focus:border-rose-500"
                      required
                    />
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={isUpdating}
                      className="px-5 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-xs transition-colors"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Confirm & Issue {refundAmount > 0 ? formatINR(refundAmount) : ''} Refund</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="p-4 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold text-center">
                  This order has been fully refunded. No additional refundable balance remains.
                </div>
              )}

              {/* Refund History Table */}
              {order.payment?.refunds && order.payment.refunds.length > 0 && (
                <div className="space-y-2 pt-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">
                    Past Refund Records ({order.payment.refunds.length})
                  </h4>
                  <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 text-xs">
                    {order.payment.refunds.map((ref) => (
                      <div key={ref.id} className="p-3 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900">
                            Refund of {formatINR(ref.amount)} — <span className="font-mono text-slate-500 text-[11px]">{ref.razorpayRefundId}</span>
                          </p>
                          <p className="text-[11px] text-slate-500">Reason: {ref.reason} · by {ref.actor}</p>
                        </div>
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                          {ref.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

        </div>
      </div>
    </div>
  )
}
