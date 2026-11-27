import { Product, PRODUCTS } from '@/data/fragrances'
import { createClient } from '@/lib/supabase/client'

// ──────────────────────────────────────────────
// 0. COMPREHENSIVE BUSINESS DATA MODELS (Client Specification)
// ──────────────────────────────────────────────

export interface ShippingAddress {
  fullName: string
  phone: string
  street: string
  landmark?: string
  city: string
  state: string
  postcode: string
  country: string
}

export interface OrderItemDetail {
  variantId?: string
  sku: string
  productName: string
  size: string
  quantity: number
  unitPrice: number
  totalPrice: number
  hsnCode: string
  taxRate: number // e.g. 18%
  taxAmount: number
}

export interface OrderFinancials {
  subtotal: number
  discountAmount: number
  couponCode?: string
  cgst: number
  sgst: number
  igst: number
  totalTax: number
  shippingFee: number
  totalAmount: number
}

export interface RefundRecord {
  id: string
  amount: number
  reason: string
  sku?: string
  status: 'REQUESTED' | 'PROCESSED' | 'FAILED'
  razorpayRefundId?: string
  actor: string
  createdAt: string
}

export interface PaymentDetails {
  method: 'Prepaid UPI' | 'Prepaid Cards' | 'Prepaid NetBanking' | 'Cash on Delivery'
  status: 'paid' | 'pending' | 'failed' | 'cod_unconfirmed' | 'cod_confirmed' | 'partially_refunded' | 'refunded'
  razorpayOrderId?: string
  razorpayPaymentId?: string
  paidAt?: string
  refundedAmount: number
  refunds: RefundRecord[]
  codCollected?: boolean
  codRemitted?: boolean
}

export interface FulfillmentDetails {
  status: 'Processing' | 'Ready for Dispatch' | 'Dispatched' | 'In Transit' | 'Out for Delivery' | 'Delivered' | 'Returned' | 'RTO' | 'Cancelled'
  courier: 'Porter Local' | 'Shiprocket Bluedart' | 'Shiprocket Surface' | 'Delhivery'
  awb?: string
  shipmentId?: string
  trackingUrl?: string
  porterBookingRef?: string
  dispatchedAt?: string
  deliveredAt?: string
  isDangerousGoodsApproved: boolean
  packageWeightGrams: number
}

export interface InvoiceDetails {
  invoiceNumber: string
  invoiceDate: string
  sellerName: string // 'Luxsiva Scentura LLP'
  sellerGSTIN: string // '27AAHCL8829M1Z8'
  sellerAddress: string
  isGift: boolean
  giftMessage?: string
  giftRecipient?: string
}

export interface OrderTimelineEvent {
  timestamp: string
  actor: string
  event: string
  note?: string
}

export interface Order {
  id: string
  customerName: string
  email: string
  phone: string
  city: string
  items: { productName: string; quantity: number; price: number }[]
  totalAmount: number
  status: 'Processing' | 'Dispatched' | 'Delivered' | 'Cancelled'
  date: string
  paymentMethod: string
  customerNote?: string
  // Enhanced client-specification fields:
  shippingAddress?: ShippingAddress
  detailedItems?: OrderItemDetail[]
  financials?: OrderFinancials
  payment?: PaymentDetails
  fulfillment?: FulfillmentDetails
  invoice?: InvoiceDetails
  timeline?: OrderTimelineEvent[]
}

export interface ProductVariant {
  id: string
  sku: string
  volume_ml: number
  concentration: string
  mrp: number
  price: number
  landed_cost: number
  stock_on_hand: number
  stock_reserved: number
  stock_available: number
  weight_grams: number
  low_stock_threshold: number
  is_active: boolean
}

export interface InventoryLedgerEntry {
  id: string
  variantSku: string
  productName: string
  changeQty: number
  resultingBalance: number
  reason: 'PURCHASE' | 'CANCEL_RESTOCK' | 'RETURN_RESTOCK' | 'DAMAGE_WRITEOFF' | 'SUPPLIER_RECEIPT' | 'MANUAL_ADJUSTMENT'
  orderId?: string
  actor: string
  timestamp: string
}

export interface Coupon {
  id: string
  code: string
  type: 'percentage' | 'flat'
  value: number
  minSpend: number
  maxDiscount?: number
  startDate: string
  endDate: string
  totalUsageLimit: number
  usedCount: number
  perCustomerLimit: number
  firstOrderOnly: boolean
  active: boolean
}

export interface CustomerProfile {
  id: string
  name: string
  email: string
  phone: string
  city: string
  addresses: {
    street: string
    city: string
    state: string
    postcode: string
  }[]
  orderCount: number
  totalSpend: number
  netSpend: number
  joinedDate: string
  tier: 'VIP Sovereign' | 'Collector' | 'Client'
  notes?: string
}

export interface OrderReturn {
  id: string
  orderId: string
  customerName: string
  sku: string
  productName: string
  reason: 'Leaking in Transit' | 'Damaged Cap / Atomizer' | 'Wrong Fragrance Shipped' | 'Defective Formulation'
  evidencePhotoUrl?: string
  status: 'Inspection Pending' | 'Approved Replacement' | 'Approved Refund' | 'Rejected'
  isQuarantined: boolean
  createdAt: string
  notes?: string
}

export interface CustomerInquiry {
  id: string
  name: string
  email: string
  phone: string
  topic: string
  message: string
  date: string
  status: 'New' | 'In Progress' | 'Resolved'
  assignedTo?: string
  priority?: 'Urgent' | 'High' | 'Normal'
  internalNotes?: string
}

export interface FragranceCategory {
  id: string
  title: string
  badge: string
  desc: string
  notes: string[]
  bgImage?: string
  active: boolean
}

export interface OlfactoryNote {
  id: string
  name: string
  family: string
  vibe: string
  image: string
  perfumes: string
}

