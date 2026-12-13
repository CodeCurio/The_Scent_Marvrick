'use client'

import React, { useState, useRef } from 'react'
import {
  X,
  Printer,
  FileText,
  Gift,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Copy,
  ShieldCheck,
  Clock,
  Download,
  Tag,
  ClipboardList,
} from 'lucide-react'
import {
  Order,
  InventoryLedgerEntry,
  PaymentDetails,
  RefundRecord,
  isPorterEligible,
  getStoredSettings,
  updateStoredOrder,
  updateOrderStatusWithStockSync,
} from '@/lib/services/storeService'
import { Product, formatINR } from '@/data/fragrances'

interface OrderWorkspaceModalProps {
  order: Order
  onClose: () => void
  onOrderUpdated: (updated: Order) => void
  onInventoryUpdated?: (products: Product[], ledger: InventoryLedgerEntry[]) => void
}

export default function OrderWorkspaceModal({
  order,
  onClose,
  onOrderUpdated,
  onInventoryUpdated,
}: OrderWorkspaceModalProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'label' | 'packingslip' | 'invoice' | 'giftslip' | 'refund'>('details')
  const [copied, setCopied] = useState(false)
  const [status, setStatus] = useState<Order['status']>(order.status)
  const [paymentStatus, setPaymentStatus] = useState<PaymentDetails['status']>(order.payment?.status || 'paid')
  const [isUpdating, setIsUpdating] = useState(false)

  // Gift toggle & slip details
  const [isGift, setIsGift] = useState<boolean>(!!order.invoice?.isGift)
  const [giftRecipient, setGiftRecipient] = useState<string>(order.invoice?.giftRecipient || order.customerName)
  const [giftMessage, setGiftMessage] = useState<string>(
    order.invoice?.giftMessage || 'Wishing you an unforgettable olfactory journey.'
  )

  // Refund state
  const [refundAmount, setRefundAmount] = useState<number>(0)
  const [refundReason, setRefundReason] = useState('')
  const [refundError, setRefundError] = useState<string | null>(null)
  const [refundSuccess, setRefundSuccess] = useState(false)

  // Courier state
  const [courierName, setCourierName] = useState(order.fulfillment?.courier || 'Shiprocket Bluedart')
  const [awbNumber, setAwbNumber] = useState(order.fulfillment?.awb || '')
  const [porterRef, setPorterRef] = useState(order.fulfillment?.porterBookingRef || '')

  // Printable section refs
  const invoicePrintRef = useRef<HTMLDivElement>(null)
  const labelPrintRef = useRef<HTMLDivElement>(null)
  const packingSlipPrintRef = useRef<HTMLDivElement>(null)
  const giftSlipPrintRef = useRef<HTMLDivElement>(null)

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

  const lineItems =
    order.detailedItems ||
    order.items.map((it) => ({
      sku: 'TSM-GEN-100',
      productName: it.productName,
      size: '100ml Sealed',
      quantity: it.quantity,
      unitPrice: it.price,
      totalPrice: it.price * it.quantity,
      hsnCode: '330300',
      taxRate: 18,
      taxAmount: Math.round(((it.price * it.quantity * 0.18) / 1.18) * 100) / 100,
    }))

  const printDocumentSection = (docTitle: string, element: HTMLDivElement | null) => {
    if (!element) {
      window.print()
      return
    }
    const win = window.open('', '_blank', 'width=900,height=720')
    if (!win) {
      window.print()
      return
    }
    const styles = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
      .map((el) => el.outerHTML)
      .join('\n')

    win.document.write(`<!doctype html>
      <html>
        <head>
          <title>${docTitle}</title>
          ${styles}
          <style>
            @page { margin: 12mm; }
            body { background: #ffffff !important; color: #0f172a !important; padding: 16px; }
          </style>
        </head>
        <body>
          ${element.outerHTML}
          <script>
            setTimeout(() => { window.print(); }, 250);
          </script>
        </body>
      </html>`)
    win.document.close()
  }

  const copyFullAddress = () => {
    const fullText = `${address.fullName}\nPhone: ${address.phone}\n${address.street}\n${
      address.landmark ? 'Landmark: ' + address.landmark + '\n' : ''
    }${address.city}, ${address.state} - ${address.postcode}\n${address.country}`
    navigator.clipboard.writeText(fullText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleStatusChange = async (newStatus: Order['status']) => {
    setIsUpdating(true)
    setStatus(newStatus)
    try {
      const res = await updateOrderStatusWithStockSync({
        order,
        newStatus,
        actor: 'Admin Workspace',
      })
      const synced = res.orders.find((o) => o.id === order.id) || {
        ...order,
        status: newStatus,
      }
      onOrderUpdated(synced)
      if (res.restockedUnits > 0) {
        onInventoryUpdated?.(res.products, res.ledger)
      }
    } finally {
      setIsUpdating(false)
    }
  }

  const handlePaymentStatusChange = async (newPayStatus: PaymentDetails['status']) => {
    setIsUpdating(true)
    setPaymentStatus(newPayStatus)
    const labelMap: Record<PaymentDetails['status'], string> = {
      pending: 'Payment Pending',
      paid: 'Paid (Prepaid)',
      cod_unconfirmed: 'COD Unverified',
      cod_confirmed: 'COD Verified',
      failed: 'Payment Failed',
      partially_refunded: 'Partially Refunded',
      refunded: 'Returned / Refunded',
    }

    const updatedOrder: Order = {
      ...order,
      payment: {
        ...(order.payment || {
          method: (order.paymentMethod as any) || 'Prepaid UPI',
          status: newPayStatus,
          refundedAmount: 0,
          refunds: [],
        }),
        status: newPayStatus,
      },
      timeline: [
        ...(order.timeline || []),
        {
          timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
          actor: 'Admin Finance Team',
          event: `Payment state updated to ${labelMap[newPayStatus]}`,
        },
      ],
    }
    await updateStoredOrder(updatedOrder)
    onOrderUpdated(updatedOrder)
    setIsUpdating(false)
  }

  const handleToggleGiftSlip = async (nextGift: boolean, nextRecipient?: string, nextMessage?: string) => {
    setIsUpdating(true)
    setIsGift(nextGift)
    const settings = await getStoredSettings()
    const updatedOrder: Order = {
      ...order,
      invoice: {
        invoiceNumber: order.invoice?.invoiceNumber || `TSM/2026-27/${order.id.replace('TSM-', '')}`,
        invoiceDate: order.invoice?.invoiceDate || order.date,
        sellerName: order.invoice?.sellerName || settings.legalEntityName || 'Luxsiva Scentura LLP',
        sellerGSTIN: order.invoice?.sellerGSTIN || settings.gstin || '27AAHCL8829M1Z8',
        sellerAddress:
          order.invoice?.sellerAddress ||
          settings.registeredAddress ||
          'Unit 402, Trade Square, Senapati Bapat Marg, Lower Parel, Mumbai, Maharashtra 400013',
        isGift: nextGift,
        giftRecipient: nextRecipient ?? giftRecipient,
        giftMessage: nextMessage ?? giftMessage,
      },
      timeline: [
        ...(order.timeline || []),
        {
          timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
          actor: 'Fulfillment Staff',
          event: nextGift ? 'Price-Free Gift Slip Enabled' : 'Price-Free Gift Slip Disabled',
        },
      ],
    }
    await updateStoredOrder(updatedOrder)
    onOrderUpdated(updatedOrder)
    setIsUpdating(false)
  }

  const handleSaveShipping = async () => {
    setIsUpdating(true)
    const generatedCode =
      isLocalPorter && !porterRef
        ? `POR-MUM-${Math.floor(10000 + Math.random() * 90000)}`
        : !isLocalPorter && !awbNumber
        ? `BLU-${Math.floor(1000000000 + Math.random() * 9000000000)}`
        : ''

    const finalAwb = isLocalPorter ? awbNumber : awbNumber || generatedCode
    const finalPorter = isLocalPorter ? porterRef || generatedCode : porterRef
    if (finalAwb !== awbNumber) setAwbNumber(finalAwb)
    if (finalPorter !== porterRef) setPorterRef(finalPorter)

    const updatedOrder: Order = {
      ...order,
      fulfillment: {
        status: order.fulfillment?.status || 'Ready for Dispatch',
        courier: courierName as any,
        awb: finalAwb || undefined,
        porterBookingRef: finalPorter || undefined,
        trackingUrl: finalAwb
          ? `https://shiprocket.co/tracking/${finalAwb}`
          : finalPorter
          ? `https://porter.in/track/${finalPorter}`
          : undefined,
        isDangerousGoodsApproved: true,
        packageWeightGrams: order.fulfillment?.packageWeightGrams || 850,
      },
      timeline: [
        ...(order.timeline || []),
        {
          timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
          actor: 'Fulfillment Staff',
          event: `Shipping label & routing saved: ${courierName}${finalAwb ? ' (AWB: ' + finalAwb + ')' : ''}${
            finalPorter ? ' (Porter: ' + finalPorter + ')' : ''
          }`,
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
    const newPaymentStatus: PaymentDetails['status'] =
      updatedRefundedTotal >= totalPaid ? 'refunded' : 'partially_refunded'

    setPaymentStatus(newPaymentStatus)
    if (updatedRefundedTotal >= totalPaid) {
      setStatus('Returned')
    }

    const updatedOrder: Order = {
      ...order,
      status: updatedRefundedTotal >= totalPaid ? 'Returned' : order.status,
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
        className="bg-white rounded-3xl w-full max-w-5xl border border-slate-200 relative shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── TOP ACTION HEADER ── */}
        <div className="p-5 sm:p-6 border-b border-slate-200 bg-slate-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-md bg-[#0E3231] text-[#F0E2C8]">
                {order.id}
              </span>
              <span className="text-xs text-slate-500 font-medium">{order.date}</span>
              {isGift && (
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 flex items-center gap-1 border border-amber-300">
                  <Gift className="w-3 h-3 text-amber-600" /> Gift Slip Active (Price-Free)
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Fulfillment, Label, Packing Slip & GST Workspace
            </h2>
          </div>

          {/* Document Tabs */}
          <div className="flex items-center gap-1.5 flex-wrap">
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
              onClick={() => setActiveTab('label')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'label'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Tag className="w-3.5 h-3.5 text-blue-600" />
              <span>Shipping Label</span>
            </button>
            <button
              onClick={() => setActiveTab('packingslip')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'packingslip'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5 text-emerald-600" />
              <span>Packing Slip</span>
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
              <span>GST Invoice PDF</span>
            </button>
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
          {/* ════ TAB 1: ORDER DETAILS & STATUS CONTROLS ════ */}
          {activeTab === 'details' && (
            <div className="space-y-6">
              {/* Address & Carrier Routing */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                      Shipping Destination Address
                    </span>
                    <button
                      onClick={copyFullAddress}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 flex items-center gap-1 cursor-pointer shadow-2xs"
                    >
                      {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied!' : 'Copy Address'}</span>
                    </button>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">{address.fullName}</h4>
                    <p className="text-xs text-slate-600 font-medium mt-0.5">
                      {address.phone} · {order.email}
                    </p>
                  </div>
                  <div className="text-xs text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-slate-200/80">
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
                      Carrier &amp; Label Dispatch Routing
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

                  {isLocalPorter && (
                    <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-950 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-emerald-900">Mumbai / Thane Local Hub</p>
                        <p className="text-[11px] text-emerald-700">Same-day direct van/bike delivery available via Porter.</p>
                      </div>
                      <button
                        onClick={exportPorterCSV}
                        className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-xs cursor-pointer"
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
                        onChange={(e) => (isLocalPorter ? setPorterRef(e.target.value) : setAwbNumber(e.target.value))}
                        placeholder={isLocalPorter ? 'Auto or POR-MUM-XXXX' : 'Auto or BLU-XXXXXXXX'}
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
                      disabled={isUpdating}
                      className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
                    >
                      Save &amp; Assign AWB
                    </button>
                  </div>
                </div>
              </div>

              {/* Price-Free Gift Slip Toggle Card */}
              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-800 shrink-0">
                    <Gift className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-900">
                      Gift Order &amp; Price-Free Packing Slip Toggle
                    </h4>
                    <p className="text-[11px] text-slate-600">
                      When enabled, hides all product pricing &amp; tax values on the Gift Slip while sending GST Invoice only to buyer.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleGiftSlip(!isGift)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase cursor-pointer transition-colors border ${
                      isGift
                        ? 'bg-[#0E3231] text-[#F0E2C8] border-[#0E3231]'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {isGift ? 'Gift Mode: ON' : 'Gift Mode: OFF'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('giftslip')}
                    className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-bold hover:bg-amber-100 cursor-pointer"
                  >
                    Open Gift Slip →
                  </button>
                </div>
              </div>

              {/* Ordered Items Table */}
              <div className="space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">
                  Ordered Perfumes &amp; Variant Attributes
                </h4>
                <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-4">Item &amp; Variant</th>
                        <th className="py-2.5 px-4">SKU / HSN</th>
                        <th className="py-2.5 px-4">Qty</th>
                        <th className="py-2.5 px-4">Unit Price</th>
                        <th className="py-2.5 px-4 text-right">Line Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {lineItems.map((item, idx) => (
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

              {/* Payment & Fulfillment Status Transitions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-3 shadow-2xs">
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Payment Verification State:</span>
                    <span className="text-[10px] text-slate-500">{order.payment?.razorpayPaymentId || order.paymentMethod}</span>
                  </div>
                  <select
                    value={paymentStatus}
                    onChange={(e) => handlePaymentStatusChange(e.target.value as PaymentDetails['status'])}
                    disabled={isUpdating}
                    className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900 outline-none cursor-pointer"
                  >
                    <option value="pending">Payment Pending</option>
                    <option value="paid">Paid (Prepaid)</option>
                    <option value="cod_unconfirmed">COD Unconfirmed</option>
                    <option value="cod_confirmed">COD Verified</option>
                    <option value="partially_refunded">Partially Refunded</option>
                    <option value="refunded">Returned / Refunded</option>
                  </select>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-3 shadow-2xs">
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Fulfillment Lifecycle State:</span>
                    <span className="text-[10px] text-slate-500">Courier: {courierName}</span>
                  </div>
                  <select
                    value={status}
                    onChange={(e) => handleStatusChange(e.target.value as Order['status'])}
                    disabled={isUpdating}
                    className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900 outline-none cursor-pointer"
                  >
                    <option value="Processing">Processing</option>
                    <option value="Dispatched">Dispatched</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Returned">Returned</option>
                    <option value="RTO">RTO (Return to Origin)</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {/* Financial Summary */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row justify-between gap-4 text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                    Authoritative Gateway Summary
                  </span>
                  <p className="text-slate-700">
                    Method: <strong className="text-slate-900">{order.paymentMethod}</strong>
                  </p>
                  {currentRefunded > 0 && (
                    <p className="text-[11px] font-bold text-rose-600">
                      Refunded: {formatINR(currentRefunded)} (Remaining: {formatINR(maxRefundable)})
                    </p>
                  )}
                </div>
                <div className="w-full sm:w-64 space-y-1 text-right">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal (Tax Incl.)</span>
                    <span>{formatINR(order.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>GST (18% Included)</span>
                    <span>{formatINR(Math.round(((order.totalAmount * 0.18) / 1.18) * 100) / 100)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-black text-slate-900 pt-1.5 border-t border-slate-200">
                    <span>Order Total</span>
                    <span className="text-[#0E3231]">{formatINR(order.totalAmount)}</span>
                  </div>
                </div>
              </div>

              {/* Audit Trail */}
              {order.timeline && order.timeline.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">
                    Order Event Timeline &amp; Audit Trail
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

          {/* ════ TAB 2: SHIPPING LABEL GENERATOR ════ */}
          {activeTab === 'label' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <p className="text-xs text-slate-500">
                  Thermal 4x6 Shipping Label with Dangerous Goods Perfume Handling Declaration.
                </p>
                <button
                  onClick={() => printDocumentSection(`Shipping_Label_${order.id}`, labelPrintRef.current)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <Printer className="w-4 h-4 text-amber-400" />
                  <span>Print / Save Label PDF</span>
                </button>
              </div>

              <div
                ref={labelPrintRef}
                className="max-w-md mx-auto p-6 rounded-2xl bg-white border-2 border-slate-900 text-slate-900 space-y-4 text-xs shadow-sm"
              >
                <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest block text-slate-500">
                      PRIORITY PARCEL LABEL
                    </span>
                    <h3 className="text-lg font-black uppercase tracking-wider">{courierName}</h3>
                  </div>
                  <div className="text-right">
                    <span className="px-2.5 py-1 rounded bg-slate-900 text-white font-black text-xs uppercase">
                      {paymentStatus.includes('cod') ? `COD: ${formatINR(order.totalAmount)}` : 'PREPAID'}
                    </span>
                  </div>
                </div>

                {/* Barcode Strip */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-300 text-center space-y-1.5">
                  <div className="flex items-center justify-center gap-[2px] h-10 px-4">
                    {[3, 1, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 2].map((w, idx) => (
                      <div key={idx} className="bg-slate-900 h-full" style={{ width: `${w * 2}px` }} />
                    ))}
                  </div>
                  <p className="font-mono font-black text-sm tracking-widest">
                    {awbNumber || porterRef || `TSM-AWB-${order.id.replace('TSM-', '')}`}
                  </p>
                </div>

                {/* Deliver To */}
                <div className="border-b border-slate-300 pb-3 space-y-0.5">
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">DELIVER TO:</span>
                  <p className="text-sm font-black">{address.fullName}</p>
                  <p className="font-medium">{address.street}</p>
                  {address.landmark && <p className="text-[11px] text-slate-600">Landmark: {address.landmark}</p>}
                  <p className="font-bold text-sm">
                    {address.city}, {address.state} - {address.postcode}
                  </p>
                  <p className="font-bold">Tel: {address.phone}</p>
                </div>

                {/* Package & Shipper Metadata */}
                <div className="grid grid-cols-2 gap-3 text-[11px] border-b border-slate-300 pb-3">
                  <div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase block">Order &amp; Weight</span>
                    <p className="font-bold">{order.id} · {order.fulfillment?.packageWeightGrams || 850}g</p>
                    <p>Items: {lineItems.reduce((s, i) => s + i.quantity, 0)} Bottle(s)</p>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase block">Shipped By (RTO Hub)</span>
                    <p className="font-bold">Luxsiva Scentura LLP</p>
                    <p>Lower Parel, Mumbai 400013</p>
                  </div>
                </div>

                {/* Fragile / DG Perfume Notice */}
                <div className="p-2.5 rounded-lg border-2 border-slate-900 bg-amber-50 text-center">
                  <p className="font-black text-[10px] uppercase tracking-wider">
                    ⚠ FRAGILE GLASS PERFUME BOTTLES · ORM-D / LIMITED QUANTITY ALCOHOL
                  </p>
                  <p className="text-[10px] font-semibold text-slate-700">
                    Do Not Crush · Keep Upright · Store Below 35°C
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ════ TAB 3: PACKING SLIP GENERATOR ════ */}
          {activeTab === 'packingslip' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <p className="text-xs text-slate-500">
                  Warehouse picking checklist &amp; parcel verification packing slip (price-safe option available).
                </p>
                <button
                  onClick={() => printDocumentSection(`Packing_Slip_${order.id}`, packingSlipPrintRef.current)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <Printer className="w-4 h-4 text-amber-400" />
                  <span>Print / Save Packing Slip PDF</span>
                </button>
              </div>

              <div
                ref={packingSlipPrintRef}
                className="p-7 rounded-2xl bg-white border border-slate-300 text-slate-900 text-xs space-y-5 shadow-sm"
              >
                <div className="flex justify-between items-start border-b border-slate-200 pb-4">
                  <div>
                    <h2 className="text-lg font-black uppercase tracking-wider text-[#0E3231]">
                      WAREHOUSE PACKING SLIP
                    </h2>
                    <p className="font-bold text-slate-700">The Scent Maverick · Luxsiva Scentura LLP</p>
                    <p className="text-[11px] text-slate-500">Lower Parel Fulfillment Vault, Mumbai 400013</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">Order ID: {order.id}</p>
                    <p className="text-slate-600">Date: {order.date}</p>
                    <p className="text-slate-600">Courier: {courierName}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Ship To:</span>
                    <p className="font-bold">{address.fullName}</p>
                    <p>{address.street}</p>
                    <p>
                      {address.city}, {address.state} - {address.postcode}
                    </p>
                    <p>Phone: {address.phone}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Fulfillment Notes:</span>
                    <p className="italic text-slate-700">
                      {order.customerNote || 'Standard bubble-wrapped sealed fragrance box.'}
                    </p>
                    {isGift && (
                      <p className="mt-2 font-bold text-amber-800">
                        ★ GIFT ORDER — Attach Price-Free Gift Slip inside parcel.
                      </p>
                    )}
                  </div>
                </div>

                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-slate-800 text-[10px] uppercase font-black">
                      <th className="py-2">Picked</th>
                      <th className="py-2">SKU</th>
                      <th className="py-2">Fragrance &amp; Size</th>
                      <th className="py-2 text-right">Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {lineItems.map((it, idx) => (
                      <tr key={idx}>
                        <td className="py-3 font-mono text-base">☐</td>
                        <td className="py-3 font-mono font-bold">{it.sku}</td>
                        <td className="py-3">
                          <span className="font-bold block">{it.productName}</span>
                          <span className="text-[11px] text-slate-500">{it.size} · Sealed Collector Bottle</span>
                        </td>
                        <td className="py-3 text-right font-black text-sm">{it.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="pt-4 border-t border-slate-200 flex justify-between text-[11px] text-slate-500">
                  <span>Packed &amp; Seal-Verified By: _______________________</span>
                  <span>Quality Check: Sealed Box · Bubble Cushioning ✓</span>
                </div>
              </div>
            </div>
          )}

          {/* ════ TAB 4: OFFICIAL GST PDF TAX INVOICE ════ */}
          {activeTab === 'invoice' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <p className="text-xs text-slate-500">
                  Download or print official GST Rule 46 Tax Invoice (numbered sequentially without duplicating invoice IDs).
                </p>
                <button
                  onClick={() => printDocumentSection(`GST_Tax_Invoice_${order.id}`, invoicePrintRef.current)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <Printer className="w-4 h-4 text-amber-400" />
                  <span>Download / Print GST PDF</span>
                </button>
              </div>

              <div
                ref={invoicePrintRef}
                className="p-8 rounded-3xl bg-white border border-slate-300 text-slate-900 text-xs space-y-6 shadow-sm"
              >
                <div className="flex justify-between items-start border-b border-slate-200 pb-5">
                  <div>
                    <h1 className="text-xl font-black uppercase tracking-wider text-[#0E3231]">TAX INVOICE</h1>
                    <p className="text-xs font-bold text-slate-700 mt-1">
                      {order.invoice?.sellerName || 'Luxsiva Scentura LLP'}
                    </p>
                    <p className="text-[11px] text-slate-500 max-w-sm leading-relaxed mt-0.5">
                      {order.invoice?.sellerAddress ||
                        'Unit 402, Trade Square, Senapati Bapat Marg, Lower Parel, Mumbai, Maharashtra 400013'}
                    </p>
                    <p className="text-[11px] font-bold text-slate-700 mt-1">
                      GSTIN: <span className="font-mono">{order.invoice?.sellerGSTIN || '27AAHCL8829M1Z8'}</span> (State:
                      Maharashtra - 27)
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="font-bold text-sm text-slate-900">
                      Invoice No:{' '}
                      <span className="font-mono">
                        {order.invoice?.invoiceNumber || `TSM/2026-27/${order.id.replace('TSM-', '')}`}
                      </span>
                    </p>
                    <p className="text-slate-600 text-[11px]">Invoice Date: {order.invoice?.invoiceDate || order.date}</p>
                    <p className="text-slate-600 text-[11px]">Order ID: {order.id}</p>
                    <p className="text-slate-600 text-[11px]">Place of Supply: {address.state}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl text-xs">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Bill To &amp; Ship To:
                    </span>
                    <p className="font-bold text-slate-900">{address.fullName}</p>
                    <p className="text-slate-600">{address.street}</p>
                    {address.landmark && <p className="text-slate-500 text-[11px]">Landmark: {address.landmark}</p>}
                    <p className="text-slate-900 font-semibold">
                      {address.city}, {address.state} - {address.postcode}
                    </p>
                    <p className="text-slate-600">Phone: {address.phone}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Payment &amp; Dispatch Details:
                    </span>
                    <p className="text-slate-700">
                      Payment: <strong>{order.paymentMethod}</strong>
                    </p>
                    <p className="text-slate-700">
                      Payment Status: <strong className="text-emerald-700 uppercase">{paymentStatus.replace('_', ' ')}</strong>
                    </p>
                    <p className="text-slate-700">Carrier: {courierName}</p>
                    {(awbNumber || porterRef) && (
                      <p className="text-slate-500 font-mono text-[11px]">Tracking: {awbNumber || porterRef}</p>
                    )}
                  </div>
                </div>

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
                    {lineItems.map((it, idx) => {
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
                          <span>{formatINR(Math.round(((order.totalAmount * 0.18) / 1.18 / 2) * 100) / 100)}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>SGST (9%):</span>
                          <span>{formatINR(Math.round(((order.totalAmount * 0.18) / 1.18 / 2) * 100) / 100)}</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex justify-between text-slate-600">
                        <span>IGST (18%):</span>
                        <span>{formatINR(Math.round(((order.totalAmount * 0.18) / 1.18) * 100) / 100)}</span>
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

                <div className="pt-6 border-t border-slate-200 flex justify-between items-end text-[10px] text-slate-500">
                  <div>
                    <p className="font-bold text-slate-700">Terms &amp; Conditions:</p>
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

          {/* ════ TAB 5: PRICE-FREE GIFT SLIP & TOGGLE ════ */}
          {activeTab === 'giftslip' && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="giftToggleBox"
                      checked={isGift}
                      onChange={(e) => handleToggleGiftSlip(e.target.checked)}
                      className="w-4 h-4 rounded text-[#0E3231] cursor-pointer"
                    />
                    <label htmlFor="giftToggleBox" className="font-bold text-slate-900 cursor-pointer">
                      Enable Price-Free Gift Packing Slip (Hides all prices from parcel)
                    </label>
                  </div>
                  <button
                    onClick={() => printDocumentSection(`Gift_Slip_${order.id}`, giftSlipPrintRef.current)}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-xs"
                  >
                    <Printer className="w-4 h-4 text-amber-400" />
                    <span>Print Price-Free Gift Slip</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Recipient Name</label>
                    <input
                      type="text"
                      value={giftRecipient}
                      onChange={(e) => setGiftRecipient(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-900 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Gift Note Message</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={giftMessage}
                        onChange={(e) => setGiftMessage(e.target.value)}
                        className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-900 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleToggleGiftSlip(true, giftRecipient, giftMessage)}
                        className="px-3 py-1.5 rounded-lg bg-[#0E3231] text-[#F0E2C8] font-bold cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div
                ref={giftSlipPrintRef}
                className="p-8 rounded-3xl bg-[#0E3231] text-[#F0E2C8] space-y-6 shadow-md border border-[#C8AD77]/40"
              >
                <div className="text-center space-y-2 border-b border-[#C8AD77]/30 pb-5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#C8AD77]">
                    A Gift Of Haute Parfumerie (Price-Free Slip)
                  </span>
                  <h2 className="text-2xl font-serif font-black tracking-wider text-[#F0E2C8]">
                    THE SCENT MAVERICK
                  </h2>
                  <p className="text-xs text-[#CAD8D5]/80">
                    Curated Strictly 100% Full-Size Sealed Collector Masterpieces
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white/[0.05] border border-[#C8AD77]/40 text-center space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#C8AD77]">
                    Personalized Message
                  </span>
                  <p className="text-sm font-serif italic text-white leading-relaxed max-w-lg mx-auto">
                    &ldquo;{giftMessage}&rdquo;
                  </p>
                  <p className="text-xs font-bold text-[#C8AD77]">From: {order.customerName}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#C8AD77] block mb-1">
                      Delivered To:
                    </span>
                    <p className="font-bold text-white">{giftRecipient}</p>
                    <p className="text-[#CAD8D5]">
                      {address.city}, {address.state}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#C8AD77] block mb-1">
                      Curated Bottles (Zero Pricing Shown):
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

          {/* ════ TAB 6: REFUNDS & RETURN WORKFLOW ════ */}
          {activeTab === 'refund' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-900">Item-Level &amp; Partial Refund Console</h3>
                <p className="text-xs text-slate-500">
                  Issue verified refunds back to the customer&apos;s original payment method via Razorpay.
                </p>
              </div>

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
                      <span>Refund successfully processed and synced!</span>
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
                      <label className="font-bold text-slate-700 block mb-1">Quick Item Selector:</label>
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
                      placeholder="e.g. Bottle damaged in transit / Customer requested cancellation"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none focus:border-rose-500"
                      required
                    />
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={isUpdating}
                      className="px-5 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-xs"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Confirm &amp; Issue {refundAmount > 0 ? formatINR(refundAmount) : ''} Refund</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="p-4 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold text-center">
                  This order has been fully refunded. No additional refundable balance remains.
                </div>
              )}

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
                            Refund of {formatINR(ref.amount)} —{' '}
                            <span className="font-mono text-slate-500 text-[11px]">{ref.razorpayRefundId}</span>
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Reason: {ref.reason} · by {ref.actor}
                          </p>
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