export interface StoreSettings {
  conciergeHotline: string
  conciergeEmail: string
  announcementBarText: string
  freeShippingThreshold: number
  standardShippingFee: number
  currencySymbol: string
  dispatchSLA: string
  maintenanceMode: boolean
  maintenanceMessage: string
  // Business Legal & Tax config
  legalEntityName: string
  gstin: string
  pan: string
  hsnCode: string
  registeredAddress: string
  porterAutoDispatch: boolean
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  conciergeHotline: '+91 8858984994',
  conciergeEmail: 'concierge@thescentmaverick.com',
  announcementBarText: 'Zero decants · Zero clones · Sealed collector edition bottles only',
  freeShippingThreshold: 0,
  standardShippingFee: 0,
  currencySymbol: '₹',
  dispatchSLA: 'Within 24-48 Hours via Bluedart Express Air / Porter Local',
  maintenanceMode: false,
  maintenanceMessage: 'Vault is undergoing scheduled private curation. Check back shortly.',
  legalEntityName: 'Luxsiva Scentura LLP',
  gstin: '27AAHCL8829M1Z8',
  pan: 'AAHCL8829M',
  hsnCode: '330300',
  registeredAddress: 'Unit 402, Trade Square, Senapati Bapat Marg, Lower Parel, Mumbai, Maharashtra 400013',
  porterAutoDispatch: true,
}

// Porter Local Delivery Serviceable Postcodes (Mumbai, Thane, Navi Mumbai)
export const PORTER_SERVICEABLE_POSTCODES = [
  '400001', '400002', '400003', '400004', '400005', '400006', '400007', '400018', '400020', '400021', '400026',
  '400050', '400051', '400052', '400053', '400054', '400055', '400058', '400069', '400076', '400077', '400088', '400099',
  '400601', '400602', '400603', '400604', '400605', '400606', '400607', '400610', '400615',
  '400701', '400703', '400705', '400706', '400708', '400709', '400710'
]

export function isPorterEligible(postcode: string): boolean {
  if (!postcode) return false
  const clean = postcode.trim()
  return PORTER_SERVICEABLE_POSTCODES.includes(clean) || clean.startsWith('400')
}

export const INITIAL_CATEGORIES: FragranceCategory[] = [
  {
    id: 'middle-eastern-oud',
    title: 'Middle Eastern Oud',
    badge: 'Arabian Royalty',
    desc: 'Rare aged Cambodian agarwood, Persian saffron, and taif rose formulated for unyielding evening sillage.',
    notes: ['Aged Oud', 'Persian Saffron', 'Royal Amber', 'Taif Rose'],
    bgImage: '/images/middle-east-cat-img.jpg',
    active: true,
  },
  {
    id: 'french-niche',
    title: 'French Niche',
    badge: 'Haute Parfumerie',
    desc: 'Royal essences, noble blue lavender, bourbon vanilla, and sparkling citrus from master Parisian houses.',
    notes: ['Bourbon Vanilla', 'Calabrian Bergamot', 'Guaiac Wood'],
    bgImage: '/images/frence-niche-cat-img.jpg',
    active: true,
  },
  {
    id: 'beast-mode-extraits',
    title: 'Beast-Mode Extraits',
    badge: '30%+ Oil',
    desc: 'High-concentration pure parfum elixirs engineered for non-stop projection in heat and cold.',
    notes: ['Pure Elixir', '24H Projection', 'Beast Mode'],
    bgImage: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=800&q=85',
    active: true,
  },
  {
    id: 'date-night-gourmand',
    title: 'Date Night Gourmand',
    badge: 'Intimate Seduction',
    desc: 'Hypnotic caramel, aged amber resins, smoky cardamom, and Madagascar vanilla bean.',
    notes: ['Amber Vanilla', 'Smoky Cardamom', 'Sweet Spices'],
    bgImage: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=85',
    active: true,
  },
]

export const INITIAL_NOTES: OlfactoryNote[] = [
  {
    id: 'cambodian-oud',
    name: 'Cambodian Oud',
    family: 'Precious Woods',
    vibe: 'Smoky, balsamic, regal & intensely woody',
    image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=700&q=85',
    perfumes: 'Laathani · Nocturno',
  },
  {
    id: 'bourbon-vanilla',
    name: 'Bourbon Vanilla',
    family: 'Gourmand',
    vibe: 'Rich, boozy, creamy & deeply intoxicating',
    image: 'https://images.unsplash.com/photo-1506368249639-73a05d6f6488?auto=format&fit=crop&w=700&q=85',
    perfumes: 'Layton · 9 PM',
  },
  {
    id: 'persian-saffron',
    name: 'Persian Saffron',
    family: 'Royal Spice',
    vibe: 'Metallic warmth, bittersweet & luxurious',
    image: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=700&q=85',
    perfumes: 'Laathani · Sauvage Elixir',
  },
  {
    id: 'damask-rose',
    name: 'Damask Rose',
    family: 'Velvet Floral',
    vibe: 'Honeyed, romantic, velvety & fresh petals',
    image: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=700&q=85',
    perfumes: 'Oud & Roses',
  },
  {
    id: 'calabrian-bergamot',
    name: 'Calabrian Citrus',
    family: 'Citrus',
    vibe: 'Zesty, radiant, sun-drenched & crisp',
    image: 'https://images.unsplash.com/photo-1582281298055-e25b84a30b0b?auto=format&fit=crop&w=700&q=85',
    perfumes: 'Aventus · Sauvage',
  },
]

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'TSM-8942',
    customerName: 'Vikramaditya Rathore',
    email: 'vikram.rathore@gmail.com',
    phone: '+91 98290 11223',
    city: 'Jaipur, Rajasthan',
    items: [
      { productName: 'Nocturno Pour Homme Elixir', quantity: 1, price: 4200 },
      { productName: 'Laathani Extrait', quantity: 1, price: 5800 },
    ],
    totalAmount: 10000,
    status: 'Dispatched',
    date: '31 Aug 2026, 18:45',
    paymentMethod: 'Prepaid UPI',
    customerNote: 'Fragile: Sealed glass bottles. Call customer 30 minutes prior to delivery. Leave at reception if unavailable.',
    shippingAddress: {
      fullName: 'Vikramaditya Rathore',
      phone: '+91 98290 11223',
      street: 'Villa 12, Royal Palms, C-Scheme',
      landmark: 'Near Central Park Gate 2',
      city: 'Jaipur',
      state: 'Rajasthan',
      postcode: '302001',
      country: 'India',
    },
    detailedItems: [
      {
        sku: 'TSM-NOC-100',
        productName: 'Nocturno Pour Homme Elixir',
        size: '100ML Extrait',
        quantity: 1,
        unitPrice: 4200,
        totalPrice: 4200,
        hsnCode: '330300',
        taxRate: 18,
        taxAmount: 640.68,
      },
      {
        sku: 'TSM-LAA-100',
        productName: 'Laathani Extrait',
        size: '100ML Extrait',
        quantity: 1,
        unitPrice: 5800,
        totalPrice: 5800,
        hsnCode: '330300',
        taxRate: 18,
        taxAmount: 884.75,
      },
    ],
    financials: {
      subtotal: 10000,
      discountAmount: 0,
      cgst: 0,
      sgst: 0,
      igst: 1525.42,
      totalTax: 1525.42,
      shippingFee: 0,
      totalAmount: 10000,
    },
    payment: {
      method: 'Prepaid UPI',
      status: 'paid',
      razorpayOrderId: 'order_O9zKm17eLw9011',
      razorpayPaymentId: 'pay_O9zLm43pQw8942',
      paidAt: '31 Aug 2026, 18:46',
      refundedAmount: 0,
      refunds: [],
    },
    fulfillment: {
      status: 'Dispatched',
      courier: 'Shiprocket Bluedart',
      awb: 'BLU-8921034421',
      shipmentId: 'SR-9018442',
      trackingUrl: 'https://shiprocket.co/tracking/BLU-8921034421',
      dispatchedAt: '01 Sep 2026, 10:15',
      isDangerousGoodsApproved: true,
      packageWeightGrams: 950,
    },
    invoice: {
      invoiceNumber: 'TSM/2026-27/00842',
      invoiceDate: '01 Sep 2026',
      sellerName: 'Luxsiva Scentura LLP',
      sellerGSTIN: '27AAHCL8829M1Z8',
      sellerAddress: 'Unit 402, Trade Square, Senapati Bapat Marg, Lower Parel, Mumbai, Maharashtra 400013',
      isGift: false,
    },
    timeline: [
      { timestamp: '31 Aug 2026, 18:45', actor: 'System', event: 'Order Placed & Stock Reserved' },
      { timestamp: '31 Aug 2026, 18:46', actor: 'Razorpay Webhook', event: 'Payment Verified (pay_O9zLm43pQw8942)' },
      { timestamp: '01 Sep 2026, 09:30', actor: 'Fulfillment Staff (Rajesh)', event: 'Invoice TSM/2026-27/00842 Generated & Packing Slip Printed' },
      { timestamp: '01 Sep 2026, 10:15', actor: 'Shiprocket API', event: 'AWB BLU-8921034421 Assigned (Bluedart Express)' },
    ],
  },
  {
    id: 'TSM-8941',
    customerName: 'Aarav Singhania',
    email: 'aarav.singhania@outlook.com',
    phone: '+91 98111 88442',
    city: 'South Mumbai, Maharashtra',
    items: [
      { productName: 'Layton Royal Essence', quantity: 1, price: 24500 },
    ],
    totalAmount: 24500,
    status: 'Processing',
    date: '31 Aug 2026, 16:20',
    paymentMethod: 'Credit Card (Amex)',
    shippingAddress: {
      fullName: 'Aarav Singhania',
      phone: '+91 98111 88442',
      street: 'Flat 1402, Imperial Tower A, Altamount Road',
      landmark: 'Opposite Ambani Residence',
      city: 'Mumbai',
      state: 'Maharashtra',
      postcode: '400026',
      country: 'India',
    },
    detailedItems: [
      {
        sku: 'TSM-LAY-125',
        productName: 'Layton Royal Essence',
        size: '125ML Royal Essence',
        quantity: 1,
        unitPrice: 24500,
        totalPrice: 24500,
        hsnCode: '330300',
        taxRate: 18,
        taxAmount: 3737.29,
      },
    ],
    financials: {
      subtotal: 24500,
      discountAmount: 0,
      cgst: 1868.64,
      sgst: 1868.64,
      igst: 0,
      totalTax: 3737.29,
      shippingFee: 0,
      totalAmount: 24500,
    },
    payment: {
      method: 'Prepaid Cards',
      status: 'paid',
      razorpayOrderId: 'order_O9zHa88eLw9002',
      razorpayPaymentId: 'pay_O9zJa21pQw8941',
      paidAt: '31 Aug 2026, 16:21',
      refundedAmount: 0,
      refunds: [],
    },
    fulfillment: {
      status: 'Ready for Dispatch',
      courier: 'Porter Local',
      porterBookingRef: 'POR-MUM-88291',
      trackingUrl: 'https://porter.in/track/POR-MUM-88291',
      isDangerousGoodsApproved: true,
      packageWeightGrams: 820,
    },
    invoice: {
      invoiceNumber: 'TSM/2026-27/00841',
      invoiceDate: '31 Aug 2026',
      sellerName: 'Luxsiva Scentura LLP',
      sellerGSTIN: '27AAHCL8829M1Z8',
      sellerAddress: 'Unit 402, Trade Square, Senapati Bapat Marg, Lower Parel, Mumbai, Maharashtra 400013',
      isGift: true,
      giftMessage: 'Happy 30th Birthday Samar! Enjoy this regal French masterpiece. — Aarav',
      giftRecipient: 'Samar Singhania',
    },
    timeline: [
      { timestamp: '31 Aug 2026, 16:20', actor: 'System', event: 'Order Placed (Gift Box Selected)' },
      { timestamp: '31 Aug 2026, 16:21', actor: 'Razorpay Webhook', event: 'Payment Verified (Amex Card)' },
      { timestamp: '31 Aug 2026, 16:25', actor: 'Fulfillment Staff', event: 'Allocated to Porter Local Dispatch (Postcode 400026 eligible)' },
    ],
  },
  {
    id: 'TSM-8940',
    customerName: 'Rohan Mehra',
    email: 'rohan.mehra@gmail.com',
    phone: '+91 99887 66554',
    city: 'Indiranagar, Bengaluru',
    items: [
      { productName: 'Sauvage Elixir', quantity: 1, price: 16800 },
      { productName: '9 PM Eau de Parfum', quantity: 1, price: 3450 },
    ],
    totalAmount: 20250,
    status: 'Delivered',
    date: '30 Aug 2026, 14:10',
    paymentMethod: 'Prepaid NetBanking',
    shippingAddress: {
      fullName: 'Rohan Mehra',
      phone: '+91 99887 66554',
      street: '#421, 12th Main Road, HAL 2nd Stage, Indiranagar',
      landmark: 'Near Toit Brewpub',
      city: 'Bengaluru',
      state: 'Karnataka',
      postcode: '560038',
      country: 'India',
    },
    detailedItems: [
      {
        sku: 'TSM-SAU-60',
        productName: 'Sauvage Elixir',
        size: '60ML Elixir',
        quantity: 1,
        unitPrice: 16800,
        totalPrice: 16800,
        hsnCode: '330300',
        taxRate: 18,
        taxAmount: 2562.71,
      },
      {
        sku: 'TSM-9PM-100',
        productName: '9 PM Eau de Parfum',
        size: '100ML EDP',
        quantity: 1,
        unitPrice: 3450,
        totalPrice: 3450,
        hsnCode: '330300',
        taxRate: 18,
        taxAmount: 526.27,
      },
    ],
    financials: {
      subtotal: 20250,
      discountAmount: 0,
      cgst: 0,
      sgst: 0,
      igst: 3088.98,
      totalTax: 3088.98,
      shippingFee: 0,
      totalAmount: 20250,
    },
    payment: {
      method: 'Prepaid NetBanking',
      status: 'paid',
      razorpayOrderId: 'order_O9zFa77eLw8901',
      razorpayPaymentId: 'pay_O9zGa12pQw8940',
      paidAt: '30 Aug 2026, 14:12',
      refundedAmount: 0,
      refunds: [],
    },
    fulfillment: {
      status: 'Delivered',
      courier: 'Shiprocket Bluedart',
      awb: 'BLU-7729103841',
      shipmentId: 'SR-8921004',
      trackingUrl: 'https://shiprocket.co/tracking/BLU-7729103841',
      dispatchedAt: '30 Aug 2026, 17:00',
      deliveredAt: '01 Sep 2026, 14:30',
      isDangerousGoodsApproved: true,
      packageWeightGrams: 880,
    },
    invoice: {
      invoiceNumber: 'TSM/2026-27/00840',
      invoiceDate: '30 Aug 2026',
      sellerName: 'Luxsiva Scentura LLP',
      sellerGSTIN: '27AAHCL8829M1Z8',
      sellerAddress: 'Unit 402, Trade Square, Senapati Bapat Marg, Lower Parel, Mumbai, Maharashtra 400013',
      isGift: false,
    },
    timeline: [
      { timestamp: '30 Aug 2026, 14:10', actor: 'System', event: 'Order Placed' },
      { timestamp: '30 Aug 2026, 14:12', actor: 'Razorpay Webhook', event: 'Payment Verified (HDFC NetBanking)' },
      { timestamp: '30 Aug 2026, 17:00', actor: 'Shiprocket API', event: 'Dispatched via Bluedart Air' },
      { timestamp: '01 Sep 2026, 14:30', actor: 'Shiprocket Webhook', event: 'Delivered to Customer' },
    ],
  },
  {
    id: 'TSM-8939',
    customerName: 'Devika Banerjee',
    email: 'devika.b@gmail.com',
    phone: '+91 98300 44556',
    city: 'Alipore, Kolkata',
    items: [
      { productName: 'Oud & Roses', quantity: 1, price: 3900 },
    ],
    totalAmount: 3900,
    status: 'Delivered',
    date: '29 Aug 2026, 11:30',
    paymentMethod: 'Prepaid UPI',
    shippingAddress: {
      fullName: 'Devika Banerjee',
      phone: '+91 98300 44556',
      street: 'Bungalow 7, Belvedere Road, Alipore',
      landmark: 'Near National Library',
      city: 'Kolkata',
      state: 'West Bengal',
      postcode: '700027',
      country: 'India',
    },
    detailedItems: [
      {
        sku: 'TSM-OUD-60',
        productName: 'Oud & Roses',
        size: '60ML EDP',
        quantity: 1,
        unitPrice: 3900,
        totalPrice: 3900,
        hsnCode: '330300',
        taxRate: 18,
        taxAmount: 594.92,
      },
    ],
    financials: {
      subtotal: 3900,
      discountAmount: 0,
      cgst: 0,
      sgst: 0,
      igst: 594.92,
      totalTax: 594.92,
      shippingFee: 0,
      totalAmount: 3900,
    },
    payment: {
      method: 'Prepaid UPI',
      status: 'paid',
      razorpayOrderId: 'order_O9zDa55eLw8801',
      razorpayPaymentId: 'pay_O9zEa01pQw8939',
      paidAt: '29 Aug 2026, 11:31',
      refundedAmount: 0,
      refunds: [],
    },
    fulfillment: {
      status: 'Delivered',
      courier: 'Shiprocket Bluedart',
      awb: 'BLU-6629101122',
      shipmentId: 'SR-7821002',
      trackingUrl: 'https://shiprocket.co/tracking/BLU-6629101122',
      dispatchedAt: '29 Aug 2026, 16:30',
      deliveredAt: '31 Aug 2026, 12:15',
      isDangerousGoodsApproved: true,
      packageWeightGrams: 520,
    },
    invoice: {
      invoiceNumber: 'TSM/2026-27/00839',
      invoiceDate: '29 Aug 2026',
      sellerName: 'Luxsiva Scentura LLP',
      sellerGSTIN: '27AAHCL8829M1Z8',
      sellerAddress: 'Unit 402, Trade Square, Senapati Bapat Marg, Lower Parel, Mumbai, Maharashtra 400013',
      isGift: false,
    },
    timeline: [
      { timestamp: '29 Aug 2026, 11:30', actor: 'System', event: 'Order Placed' },
      { timestamp: '29 Aug 2026, 11:31', actor: 'Razorpay Webhook', event: 'Payment Verified' },
      { timestamp: '31 Aug 2026, 12:15', actor: 'Shiprocket Webhook', event: 'Delivered' },
    ],
  },
]

export const INITIAL_COUPONS: Coupon[] = [
  {
    id: 'c-1',
    code: 'MAVERICK10',
    type: 'percentage',
    value: 10,
    minSpend: 3000,
    maxDiscount: 1000,
    startDate: '2026-08-01',
    endDate: '2026-12-31',
    totalUsageLimit: 500,
    usedCount: 84,
    perCustomerLimit: 1,
    firstOrderOnly: false,
    active: true,
  },
  {
    id: 'c-2',
    code: 'VIP500',
    type: 'flat',
    value: 500,
    minSpend: 5000,
    startDate: '2026-08-15',
    endDate: '2026-10-31',
    totalUsageLimit: 200,
    usedCount: 37,
    perCustomerLimit: 1,
    firstOrderOnly: true,
    active: true,
  },
  {
    id: 'c-3',
    code: 'FRENCHNOIR',
    type: 'percentage',
    value: 15,
    minSpend: 10000,
    maxDiscount: 2500,
    startDate: '2026-08-20',
    endDate: '2026-09-30',
    totalUsageLimit: 100,
    usedCount: 19,
    perCustomerLimit: 2,
    firstOrderOnly: false,
    active: true,
  },
]

export const INITIAL_CUSTOMERS: CustomerProfile[] = [
  {
    id: 'cust-1',
    name: 'Aarav Singhania',
    email: 'aarav.singhania@outlook.com',
    phone: '+91 98111 88442',
    city: 'Mumbai',
    addresses: [
      {
        street: 'Flat 1402, Imperial Tower A, Altamount Road',
        city: 'Mumbai',
        state: 'Maharashtra',
        postcode: '400026',
      },
    ],
    orderCount: 4,
    totalSpend: 78500,
    netSpend: 78500,
    joinedDate: 'Jan 2026',
    tier: 'VIP Sovereign',
    notes: 'High-value collector. Prefers direct WhatsApp notification for Parisian rare drops.',
  },
  {
    id: 'cust-2',
    name: 'Vikramaditya Rathore',
    email: 'vikram.rathore@gmail.com',
    phone: '+91 98290 11223',
    city: 'Jaipur',
    addresses: [
      {
        street: 'Villa 12, Royal Palms, C-Scheme',
        city: 'Jaipur',
        state: 'Rajasthan',
        postcode: '302001',
      },
    ],
    orderCount: 2,
    totalSpend: 18400,
    netSpend: 18400,
    joinedDate: 'Mar 2026',
    tier: 'Collector',
    notes: 'Loves heavy sillage Middle Eastern extraits.',
  },
  {
    id: 'cust-3',
    name: 'Rohan Mehra',
    email: 'rohan.mehra@gmail.com',
    phone: '+91 99887 66554',
    city: 'Bengaluru',
    addresses: [
      {
        street: '#421, 12th Main Road, HAL 2nd Stage, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        postcode: '560038',
      },
    ],
    orderCount: 3,
    totalSpend: 42100,
    netSpend: 42100,
    joinedDate: 'Feb 2026',
    tier: 'Collector',
  },
]

export const INITIAL_RETURNS: OrderReturn[] = [
  {
    id: 'ret-101',
    orderId: 'TSM-8935',
    customerName: 'Kunal Kapoor',
    sku: 'TSM-NOC-100',
    productName: 'Nocturno Pour Homme Elixir',
    reason: 'Damaged Cap / Atomizer',
    evidencePhotoUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=600&q=80',
    status: 'Inspection Pending',
    isQuarantined: true,
    createdAt: '28 Aug 2026, 14:15',
    notes: 'Atomizer collar bent during transport. Bottle held in quarantined inventory, not saleable.',
  },
]

export const INITIAL_LEDGER: InventoryLedgerEntry[] = [
  {
    id: 'led-1',
    variantSku: 'TSM-NOC-100',
    productName: 'Nocturno Pour Homme Elixir (100ml)',
    changeQty: -1,
    resultingBalance: 42,
    reason: 'PURCHASE',
    orderId: 'TSM-8942',
    actor: 'System (Storefront Checkout)',
    timestamp: '31 Aug 2026, 18:46',
  },
  {
    id: 'led-2',
    variantSku: 'TSM-LAA-100',
    productName: 'Laathani Extrait (100ml)',
    changeQty: -1,
    resultingBalance: 18,
    reason: 'PURCHASE',
    orderId: 'TSM-8942',
    actor: 'System (Storefront Checkout)',
    timestamp: '31 Aug 2026, 18:46',
  },
  {
    id: 'led-3',
    variantSku: 'TSM-LAY-125',
    productName: 'Layton Royal Essence (125ml)',
    changeQty: -1,
    resultingBalance: 7,
    reason: 'PURCHASE',
    orderId: 'TSM-8941',
    actor: 'System (Storefront Checkout)',
    timestamp: '31 Aug 2026, 16:21',
  },
  {
    id: 'led-4',
    variantSku: 'TSM-SAU-60',
    productName: 'Sauvage Elixir (60ml)',
    changeQty: 10,
    resultingBalance: 15,
    reason: 'SUPPLIER_RECEIPT',
    actor: 'Manager (Rajesh)',
    timestamp: '29 Aug 2026, 10:00',
  },
]

export const INITIAL_INQUIRIES: CustomerInquiry[] = [
  {
    id: 'INQ-104',
    name: 'Kabir Oberoi',
    email: 'kabir.oberoi@gmail.com',
    phone: '+91 98712 34567',
    topic: 'Private Rare Batch Allocation',
    message: 'Looking for the 2025 limited vintage batch of Sauvage Elixir with French packaging. Do you have 2 bottles allocated?',
    date: '31 Aug 2026, 19:15',
    status: 'New',
  },
  {
    id: 'INQ-103',
    name: 'Meher Talwar',
    email: 'meher.t@yahoo.com',
    phone: '+91 98100 22334',
    topic: 'Scent Recommendation / Note Advice',
    message: 'Need a heavy sillage oud fragrance for a winter wedding in Delhi that lasts 14+ hours. Deciding between Laathani and Nocturno.',
    date: '31 Aug 2026, 15:40',
    status: 'In Progress',
  },
  {
    id: 'INQ-102',
    name: 'Siddharth Varma',
    email: 'sid.varma@techcorp.io',
    phone: '+91 99201 88776',
    topic: 'Order & Express Dispatch Status',
    message: 'Order TSM-8941 dispatched to Mumbai. Can you share the Bluedart Air tracking AWB number?',
    date: '30 Aug 2026, 12:05',
    status: 'Resolved',
  },
]

// Storage Keys
const STORAGE_KEYS = {
  PRODUCTS: 'tsm_vault_products',
  ORDERS: 'tsm_vault_orders',
  INQUIRIES: 'tsm_vault_inquiries',
  SETTINGS: 'tsm_vault_settings',
  CATEGORIES: 'tsm_vault_categories',
  NOTES: 'tsm_vault_notes',
  COUPONS: 'tsm_vault_coupons',
  CUSTOMERS: 'tsm_vault_customers',
  RETURNS: 'tsm_vault_returns',
  LEDGER: 'tsm_vault_ledger',
}

// ──────────────────────────────────────────────
// 1. PRODUCTS PERSISTENCE
// ──────────────────────────────────────────────
export async function getStoredProducts(): Promise<Product[]> {
  if (typeof window === 'undefined') return PRODUCTS

  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('products').select('*')
    if (!error && data && data.length > 0) {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(data))
      return data as Product[]
    }
  } catch (err) {
    // Supabase fallback
  }

  const local = localStorage.getItem(STORAGE_KEYS.PRODUCTS)
  if (local) {
    try {
      const parsed = JSON.parse(local)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    } catch {
      // ignore
    }
  }

  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(PRODUCTS))
  return PRODUCTS
}

export async function saveStoredProduct(product: Product): Promise<Product[]> {
  let current = await getStoredProducts()
  const exists = current.some((p) => p.id === product.id)
  let updatedList: Product[]

  if (exists) {
    updatedList = current.map((p) => (p.id === product.id ? product : p))
  } else {
    updatedList = [product, ...current]
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updatedList))
  }

  try {
    const supabase = createClient()
    await supabase.from('products').upsert(product)
  } catch {
    // Supabase fallback
  }

  return updatedList
}

export async function deleteStoredProduct(id: string): Promise<Product[]> {
  const current = await getStoredProducts()
  const updatedList = current.filter((p) => p.id !== id)

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updatedList))
  }

  try {
    const supabase = createClient()
    await supabase.from('products').delete().eq('id', id)
  } catch {
    // Supabase fallback
  }

  return updatedList
}

export async function toggleStoredProductStock(id: string): Promise<Product[]> {
  const current = await getStoredProducts()
  const target = current.find((p) => p.id === id)
  if (!target) return current

  const updatedProduct = { ...target, inStock: !target.inStock }
  return saveStoredProduct(updatedProduct)
}

// ──────────────────────────────────────────────
// 2. ORDERS PERSISTENCE
// ──────────────────────────────────────────────
export async function getStoredOrders(): Promise<Order[]> {
  if (typeof window === 'undefined') return INITIAL_ORDERS

  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('orders').select('*').order('date', { ascending: false })
    if (!error && data && data.length > 0) {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(data))
      return data as Order[]
    }
  } catch {
    // Supabase fallback
  }

  const local = localStorage.getItem(STORAGE_KEYS.ORDERS)
  if (local) {
    try {
      const parsed = JSON.parse(local)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    } catch {
      // ignore
    }
  }

  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS))
  return INITIAL_ORDERS
}

export async function createStoredOrder(order: Order): Promise<Order[]> {
  const current = await getStoredOrders()
  const updatedList = [order, ...current]

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedList))
  }

  try {
    const supabase = createClient()
    await supabase.from('orders').insert(order)
  } catch {
    // Supabase fallback
  }

  return updatedList
}

export async function updateStoredOrderStatus(orderId: string, newStatus: Order['status']): Promise<Order[]> {
  const current = await getStoredOrders()
  const updatedList = current.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedList))
  }

  try {
    const supabase = createClient()
    await supabase.from('orders').update({ status: newStatus }).eq('id', orderId)
  } catch {
    // Supabase fallback
  }

  return updatedList
}

// ──────────────────────────────────────────────
// 3. INQUIRIES PERSISTENCE
// ──────────────────────────────────────────────
export async function getStoredInquiries(): Promise<CustomerInquiry[]> {
  if (typeof window === 'undefined') return INITIAL_INQUIRIES

  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('inquiries').select('*').order('date', { ascending: false })
    if (!error && data && data.length > 0) {
      localStorage.setItem(STORAGE_KEYS.INQUIRIES, JSON.stringify(data))
      return data as CustomerInquiry[]
    }
  } catch {
    // Supabase fallback
  }

  const local = localStorage.getItem(STORAGE_KEYS.INQUIRIES)
  if (local) {
    try {
      const parsed = JSON.parse(local)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    } catch {
      // ignore
    }
  }

  localStorage.setItem(STORAGE_KEYS.INQUIRIES, JSON.stringify(INITIAL_INQUIRIES))
  return INITIAL_INQUIRIES
}

export async function createStoredInquiry(inquiry: CustomerInquiry): Promise<CustomerInquiry[]> {
  const current = await getStoredInquiries()
  const updatedList = [inquiry, ...current]

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.INQUIRIES, JSON.stringify(updatedList))
  }

  try {
    const supabase = createClient()
    await supabase.from('inquiries').insert(inquiry)
  } catch {
    // Supabase fallback
  }

  return updatedList
}

export async function updateStoredInquiryStatus(
  inquiryId: string,
  newStatus: CustomerInquiry['status']
): Promise<CustomerInquiry[]> {
  const current = await getStoredInquiries()
  const updatedList = current.map((i) => (i.id === inquiryId ? { ...i, status: newStatus } : i))

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.INQUIRIES, JSON.stringify(updatedList))
  }

  try {
    const supabase = createClient()
    await supabase.from('inquiries').update({ status: newStatus }).eq('id', inquiryId)
  } catch {
    // Supabase fallback
  }

  return updatedList
}

// ──────────────────────────────────────────────
// 4. CATEGORIES PERSISTENCE
// ──────────────────────────────────────────────
export async function getStoredCategories(): Promise<FragranceCategory[]> {
  if (typeof window === 'undefined') return INITIAL_CATEGORIES

  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('categories').select('*')
    if (!error && data && data.length > 0) {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(data))
      return data as FragranceCategory[]
    }
  } catch {
    // Supabase fallback
  }

  const local = localStorage.getItem(STORAGE_KEYS.CATEGORIES)
  if (local) {
    try {
      const parsed = JSON.parse(local)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    } catch {
      // ignore
    }
  }

  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(INITIAL_CATEGORIES))
  return INITIAL_CATEGORIES
}

export async function saveStoredCategory(cat: FragranceCategory): Promise<FragranceCategory[]> {
  const current = await getStoredCategories()
  const exists = current.some((c) => c.id === cat.id)
  let updatedList: FragranceCategory[]

  if (exists) {
    updatedList = current.map((c) => (c.id === cat.id ? cat : c))
  } else {
    updatedList = [...current, cat]
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(updatedList))
    window.dispatchEvent(new CustomEvent('tsm-categories-updated'))
  }

  try {
    const supabase = createClient()
    await supabase.from('categories').upsert(cat)
  } catch {
    // Supabase fallback
  }

  return updatedList
}

export async function deleteStoredCategory(id: string): Promise<FragranceCategory[]> {
  const current = await getStoredCategories()
  const updatedList = current.filter((c) => c.id !== id)

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(updatedList))
    window.dispatchEvent(new CustomEvent('tsm-categories-updated'))
  }

  try {
    const supabase = createClient()
    await supabase.from('categories').delete().eq('id', id)
  } catch {
    // Supabase fallback
  }

  return updatedList
}

// ──────────────────────────────────────────────
// 5. OLFACTORY NOTES PERSISTENCE
// ──────────────────────────────────────────────
export async function getStoredNotes(): Promise<OlfactoryNote[]> {
  if (typeof window === 'undefined') return INITIAL_NOTES

  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('notes').select('*')
    if (!error && data && data.length > 0) {
      localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(data))
      return data as OlfactoryNote[]
    }
  } catch {
    // Supabase fallback
  }

  const local = localStorage.getItem(STORAGE_KEYS.NOTES)
  if (local) {
    try {
      const parsed = JSON.parse(local)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    } catch {
      // ignore
    }
  }

  localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(INITIAL_NOTES))
  return INITIAL_NOTES
}

export async function saveStoredNote(note: OlfactoryNote): Promise<OlfactoryNote[]> {
  const current = await getStoredNotes()
  const exists = current.some((n) => n.id === note.id)
  let updatedList: OlfactoryNote[]

  if (exists) {
    updatedList = current.map((n) => (n.id === note.id ? note : n))
  } else {
    updatedList = [...current, note]
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(updatedList))
    window.dispatchEvent(new CustomEvent('tsm-notes-updated'))
  }

  try {
    const supabase = createClient()
    await supabase.from('notes').upsert(note)
  } catch {
    // Supabase fallback
  }

  return updatedList
}

export async function deleteStoredNote(id: string): Promise<OlfactoryNote[]> {
  const current = await getStoredNotes()
  const updatedList = current.filter((n) => n.id !== id)

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(updatedList))
    window.dispatchEvent(new CustomEvent('tsm-notes-updated'))
  }

  try {
    const supabase = createClient()
    await supabase.from('notes').delete().eq('id', id)
  } catch {
    // Supabase fallback
  }

  return updatedList
}

// ──────────────────────────────────────────────
// 6. STORE SETTINGS PERSISTENCE
// ──────────────────────────────────────────────
export async function getStoredSettings(): Promise<StoreSettings> {
  if (typeof window === 'undefined') return DEFAULT_STORE_SETTINGS

  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('store_settings').select('*').single()
    if (!error && data) {
      const settings: StoreSettings = {
        conciergeHotline: data.concierge_hotline || DEFAULT_STORE_SETTINGS.conciergeHotline,
        conciergeEmail: data.concierge_email || DEFAULT_STORE_SETTINGS.conciergeEmail,
        announcementBarText: data.announcement_bar_text || DEFAULT_STORE_SETTINGS.announcementBarText,
        freeShippingThreshold: data.free_shipping_threshold ?? DEFAULT_STORE_SETTINGS.freeShippingThreshold,
        standardShippingFee: data.standard_shipping_fee ?? DEFAULT_STORE_SETTINGS.standardShippingFee,
        currencySymbol: data.currency_symbol || DEFAULT_STORE_SETTINGS.currencySymbol,
        dispatchSLA: data.dispatch_sla || DEFAULT_STORE_SETTINGS.dispatchSLA,
        maintenanceMode: !!data.maintenance_mode,
        maintenanceMessage: data.maintenance_message || DEFAULT_STORE_SETTINGS.maintenanceMessage,
        legalEntityName: data.legal_entity_name || DEFAULT_STORE_SETTINGS.legalEntityName,
        gstin: data.gstin || DEFAULT_STORE_SETTINGS.gstin,
        pan: data.pan || DEFAULT_STORE_SETTINGS.pan,
        hsnCode: data.hsn_code || DEFAULT_STORE_SETTINGS.hsnCode,
        registeredAddress: data.registered_address || DEFAULT_STORE_SETTINGS.registeredAddress,
        porterAutoDispatch: data.porter_auto_dispatch ?? DEFAULT_STORE_SETTINGS.porterAutoDispatch,
      }
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings))
      return settings
    }
  } catch {
    // Supabase fallback
  }

  const local = localStorage.getItem(STORAGE_KEYS.SETTINGS)
  if (local) {
    try {
      return { ...DEFAULT_STORE_SETTINGS, ...JSON.parse(local) }
    } catch {
      // ignore
    }
  }

  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_STORE_SETTINGS))
  return DEFAULT_STORE_SETTINGS
}

export async function saveStoredSettings(settings: Partial<StoreSettings>): Promise<StoreSettings> {
  const current = await getStoredSettings()
  const updated: StoreSettings = { ...current, ...settings }

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated))
    // Dispatch custom event for real-time update in storefront components
    window.dispatchEvent(new CustomEvent('tsm-settings-updated', { detail: updated }))
  }

  try {
    const supabase = createClient()
    await supabase.from('store_settings').upsert({
      id: 'store_config',
      concierge_hotline: updated.conciergeHotline,
      concierge_email: updated.conciergeEmail,
      announcement_bar_text: updated.announcementBarText,
      free_shipping_threshold: updated.freeShippingThreshold,
      standard_shipping_fee: updated.standardShippingFee,
      currency_symbol: updated.currencySymbol,
      dispatch_sla: updated.dispatchSLA,
      maintenance_mode: updated.maintenanceMode,
      maintenance_message: updated.maintenanceMessage,
      legal_entity_name: updated.legalEntityName,
      gstin: updated.gstin,
      pan: updated.pan,
      hsn_code: updated.hsnCode,
      registered_address: updated.registeredAddress,
      porter_auto_dispatch: updated.porterAutoDispatch,
      updated_at: new Date().toISOString(),
    })
  } catch {
    // Supabase fallback
  }

  return updated
}

// ──────────────────────────────────────────────
// 7. COMPREHENSIVE ORDER UPDATE (Status, Refund, Shipping, Timeline)
// ──────────────────────────────────────────────
export async function updateStoredOrder(updatedOrder: Order): Promise<Order[]> {
  const current = await getStoredOrders()
  const updatedList = current.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedList))
  }

  try {
    const supabase = createClient()
    await supabase.from('orders').upsert(updatedOrder)
  } catch {
    // Supabase fallback
  }

  return updatedList
}

// ──────────────────────────────────────────────
// 8. COUPONS PERSISTENCE
// ──────────────────────────────────────────────
export async function getStoredCoupons(): Promise<Coupon[]> {
  if (typeof window === 'undefined') return INITIAL_COUPONS

  const local = localStorage.getItem(STORAGE_KEYS.COUPONS)
  if (local) {
    try {
      const parsed = JSON.parse(local)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    } catch {
      // ignore
    }
  }

  localStorage.setItem(STORAGE_KEYS.COUPONS, JSON.stringify(INITIAL_COUPONS))
  return INITIAL_COUPONS
}

export async function saveStoredCoupon(coupon: Coupon): Promise<Coupon[]> {
  const current = await getStoredCoupons()
  const exists = current.some((c) => c.id === coupon.id)
  let updatedList: Coupon[]

  if (exists) {
    updatedList = current.map((c) => (c.id === coupon.id ? coupon : c))
  } else {
    updatedList = [coupon, ...current]
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.COUPONS, JSON.stringify(updatedList))
  }

  return updatedList
}

export async function deleteStoredCoupon(id: string): Promise<Coupon[]> {
  const current = await getStoredCoupons()
  const updatedList = current.filter((c) => c.id !== id)

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.COUPONS, JSON.stringify(updatedList))
  }

  return updatedList
}

// ──────────────────────────────────────────────
// 9. CUSTOMERS PERSISTENCE
// ──────────────────────────────────────────────
export async function getStoredCustomers(): Promise<CustomerProfile[]> {
  if (typeof window === 'undefined') return INITIAL_CUSTOMERS

  const local = localStorage.getItem(STORAGE_KEYS.CUSTOMERS)
  if (local) {
    try {
      const parsed = JSON.parse(local)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    } catch {
      // ignore
    }
  }

  localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(INITIAL_CUSTOMERS))
  return INITIAL_CUSTOMERS
}

export async function saveStoredCustomer(customer: CustomerProfile): Promise<CustomerProfile[]> {
  const current = await getStoredCustomers()
  const exists = current.some((c) => c.id === customer.id)
  let updatedList: CustomerProfile[]

  if (exists) {
    updatedList = current.map((c) => (c.id === customer.id ? customer : c))
  } else {
    updatedList = [customer, ...current]
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(updatedList))
  }

  return updatedList
}

// ──────────────────────────────────────────────
// 10. RETURNS & REVERSE LOGISTICS PERSISTENCE
// ──────────────────────────────────────────────
export async function getStoredReturns(): Promise<OrderReturn[]> {
  if (typeof window === 'undefined') return INITIAL_RETURNS

  const local = localStorage.getItem(STORAGE_KEYS.RETURNS)
  if (local) {
    try {
      const parsed = JSON.parse(local)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    } catch {
      // ignore
    }
  }

  localStorage.setItem(STORAGE_KEYS.RETURNS, JSON.stringify(INITIAL_RETURNS))
  return INITIAL_RETURNS
}

export async function updateStoredReturn(ret: OrderReturn): Promise<OrderReturn[]> {
  const current = await getStoredReturns()
  const exists = current.some((r) => r.id === ret.id)
  let updatedList: OrderReturn[]

  if (exists) {
    updatedList = current.map((r) => (r.id === ret.id ? ret : r))
  } else {
    updatedList = [ret, ...current]
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.RETURNS, JSON.stringify(updatedList))
  }

  return updatedList
}

// ──────────────────────────────────────────────
// 11. INVENTORY LEDGER PERSISTENCE
// ──────────────────────────────────────────────
export async function getStoredLedger(): Promise<InventoryLedgerEntry[]> {
  if (typeof window === 'undefined') return INITIAL_LEDGER

  const local = localStorage.getItem(STORAGE_KEYS.LEDGER)
  if (local) {
    try {
      const parsed = JSON.parse(local)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    } catch {
      // ignore
    }
  }

  localStorage.setItem(STORAGE_KEYS.LEDGER, JSON.stringify(INITIAL_LEDGER))
  return INITIAL_LEDGER
}

export async function addStoredLedgerEntry(entry: InventoryLedgerEntry): Promise<InventoryLedgerEntry[]> {
  const current = await getStoredLedger()
  const updatedList = [entry, ...current]

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.LEDGER, JSON.stringify(updatedList))
  }

  return updatedList
}
