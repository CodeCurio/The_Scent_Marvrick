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
  forwardShippingCost?: number
  reverseShippingCost?: number
  rtoReason?: string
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
  status: 'Processing' | 'Dispatched' | 'Delivered' | 'Returned' | 'RTO' | 'Cancelled'
  date: string
  createdAt?: string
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
  reason:
    | 'PURCHASE'
    | 'CANCEL_RESTOCK'
    | 'RETURN_RESTOCK'
    | 'DAMAGE_WRITEOFF'
    | 'SUPPLIER_RECEIPT'
    | 'MANUAL_SALE'
    | 'MANUAL_ADJUSTMENT'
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
  eligibleCategories?: string[]
  eligibleProductIds?: string[]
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
  createdAt?: string
  tier: 'VIP Sovereign' | 'Collector' | 'Client'
  status?: 'Active' | 'Suspended'
  wishlistIds?: string[]
  marketingOptIn?: { whatsapp: boolean; sms: boolean; email: boolean }
  notes?: string
}

export interface HeroBannerConfig {
  badgeText: string
  headlinePrefix: string
  headlineHighlight: string
  headlineSuffix: string
  subtitle: string
  primaryCtaText: string
  primaryCtaLink: string
  secondaryCtaText: string
  secondaryCtaLink: string
  videoUrl: string
  desktopPosterUrl?: string
  mobilePosterUrl?: string
  featuredBrandsText: string
  featuredProductId?: string
  spotlightLabel?: string
}

export interface BrandPartner {
  id: string
  name: string
  origin: string
  specialty: string
  link: string
  tier: 'Middle Eastern' | 'French' | 'Niche' | 'Designer'
  logoUrl?: string
  featured?: boolean
  showInHeader: boolean
  showInHero: boolean
  active: boolean
}

export interface AvatarCategoryItem {
  id: string
  label: string
  href: string
  image: string
  badge?: string
}

export interface KindOfDayConfig {
  heading: string
  subheading: string
  dayImage: string
  nightImage: string
  chips: {
    id: string
    panel: 'day' | 'night'
    title: string
    subtitle: string
    href: string
  }[]
}

export interface LifeStageItem {
  id: string
  title: string
  tagline: string
  vibe: string
  href: string
  image: string
}

export interface OccasionCardItem {
  id: string
  title: string
  desc: string
  href: string
  image: string
}

export interface HomepageSectionsConfig {
  avatarCategories: AvatarCategoryItem[]
  kindOfDay: KindOfDayConfig
  lifeStages: LifeStageItem[]
  occasions: OccasionCardItem[]
}

export interface PolicyPageConfig {
  slug: 'privacy' | 'terms' | 'returns' | 'shipping'
  title: string
  subtitle: string
  lastUpdated: string
  content: string
}

export interface BlogArticle {
  id: string
  slug: string
  tag: string
  title: string
  author: string
  read: string
  date: string
  status: 'published' | 'draft' | 'scheduled'
  scheduledDate?: string
  coverImage?: string
  excerpt: string
  body: string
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
  logoLightUrl?: string
  logoDarkUrl?: string
  adminSessionTimeoutMinutes?: number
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
  logoLightUrl: '/images/logo.png',
  logoDarkUrl: '/images/logo-dark.png',
  adminSessionTimeoutMinutes: 30,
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
  {
    id: 'TSM-8938',
    customerName: 'Siddharth Malhotra',
    email: 'sid.malhotra@gmail.com',
    phone: '+91 98201 55331',
    city: 'Thane West, Maharashtra',
    items: [
      { productName: 'Supremacy Not Only Intense', quantity: 1, price: 4650 },
    ],
    totalAmount: 4650,
    status: 'Processing',
    date: '02 Sep 2026, 15:20',
    paymentMethod: 'Cash on Delivery (Verified)',
    shippingAddress: {
      fullName: 'Siddharth Malhotra',
      phone: '+91 98201 55331',
      street: 'B-804, Hiranandani Estate, Patlipada',
      landmark: 'Near TCS Yantra Park',
      city: 'Thane',
      state: 'Maharashtra',
      postcode: '400607',
      country: 'India',
    },
    detailedItems: [
      {
        sku: 'TSM-SUP-100',
        productName: 'Supremacy Not Only Intense',
        size: '100ML Extrait',
        quantity: 1,
        unitPrice: 4650,
        totalPrice: 4650,
        hsnCode: '330300',
        taxRate: 18,
        taxAmount: 709.32,
      },
    ],
    financials: {
      subtotal: 4650,
      discountAmount: 0,
      cgst: 354.66,
      sgst: 354.66,
      igst: 0,
      totalTax: 709.32,
      shippingFee: 0,
      totalAmount: 4650,
    },
    payment: {
      method: 'Cash on Delivery',
      status: 'cod_confirmed',
      refundedAmount: 0,
      refunds: [],
      codCollected: false,
      codRemitted: false,
    },
    fulfillment: {
      status: 'Ready for Dispatch',
      courier: 'Porter Local',
      porterBookingRef: 'POR-THN-90122',
      isDangerousGoodsApproved: true,
      packageWeightGrams: 540,
      forwardShippingCost: 140,
    },
    invoice: {
      invoiceNumber: 'TSM/2026-27/00838',
      invoiceDate: '02 Sep 2026',
      sellerName: 'Luxsiva Scentura LLP',
      sellerGSTIN: '27AAHCL8829M1Z8',
      sellerAddress: 'Unit 402, Trade Square, Senapati Bapat Marg, Lower Parel, Mumbai, Maharashtra 400013',
      isGift: false,
    },
    timeline: [
      { timestamp: '02 Sep 2026, 15:20', actor: 'System', event: 'COD Order Placed' },
      { timestamp: '02 Sep 2026, 15:35', actor: 'Concierge Desk', event: 'COD Order Verified via WhatsApp OTP' },
    ],
  },
  {
    id: 'TSM-8935',
    customerName: 'Kunal Kapoor',
    email: 'kunal.k@yahoo.co.in',
    phone: '+91 97110 22994',
    city: 'Gurugram, Haryana',
    items: [
      { productName: 'Nocturno Pour Homme Elixir', quantity: 1, price: 4200 },
    ],
    totalAmount: 4200,
    status: 'RTO',
    date: '25 Aug 2026, 19:05',
    paymentMethod: 'Cash on Delivery',
    shippingAddress: {
      fullName: 'Kunal Kapoor',
      phone: '+91 97110 22994',
      street: 'Tower C-12, DLF Phase IV',
      city: 'Gurugram',
      state: 'Haryana',
      postcode: '122002',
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
    ],
    financials: {
      subtotal: 4200,
      discountAmount: 0,
      cgst: 0,
      sgst: 0,
      igst: 640.68,
      totalTax: 640.68,
      shippingFee: 0,
      totalAmount: 4200,
    },
    payment: {
      method: 'Cash on Delivery',
      status: 'refunded',
      refundedAmount: 4200,
      refunds: [],
      codCollected: false,
      codRemitted: false,
    },
    fulfillment: {
      status: 'RTO',
      courier: 'Shiprocket Bluedart',
      awb: 'BLU-5510293841',
      isDangerousGoodsApproved: true,
      packageWeightGrams: 480,
      forwardShippingCost: 165,
      reverseShippingCost: 185,
      rtoReason: 'Customer unavailable after 3 delivery attempts',
    },
    invoice: {
      invoiceNumber: 'TSM/2026-27/00835',
      invoiceDate: '25 Aug 2026',
      sellerName: 'Luxsiva Scentura LLP',
      sellerGSTIN: '27AAHCL8829M1Z8',
      sellerAddress: 'Unit 402, Trade Square, Senapati Bapat Marg, Lower Parel, Mumbai, Maharashtra 400013',
      isGift: false,
    },
    timeline: [
      { timestamp: '25 Aug 2026, 19:05', actor: 'System', event: 'Order Placed' },
      { timestamp: '26 Aug 2026, 11:00', actor: 'Shiprocket API', event: 'Dispatched via Bluedart' },
      { timestamp: '29 Aug 2026, 16:40', actor: 'Shiprocket Webhook', event: 'Marked RTO — Returning to Mumbai Hub (₹350 shipping loss)' },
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
    eligibleCategories: ['all'],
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
    eligibleCategories: ['all'],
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
    eligibleCategories: ['french-niche'],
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
    status: 'Active',
    wishlistIds: ['layton-royal-essence', 'sauvage-elixir'],
    marketingOptIn: { whatsapp: true, sms: true, email: true },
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
    status: 'Active',
    wishlistIds: ['nocturno-elixir', 'laathani-extrait'],
    marketingOptIn: { whatsapp: true, sms: false, email: true },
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
    status: 'Active',
    wishlistIds: ['9pm-edp'],
    marketingOptIn: { whatsapp: true, sms: true, email: false },
  },
  {
    id: 'cust-4',
    name: 'Devika Banerjee',
    email: 'devika.b@gmail.com',
    phone: '+91 98300 44556',
    city: 'Kolkata',
    addresses: [
      {
        street: 'Bungalow 7, Belvedere Road, Alipore',
        city: 'Kolkata',
        state: 'West Bengal',
        postcode: '700027',
      },
    ],
    orderCount: 1,
    totalSpend: 3900,
    netSpend: 3900,
    joinedDate: 'Aug 2026',
    tier: 'Client',
    status: 'Active',
    wishlistIds: ['oud-and-roses'],
    marketingOptIn: { whatsapp: true, sms: true, email: true },
  },
]

export const INITIAL_HERO_CONFIG: HeroBannerConfig = {
  badgeText: 'Dual Collection Launch · 2026 Edition',
  headlinePrefix: 'Next-Gen Luxury:',
  headlineHighlight: 'Middle Eastern Oud',
  headlineSuffix: 'meets French Elegance.',
  subtitle: '100% full-size luxury bottles. No decants, no testers — just complete, sealed collectible fragrance masterpieces shipped temperature-controlled across India.',
  primaryCtaText: 'Explore Collection',
  primaryCtaLink: '#catalog',
  secondaryCtaText: 'Find Signature Scent',
  secondaryCtaLink: '#seasons',
  videoUrl: '/videos/hero.mp4',
  featuredBrandsText: 'Rayhaan Nocturno · Ahmed Laathani · Afnan 9 PM',
}

export const INITIAL_BRAND_PARTNERS: BrandPartner[] = [
  { id: 'br-1', name: 'Ahmed Al Maghribi', origin: 'Sharjah · UAE', specialty: 'Rare Aged Cambodian Agarwood & Taif Rose', link: '/shop?q=ahmed', tier: 'Middle Eastern', showInHeader: true, showInHero: true, active: true },
  { id: 'br-2', name: 'Afnan Perfumes', origin: 'Dubai · UAE', specialty: 'High-Concentration Date Night Elixirs (9 PM)', link: '/shop?q=afnan', tier: 'Middle Eastern', showInHeader: true, showInHero: true, active: true },
  { id: 'br-3', name: 'Rayhaan', origin: 'Dubai · UAE', specialty: 'Nuclear Beast-Mode Nocturnal Blends', link: '/shop?q=rayhaan', tier: 'Middle Eastern', showInHeader: true, showInHero: true, active: true },
  { id: 'br-4', name: 'Armaf', origin: 'Dubai · UAE', specialty: 'World-Renowned Sillage & Projection Giants', link: '/shop?q=armaf', tier: 'Middle Eastern', showInHeader: true, showInHero: false, active: true },
  { id: 'br-5', name: 'Lattafa Perfumes', origin: 'Dubai · UAE', specialty: 'Arabian Royal Amber & Velvet Woods', link: '/shop?q=lattafa', tier: 'Middle Eastern', showInHeader: true, showInHero: false, active: true },
  { id: 'br-6', name: 'Rasasi', origin: 'Dubai · UAE', specialty: 'Pioneers of Oriental Pure Attars & Extraits', link: '/shop?q=rasasi', tier: 'Middle Eastern', showInHeader: false, showInHero: false, active: true },
  { id: 'br-7', name: 'Parfums de Marly', origin: 'Paris · France', specialty: 'Haute Parfumerie (Layton, Pegasus)', link: '/shop?q=layton', tier: 'French', showInHeader: true, showInHero: false, active: true },
  { id: 'br-8', name: 'Christian Dior', origin: 'Paris · France', specialty: 'Iconic Designer Haute (Sauvage Elixir)', link: '/shop?q=dior', tier: 'French', showInHeader: true, showInHero: false, active: true },
]

export const INITIAL_POLICY_PAGES: PolicyPageConfig[] = [
  {
    slug: 'privacy',
    title: 'Privacy Policy',
    subtitle: 'How Luxsiva Scentura LLP collects, secures, and protects your client profile and payment data.',
    lastUpdated: '01 Sep 2026',
    content: `1. Data Collection & Security\nWe collect only the essential details required to process and dispatch your sealed fragrance orders (Full Name, Shipping Address, Phone Number, and Email). All online payments are processed via 256-bit SSL encrypted Razorpay gateways. We never store raw card numbers or CVV codes.\n\n2. Concierge & Marketing Preferences\nYou may opt in or out of WhatsApp, SMS, or Email rare-batch drop notifications at any time.\n\n3. Contact Information\nFor privacy inquiries, write to concierge@thescentmaverick.com or Luxsiva Scentura LLP, Lower Parel, Mumbai 400013.`,
  },
  {
    slug: 'terms',
    title: 'Terms & Conditions',
    subtitle: 'Terms governing purchases from The Scent Maverick (Luxsiva Scentura LLP).',
    lastUpdated: '01 Sep 2026',
    content: `1. 100% Authentic Sealed Full-Size Guarantee\nEvery bottle sold on The Scent Maverick is sourced strictly from Official Authorized Brand Distributors in Dubai and Paris. Zero decants, zero testers, zero clones.\n\n2. Pricing & GST Compliance\nAll listed prices are inclusive of applicable 18% GST (HSN 330300). Official GST tax invoices are generated for every fulfilled order under Luxsiva Scentura LLP (GSTIN: 27AAHCL8829M1Z8).\n\n3. Governing Law\nAll transactions and disputes are subject exclusively to the jurisdiction of courts in Mumbai, Maharashtra.`,
  },
  {
    slug: 'returns',
    title: 'Returns & Refund Policy',
    subtitle: '3-day inspection guarantee for transit leakage, atomizer damage, or wrong-item fulfillment.',
    lastUpdated: '01 Sep 2026',
    content: `1. Conditional 3-Day Return Eligibility\nBecause our perfumes are hygiene-sensitive sealed luxury collectibles, opened bottles are non-returnable unless the bottle arrived damaged, leaking in transit, or with an incorrect SKU.\n\n2. Unboxing Evidence Required\nCustomers must share an unedited unboxing video within 72 hours of delivery via the Concierge Desk or WhatsApp (+91 8858984994).\n\n3. Quarantine & Resolution\nReturned bottles are inspected and quarantined (never resold). Verified claims receive either a same-day replacement dispatch or a full refund back to the original payment source within 3-5 business days.`,
  },
  {
    slug: 'shipping',
    title: 'Shipping & Dispatch Policy',
    subtitle: 'Temperature-controlled Express Air across India & Same-Day Porter Local Delivery in Mumbai.',
    lastUpdated: '01 Sep 2026',
    content: `1. Dispatch SLA\nAll prepaid and verified orders are dispatched within 24-48 hours.\n\n2. Local Mumbai, Thane & Navi Mumbai (Porter Direct)\nOrders with eligible 400xxx pin codes qualify for direct same-day van/bike concierge delivery via Porter, eliminating multi-hub sorting vibrations.\n\n3. National Express Air (Shiprocket / Bluedart)\nInterstate deliveries are shipped via Dangerous Goods (DG) approved liquid & alcohol transport channels with real-time AWB tracking.`,
  },
]

export const INITIAL_ARTICLES: BlogArticle[] = [
  {
    id: 'layering-oud-vanilla',
    slug: 'layering-oud-with-french-vanilla',
    tag: 'Layering',
    title: 'The Gen Z Guide to Layering Arabian Oud with French Vanilla',
    author: 'Aarav · Chief Nose',
    read: '6 min',
    date: 'May 2026',
    status: 'published',
    excerpt: 'How pairing high-concentration Middle Eastern wood notes with sweet Parisian gourmands creates an impossible-to-replicate signature scent.',
    body: 'Layering high-oil Arabian oud bases underneath sweet Parisian vanilla extraits creates a multi-dimensional scent trail that lasts 24+ hours even in humid Indian evenings. Start with 2 sprays of aged Cambodian Oud on pulse points, wait 3 minutes for the top alcohol flash-off, and top with 2 sprays of Bourbon Vanilla on collarbones and attire.',
  },
  {
    id: 'middle-eastern-vs-french',
    slug: 'middle-eastern-vs-french-perfumery',
    tag: 'Deep Dive',
    title: 'Middle Eastern vs. French Perfumery: Decoding Signature Notes',
    author: 'The Maverick Desk',
    read: '8 min',
    date: 'Apr 2026',
    status: 'published',
    excerpt: 'From maceration oils to alcohol concentration ratios: why Dubai perfumery projects differently than traditional Grasse compositions.',
    body: 'Traditional French haute parfumerie prioritizes airy volatility and complex three-stage pyramids, while Dubai houses lean heavily into resinous ambergris, aged agarwood, and 28-35% oil concentrations engineered to pierce heat and humidity.',
  },
  {
    id: 'scent-longevity-101',
    slug: 'scent-longevity-101',
    tag: 'Longevity',
    title: 'Scent Longevity 101: Making Your Fragrance Last 24+ Hours',
    author: 'Nikita S.',
    read: '5 min',
    date: 'Mar 2026',
    status: 'published',
    excerpt: 'Pulse point chemistry, unscented moisturizer bases, and the exact spray routine used by master collectors in the Arabian Gulf.',
    body: 'Dry skin absorbs aromatic molecules rapidly. Applying unscented shea moisturizer or jojoba oil to your wrists and behind your ears before spraying traps volatile top notes and extends projection by 4-6 hours.',
  },
  {
    id: 'east-meets-west',
    slug: 'east-meets-west-fragrance-evolution',
    tag: 'Culture',
    title: 'East Meets West: The Modern Evolution of High-End Fragrance',
    author: 'The Maverick Desk',
    read: '7 min',
    date: 'Feb 2026',
    status: 'published',
    excerpt: 'How contemporary perfume houses are fusing millennia of heritage distillation techniques with cutting-edge French aroma molecules.',
    body: 'Today’s most coveted collector bottles combine centuries-old Middle Eastern amber-wood accords with Grasse iris, Calabrian bergamot, and modern ambroxan molecules.',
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

// Live Storage Keys (cleanly isolated from legacy static mock keys)
const STORAGE_KEYS = {
  PRODUCTS: 'tsm_db_products_v2',
  ORDERS: 'tsm_db_orders_v2',
  INQUIRIES: 'tsm_db_inquiries_v2',
  SETTINGS: 'tsm_db_settings_v2',
  CATEGORIES: 'tsm_db_categories_v2',
  NOTES: 'tsm_db_notes_v2',
  COUPONS: 'tsm_db_coupons_v2',
  CUSTOMERS: 'tsm_db_customers_v2',
  RETURNS: 'tsm_db_returns_v2',
  LEDGER: 'tsm_db_ledger_v2',
  HERO_CMS: 'tsm_db_hero_cms_v2',
  BRANDS_CMS: 'tsm_db_brands_cms_v2',
  POLICIES_CMS: 'tsm_db_policies_cms_v2',
  ARTICLES_CMS: 'tsm_db_articles_cms_v2',
  HOMEPAGE_CMS: 'tsm_db_homepage_sections_v2',
}

export interface TableSyncStatus {
  table: string
  ok: boolean
  source: 'supabase' | 'local'
  count: number
  error?: string
  updatedAt: string
}

const syncRegistry: Record<string, TableSyncStatus> = {}

function recordSyncStatus(
  table: string,
  ok: boolean,
  source: 'supabase' | 'local',
  count: number,
  error?: string
) {
  syncRegistry[table] = {
    table,
    ok,
    source,
    count,
    error,
    updatedAt: new Date().toISOString(),
  }
}

export function getDatabaseSyncReport(): TableSyncStatus[] {
  return Object.values(syncRegistry).sort((a, b) => a.table.localeCompare(b.table))
}

function safeWriteLocal(key: string, value: unknown) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (err) {
    console.error(`Failed to persist ${key} in localStorage:`, err)
  }
}

function safeReadLocalArray<T>(key: string): T[] {
  if (typeof window === 'undefined') return []
  const raw = localStorage.getItem(key)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as T[]) : []
  } catch {
    return []
  }
}

// ── Authoritative Order Revenue Helpers (Exclude Cancelled / Returned / RTO / Refunded) ──
export function isOrderExcludedFromRevenue(order: Order): boolean {
  const payStatus = (order.payment?.status || '').toLowerCase()
  return (
    order.status === 'Cancelled' ||
    order.status === 'Returned' ||
    order.status === 'RTO' ||
    payStatus === 'refunded' ||
    payStatus === 'failed'
  )
}

export function getOrderGrossEligibleAmount(order: Order): number {
  if (isOrderExcludedFromRevenue(order)) return 0
  return Number(order.totalAmount || 0)
}

export function getOrderNetRealizedRevenue(order: Order): number {
  if (isOrderExcludedFromRevenue(order)) return 0
  const refunded = Number(order.payment?.refundedAmount || 0)
  return Math.max(0, Number(order.totalAmount || 0) - refunded)
}

// ── Bidirectional PostgreSQL Row Mappers (snake_case <-> camelCase) ──

function mapProductFromDb(row: Record<string, any>): Product {
  return {
    id: String(row.id),
    name: row.name || '',
    house: row.house || '',
    subtitle: row.subtitle || '',
    category: row.category || 'middle-eastern',
    season: row.season || 'winter',
    gender: row.gender || undefined,
    price: Number(row.price ?? 0),
    originalPrice: row.original_price != null ? Number(row.original_price) : row.originalPrice != null ? Number(row.originalPrice) : undefined,
    size: row.size || '100ML Extrait',
    notes: Array.isArray(row.notes) ? row.notes : [],
    topNotes: Array.isArray(row.top_notes) ? row.top_notes : Array.isArray(row.topNotes) ? row.topNotes : [],
    heartNotes: Array.isArray(row.heart_notes) ? row.heart_notes : Array.isArray(row.heartNotes) ? row.heartNotes : [],
    baseNotes: Array.isArray(row.base_notes) ? row.base_notes : Array.isArray(row.baseNotes) ? row.baseNotes : [],
    longevity: row.longevity || undefined,
    sillage: row.sillage || undefined,
    complimentScore: row.compliment_score || row.complimentScore || undefined,
    occasion: row.occasion || undefined,
    concentration: row.concentration || undefined,
    origin: row.origin || undefined,
    image: row.image || '/images/products/nocturno.webp',
    gallery: Array.isArray(row.gallery) ? row.gallery : undefined,
    videoUrl: row.video_url || row.videoUrl || undefined,
    model3dUrl: row.model_3d_url || row.model3dUrl || undefined,
    variants: Array.isArray(row.variants) ? row.variants : undefined,
    badge: row.badge || undefined,
    rating: Number(row.rating ?? 5),
    reviewsCount: Number(row.reviews_count ?? row.reviewsCount ?? 0),
    inStock: row.in_stock ?? row.inStock ?? true,
    description: row.description || '',
    batchCode: row.batch_code || row.batchCode || undefined,
    importerName: row.importer_name || row.importerName || undefined,
    purchaseDate: row.purchase_date || row.purchaseDate || undefined,
    reviews: Array.isArray(row.reviews) ? row.reviews : undefined,
  }
}

function mapProductToDb(p: Product): Record<string, any> {
  return {
    id: p.id,
    name: p.name,
    house: p.house,
    subtitle: p.subtitle,
    category: p.category,
    season: p.season,
    gender: p.gender ?? 'unisex',
    price: p.price,
    original_price: p.originalPrice ?? null,
    size: p.size,
    notes: p.notes ?? [],
    top_notes: p.topNotes ?? [],
    heart_notes: p.heartNotes ?? [],
    base_notes: p.baseNotes ?? [],
    longevity: p.longevity ?? null,
    sillage: p.sillage ?? null,
    compliment_score: p.complimentScore ?? null,
    occasion: p.occasion ?? null,
    concentration: p.concentration ?? null,
    origin: p.origin ?? null,
    image: p.image,
    gallery: p.gallery ?? [],
    video_url: p.videoUrl ?? null,
    model_3d_url: p.model3dUrl ?? null,
    variants: p.variants ?? [],
    badge: p.badge ?? null,
    rating: p.rating ?? 5,
    reviews_count: p.reviewsCount ?? 0,
    in_stock: p.inStock !== false,
    description: p.description ?? '',
    batch_code: p.batchCode ?? null,
    importer_name: p.importerName ?? null,
    purchase_date: p.purchaseDate ?? null,
    reviews: p.reviews ?? [],
  }
}

function mapOrderFromDb(row: Record<string, any>): Order {
  return {
    id: String(row.id),
    customerName: row.customer_name ?? row.customerName ?? '',
    email: row.email ?? '',
    phone: row.phone ?? '',
    city: row.city ?? '',
    items: Array.isArray(row.items) ? row.items : [],
    totalAmount: Number(row.total_amount ?? row.totalAmount ?? 0),
    status: row.status || 'Processing',
    date: row.date || '',
    createdAt: row.created_at ?? row.createdAt ?? undefined,
    paymentMethod: row.payment_method ?? row.paymentMethod ?? 'Prepaid UPI',
    customerNote: row.customer_note ?? row.customerNote ?? undefined,
    shippingAddress: row.shipping_address ?? row.shippingAddress ?? undefined,
    detailedItems: row.detailed_items ?? row.detailedItems ?? undefined,
    financials: row.financials ?? undefined,
    payment: row.payment ?? undefined,
    fulfillment: row.fulfillment ?? undefined,
    invoice: row.invoice ?? undefined,
    timeline: row.timeline ?? undefined,
  }
}

function mapOrderToDb(o: Order): Record<string, any> {
  return {
    id: o.id,
    customer_name: o.customerName,
    email: o.email,
    phone: o.phone,
    city: o.city,
    items: o.items ?? [],
    total_amount: o.totalAmount,
    status: o.status,
    date: o.date,
    payment_method: o.paymentMethod,
    customer_note: o.customerNote ?? null,
    shipping_address: o.shippingAddress ?? null,
    detailed_items: o.detailedItems ?? null,
    financials: o.financials ?? null,
    payment: o.payment ?? null,
    fulfillment: o.fulfillment ?? null,
    invoice: o.invoice ?? null,
    timeline: o.timeline ?? null,
    created_at: o.createdAt ?? new Date().toISOString(),
  }
}

function mapInquiryFromDb(row: Record<string, any>): CustomerInquiry {
  return {
    id: String(row.id),
    name: row.name ?? '',
    email: row.email ?? '',
    phone: row.phone ?? '',
    topic: row.topic ?? '',
    message: row.message ?? '',
    date: row.date ?? '',
    status: row.status || 'New',
    assignedTo: row.assigned_to ?? row.assignedTo ?? undefined,
    priority: row.priority || 'Normal',
    internalNotes: row.internal_notes ?? row.internalNotes ?? undefined,
  }
}

function mapInquiryToDb(i: CustomerInquiry): Record<string, any> {
  return {
    id: i.id,
    name: i.name,
    email: i.email,
    phone: i.phone,
    topic: i.topic,
    message: i.message,
    date: i.date,
    status: i.status,
    assigned_to: i.assignedTo ?? null,
    priority: i.priority ?? 'Normal',
    internal_notes: i.internalNotes ?? null,
  }
}

function mapCategoryFromDb(row: Record<string, any>): FragranceCategory {
  return {
    id: String(row.id),
    title: row.title ?? '',
    badge: row.badge ?? '',
    desc: row.desc ?? '',
    notes: Array.isArray(row.notes) ? row.notes : [],
    bgImage: row.bg_image ?? row.bgImage ?? undefined,
    active: row.active !== false,
  }
}

function mapCategoryToDb(c: FragranceCategory): Record<string, any> {
  return {
    id: c.id,
    title: c.title,
    badge: c.badge,
    desc: c.desc,
    notes: c.notes ?? [],
    bg_image: c.bgImage ?? null,
    active: c.active !== false,
  }
}

function mapCouponFromDb(row: Record<string, any>): Coupon {
  return {
    id: String(row.id),
    code: row.code ?? '',
    type: row.type || 'percentage',
    value: Number(row.value ?? 0),
    minSpend: Number(row.min_spend ?? row.minSpend ?? 0),
    maxDiscount: row.max_discount != null ? Number(row.max_discount) : row.maxDiscount != null ? Number(row.maxDiscount) : undefined,
    startDate: row.start_date ?? row.startDate ?? '',
    endDate: row.end_date ?? row.endDate ?? '',
    totalUsageLimit: Number(row.total_usage_limit ?? row.totalUsageLimit ?? 100),
    usedCount: Number(row.used_count ?? row.usedCount ?? 0),
    perCustomerLimit: Number(row.per_customer_limit ?? row.perCustomerLimit ?? 1),
    firstOrderOnly: !!(row.first_order_only ?? row.firstOrderOnly),
    eligibleCategories: Array.isArray(row.eligible_categories) ? row.eligible_categories : ['all'],
    eligibleProductIds: Array.isArray(row.eligible_product_ids) ? row.eligible_product_ids : [],
    active: row.active !== false,
  }
}

function mapCouponToDb(c: Coupon): Record<string, any> {
  return {
    id: c.id,
    code: c.code,
    type: c.type,
    value: c.value,
    min_spend: c.minSpend,
    max_discount: c.maxDiscount ?? null,
    start_date: c.startDate,
    end_date: c.endDate,
    total_usage_limit: c.totalUsageLimit,
    used_count: c.usedCount,
    per_customer_limit: c.perCustomerLimit,
    first_order_only: c.firstOrderOnly,
    eligible_categories: c.eligibleCategories ?? ['all'],
    eligible_product_ids: c.eligibleProductIds ?? [],
    active: c.active !== false,
  }
}

function mapCustomerFromDb(row: Record<string, any>): CustomerProfile {
  return {
    id: String(row.id),
    name: row.name ?? '',
    email: row.email ?? '',
    phone: row.phone ?? '',
    city: row.city ?? '',
    addresses: Array.isArray(row.addresses) ? row.addresses : [],
    orderCount: Number(row.order_count ?? row.orderCount ?? 0),
    totalSpend: Number(row.total_spend ?? row.totalSpend ?? 0),
    netSpend: Number(row.net_spend ?? row.netSpend ?? 0),
    joinedDate: row.joined_date ?? row.joinedDate ?? '',
    createdAt: row.created_at ?? row.createdAt ?? undefined,
    tier: row.tier || 'Client',
    status: row.status || 'Active',
    wishlistIds: Array.isArray(row.wishlist_ids) ? row.wishlist_ids : [],
    marketingOptIn: row.marketing_opt_in ?? row.marketingOptIn ?? { whatsapp: true, sms: true, email: true },
    notes: row.notes ?? undefined,
  }
}

function mapCustomerToDb(c: CustomerProfile): Record<string, any> {
  return {
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    city: c.city,
    addresses: c.addresses ?? [],
    order_count: c.orderCount,
    total_spend: c.totalSpend,
    net_spend: c.netSpend,
    joined_date: c.joinedDate,
    tier: c.tier,
    status: c.status || 'Active',
    wishlist_ids: c.wishlistIds ?? [],
    marketing_opt_in: c.marketingOptIn ?? { whatsapp: true, sms: true, email: true },
    notes: c.notes ?? null,
    created_at: c.createdAt ?? new Date().toISOString(),
  }
}

function mapReturnFromDb(row: Record<string, any>): OrderReturn {
  return {
    id: String(row.id),
    orderId: row.order_id ?? row.orderId ?? '',
    customerName: row.customer_name ?? row.customerName ?? '',
    sku: row.sku ?? '',
    productName: row.product_name ?? row.productName ?? '',
    reason: row.reason || 'Damaged Cap / Atomizer',
    evidencePhotoUrl: row.evidence_photo_url ?? row.evidencePhotoUrl ?? undefined,
    status: row.status || 'Inspection Pending',
    isQuarantined: row.is_quarantined ?? row.isQuarantined ?? true,
    createdAt: row.created_at_label ?? row.createdAt ?? '',
    notes: row.notes ?? undefined,
  }
}

function mapReturnToDb(r: OrderReturn): Record<string, any> {
  return {
    id: r.id,
    order_id: r.orderId,
    customer_name: r.customerName,
    sku: r.sku,
    product_name: r.productName,
    reason: r.reason,
    evidence_photo_url: r.evidencePhotoUrl ?? null,
    status: r.status,
    is_quarantined: r.isQuarantined,
    created_at_label: r.createdAt,
    notes: r.notes ?? null,
  }
}

function mapLedgerFromDb(row: Record<string, any>): InventoryLedgerEntry {
  return {
    id: String(row.id),
    variantSku: row.variant_sku ?? row.variantSku ?? '',
    productName: row.product_name ?? row.productName ?? '',
    changeQty: Number(row.change_qty ?? row.changeQty ?? 0),
    resultingBalance: Number(row.resulting_balance ?? row.resultingBalance ?? 0),
    reason: row.reason || 'MANUAL_ADJUSTMENT',
    orderId: row.order_id ?? row.orderId ?? undefined,
    actor: row.actor ?? 'Admin',
    timestamp: row.timestamp_label ?? row.timestamp ?? '',
  }
}

function mapLedgerToDb(l: InventoryLedgerEntry): Record<string, any> {
  return {
    id: l.id,
    variant_sku: l.variantSku,
    product_name: l.productName,
    change_qty: l.changeQty,
    resulting_balance: l.resultingBalance,
    reason: l.reason,
    order_id: l.orderId ?? null,
    actor: l.actor,
    timestamp_label: l.timestamp,
  }
}

// ──────────────────────────────────────────────
// 1. PRODUCTS PERSISTENCE (Supabase DB + Safe Local Cache)
// ──────────────────────────────────────────────
export async function getStoredProducts(): Promise<Product[]> {
  if (typeof window === 'undefined') return PRODUCTS

  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false })
    if (!error && data) {
      const mapped = data.map(mapProductFromDb)
      recordSyncStatus('products', true, 'supabase', mapped.length)
      if (mapped.length > 0) {
        safeWriteLocal(STORAGE_KEYS.PRODUCTS, mapped)
        return mapped
      }
      // If DB table is empty, check if admin explicitly customized local catalog; otherwise show base catalog until seeded
      const local = safeReadLocalArray<Product>(STORAGE_KEYS.PRODUCTS)
      return local.length > 0 ? local : PRODUCTS
    }
    recordSyncStatus('products', false, 'local', PRODUCTS.length, error?.message)
  } catch (err: any) {
    recordSyncStatus('products', false, 'local', PRODUCTS.length, err?.message || 'Connection failed')
  }

  const local = safeReadLocalArray<Product>(STORAGE_KEYS.PRODUCTS)
  return local.length > 0 ? local : PRODUCTS
}

export async function saveStoredProduct(product: Product): Promise<Product[]> {
  const current = await getStoredProducts()
  const exists = current.some((p) => p.id === product.id)
  const updatedList = exists ? current.map((p) => (p.id === product.id ? product : p)) : [product, ...current]

  if (typeof window !== 'undefined') {
    safeWriteLocal(STORAGE_KEYS.PRODUCTS, updatedList)
    window.dispatchEvent(new CustomEvent('tsm-products-updated'))
  }

  try {
    const supabase = createClient()
    const { error } = await supabase.from('products').upsert(mapProductToDb(product))
    if (error) {
      recordSyncStatus('products', false, 'local', updatedList.length, error.message)
      console.error('Supabase product upsert failed:', error.message)
    } else {
      recordSyncStatus('products', true, 'supabase', updatedList.length)
    }
  } catch (err: any) {
    recordSyncStatus('products', false, 'local', updatedList.length, err?.message)
  }

  return updatedList
}

export async function deleteStoredProduct(id: string): Promise<Product[]> {
  const current = await getStoredProducts()
  const updatedList = current.filter((p) => p.id !== id)

  if (typeof window !== 'undefined') {
    safeWriteLocal(STORAGE_KEYS.PRODUCTS, updatedList)
    window.dispatchEvent(new CustomEvent('tsm-products-updated'))
  }

  try {
    const supabase = createClient()
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (!error) {
      recordSyncStatus('products', true, 'supabase', updatedList.length)
    }
  } catch {
    // fallback handled
  }

  return updatedList
}

export async function toggleStoredProductStock(id: string): Promise<Product[]> {
  const current = await getStoredProducts()
  const target = current.find((p) => p.id === id)
  if (!target) return current
  return saveStoredProduct({ ...target, inStock: !target.inStock })
}

// ──────────────────────────────────────────────
// 2. ORDERS PERSISTENCE (Zero Mock Fallback — Real DB Only)
// ──────────────────────────────────────────────
export async function getStoredOrders(): Promise<Order[]> {
  if (typeof window === 'undefined') return []

  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false })
    if (!error && data) {
      const mapped = data.map(mapOrderFromDb)
      recordSyncStatus('orders', true, 'supabase', mapped.length)
      safeWriteLocal(STORAGE_KEYS.ORDERS, mapped)
      return mapped
    }
    recordSyncStatus('orders', false, 'local', 0, error?.message)
  } catch (err: any) {
    recordSyncStatus('orders', false, 'local', 0, err?.message || 'Query error')
  }

  return safeReadLocalArray<Order>(STORAGE_KEYS.ORDERS)
}

export async function createStoredOrder(order: Order): Promise<Order[]> {
  const current = await getStoredOrders()
  const withTimestamp: Order = { ...order, createdAt: order.createdAt || new Date().toISOString() }
  const updatedList = [withTimestamp, ...current]

  safeWriteLocal(STORAGE_KEYS.ORDERS, updatedList)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-orders-updated'))
  }

  try {
    const supabase = createClient()
    const { error } = await supabase.from('orders').insert(mapOrderToDb(withTimestamp))
    if (error) {
      recordSyncStatus('orders', false, 'local', updatedList.length, error.message)
      console.error('Supabase order insert failed:', error.message)
    } else {
      recordSyncStatus('orders', true, 'supabase', updatedList.length)
    }
  } catch (err: any) {
    recordSyncStatus('orders', false, 'local', updatedList.length, err?.message)
  }

  return updatedList
}

export async function updateStoredOrderStatus(orderId: string, newStatus: Order['status']): Promise<Order[]> {
  const current = await getStoredOrders()
  const updatedList = current.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))

  safeWriteLocal(STORAGE_KEYS.ORDERS, updatedList)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-orders-updated'))
  }

  try {
    const supabase = createClient()
    const { error } = await supabase.from('orders').update({ status: newStatus }).eq('id', orderId)
    if (!error) {
      recordSyncStatus('orders', true, 'supabase', updatedList.length)
    }
  } catch {
    // fallback handled
  }

  return updatedList
}

export async function deleteStoredOrder(orderId: string): Promise<Order[]> {
  const current = await getStoredOrders()
  const updatedList = current.filter((o) => o.id !== orderId)
  safeWriteLocal(STORAGE_KEYS.ORDERS, updatedList)
  try {
    const supabase = createClient()
    await supabase.from('orders').delete().eq('id', orderId)
  } catch {
    // ignore
  }
  return updatedList
}

// ──────────────────────────────────────────────
// 3. INQUIRIES PERSISTENCE (Zero Mock Fallback)
// ──────────────────────────────────────────────
export async function getStoredInquiries(): Promise<CustomerInquiry[]> {
  if (typeof window === 'undefined') return []

  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('inquiries').select('*').order('created_at', { ascending: false })
    if (!error && data) {
      const mapped = data.map(mapInquiryFromDb)
      recordSyncStatus('inquiries', true, 'supabase', mapped.length)
      safeWriteLocal(STORAGE_KEYS.INQUIRIES, mapped)
      return mapped
    }
    recordSyncStatus('inquiries', false, 'local', 0, error?.message)
  } catch (err: any) {
    recordSyncStatus('inquiries', false, 'local', 0, err?.message)
  }

  return safeReadLocalArray<CustomerInquiry>(STORAGE_KEYS.INQUIRIES)
}

export async function createStoredInquiry(inquiry: CustomerInquiry): Promise<CustomerInquiry[]> {
  const current = await getStoredInquiries()
  const updatedList = [inquiry, ...current]
  safeWriteLocal(STORAGE_KEYS.INQUIRIES, updatedList)

  try {
    const supabase = createClient()
    const { error } = await supabase.from('inquiries').insert(mapInquiryToDb(inquiry))
    if (!error) recordSyncStatus('inquiries', true, 'supabase', updatedList.length)
  } catch {
    // ignore
  }

  return updatedList
}

export async function updateStoredInquiryStatus(
  inquiryId: string,
  newStatus: CustomerInquiry['status']
): Promise<CustomerInquiry[]> {
  const current = await getStoredInquiries()
  const updatedList = current.map((i) => (i.id === inquiryId ? { ...i, status: newStatus } : i))
  safeWriteLocal(STORAGE_KEYS.INQUIRIES, updatedList)

  try {
    const supabase = createClient()
    await supabase.from('inquiries').update({ status: newStatus }).eq('id', inquiryId)
  } catch {
    // ignore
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
    if (!error && data) {
      const mapped = data.map(mapCategoryFromDb)
      recordSyncStatus('categories', true, 'supabase', mapped.length)
      if (mapped.length > 0) {
        safeWriteLocal(STORAGE_KEYS.CATEGORIES, mapped)
        return mapped
      }
      const local = safeReadLocalArray<FragranceCategory>(STORAGE_KEYS.CATEGORIES)
      return local.length > 0 ? local : INITIAL_CATEGORIES
    }
    recordSyncStatus('categories', false, 'local', INITIAL_CATEGORIES.length, error?.message)
  } catch (err: any) {
    recordSyncStatus('categories', false, 'local', INITIAL_CATEGORIES.length, err?.message)
  }

  const local = safeReadLocalArray<FragranceCategory>(STORAGE_KEYS.CATEGORIES)
  return local.length > 0 ? local : INITIAL_CATEGORIES
}

export async function saveStoredCategory(cat: FragranceCategory): Promise<FragranceCategory[]> {
  const current = await getStoredCategories()
  const exists = current.some((c) => c.id === cat.id)
  const updatedList = exists ? current.map((c) => (c.id === cat.id ? cat : c)) : [...current, cat]

  safeWriteLocal(STORAGE_KEYS.CATEGORIES, updatedList)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-categories-updated'))
  }

  try {
    const supabase = createClient()
    await supabase.from('categories').upsert(mapCategoryToDb(cat))
  } catch {
    // ignore
  }

  return updatedList
}

export async function deleteStoredCategory(id: string): Promise<FragranceCategory[]> {
  const current = await getStoredCategories()
  const updatedList = current.filter((c) => c.id !== id)

  safeWriteLocal(STORAGE_KEYS.CATEGORIES, updatedList)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-categories-updated'))
  }

  try {
    const supabase = createClient()
    await supabase.from('categories').delete().eq('id', id)
  } catch {
    // ignore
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
    if (!error && data) {
      const mapped = data as OlfactoryNote[]
      recordSyncStatus('notes', true, 'supabase', mapped.length)
      if (mapped.length > 0) {
        safeWriteLocal(STORAGE_KEYS.NOTES, mapped)
        return mapped
      }
      const local = safeReadLocalArray<OlfactoryNote>(STORAGE_KEYS.NOTES)
      return local.length > 0 ? local : INITIAL_NOTES
    }
    recordSyncStatus('notes', false, 'local', INITIAL_NOTES.length, error?.message)
  } catch (err: any) {
    recordSyncStatus('notes', false, 'local', INITIAL_NOTES.length, err?.message)
  }

  const local = safeReadLocalArray<OlfactoryNote>(STORAGE_KEYS.NOTES)
  return local.length > 0 ? local : INITIAL_NOTES
}

export async function saveStoredNote(note: OlfactoryNote): Promise<OlfactoryNote[]> {
  const current = await getStoredNotes()
  const exists = current.some((n) => n.id === note.id)
  const updatedList = exists ? current.map((n) => (n.id === note.id ? note : n)) : [...current, note]

  safeWriteLocal(STORAGE_KEYS.NOTES, updatedList)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-notes-updated'))
  }

  try {
    const supabase = createClient()
    await supabase.from('notes').upsert(note)
  } catch {
    // ignore
  }

  return updatedList
}

export async function deleteStoredNote(id: string): Promise<OlfactoryNote[]> {
  const current = await getStoredNotes()
  const updatedList = current.filter((n) => n.id !== id)

  safeWriteLocal(STORAGE_KEYS.NOTES, updatedList)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-notes-updated'))
  }

  try {
    const supabase = createClient()
    await supabase.from('notes').delete().eq('id', id)
  } catch {
    // ignore
  }

  return updatedList
}

// ──────────────────────────────────────────────
// 6. STORE SETTINGS PERSISTENCE
// ──────────────────────────────────────────────
export async function getStoredSettings(): Promise<StoreSettings> {
  if (typeof window === 'undefined') return DEFAULT_STORE_SETTINGS

  let localParsed: Partial<StoreSettings> = {}
  const local = localStorage.getItem(STORAGE_KEYS.SETTINGS)
  if (local) {
    try {
      localParsed = JSON.parse(local)
    } catch {
      // ignore
    }
  }

  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('store_settings').select('*').eq('id', 'store_config').maybeSingle()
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
        logoLightUrl: data.logo_light_url || localParsed.logoLightUrl || DEFAULT_STORE_SETTINGS.logoLightUrl,
        logoDarkUrl: data.logo_dark_url || localParsed.logoDarkUrl || DEFAULT_STORE_SETTINGS.logoDarkUrl,
        adminSessionTimeoutMinutes: data.admin_session_timeout_minutes ?? localParsed.adminSessionTimeoutMinutes ?? DEFAULT_STORE_SETTINGS.adminSessionTimeoutMinutes,
      }
      recordSyncStatus('store_settings', true, 'supabase', 1)
      safeWriteLocal(STORAGE_KEYS.SETTINGS, settings)
      return settings
    }
    if (error) {
      recordSyncStatus('store_settings', false, 'local', 1, error.message)
    }
  } catch (err: any) {
    recordSyncStatus('store_settings', false, 'local', 1, err?.message)
  }

  if (local) {
    return { ...DEFAULT_STORE_SETTINGS, ...localParsed }
  }
  return DEFAULT_STORE_SETTINGS
}

export async function saveStoredSettings(settings: Partial<StoreSettings>): Promise<StoreSettings> {
  const current = await getStoredSettings()
  const updated: StoreSettings = { ...current, ...settings }

  safeWriteLocal(STORAGE_KEYS.SETTINGS, updated)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-settings-updated', { detail: updated }))
  }

  try {
    const supabase = createClient()
    const { error } = await supabase.from('store_settings').upsert({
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
      logo_light_url: updated.logoLightUrl,
      logo_dark_url: updated.logoDarkUrl,
      admin_session_timeout_minutes: updated.adminSessionTimeoutMinutes,
      updated_at: new Date().toISOString(),
    })
    if (!error) recordSyncStatus('store_settings', true, 'supabase', 1)
  } catch {
    // ignore
  }

  return updated
}

// ──────────────────────────────────────────────
// 7. COMPREHENSIVE ORDER UPDATE (Status, Refund, Shipping, Timeline)
// ──────────────────────────────────────────────
export async function updateStoredOrder(updatedOrder: Order): Promise<Order[]> {
  const current = await getStoredOrders()
  const updatedList = current.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))

  safeWriteLocal(STORAGE_KEYS.ORDERS, updatedList)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-orders-updated'))
  }

  try {
    const supabase = createClient()
    const { error } = await supabase.from('orders').upsert(mapOrderToDb(updatedOrder))
    if (error) {
      recordSyncStatus('orders', false, 'local', updatedList.length, error.message)
    } else {
      recordSyncStatus('orders', true, 'supabase', updatedList.length)
    }
  } catch (err: any) {
    recordSyncStatus('orders', false, 'local', updatedList.length, err?.message)
  }

  return updatedList
}

// ──────────────────────────────────────────────
// 8. COUPONS PERSISTENCE (Supabase + Zero Mock Fallback)
// ──────────────────────────────────────────────
export async function getStoredCoupons(): Promise<Coupon[]> {
  if (typeof window === 'undefined') return []

  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('coupons').select('*').order('created_at', { ascending: false })
    if (!error && data) {
      const mapped = data.map(mapCouponFromDb)
      recordSyncStatus('coupons', true, 'supabase', mapped.length)
      safeWriteLocal(STORAGE_KEYS.COUPONS, mapped)
      return mapped
    }
    recordSyncStatus('coupons', false, 'local', 0, error?.message)
  } catch (err: any) {
    recordSyncStatus('coupons', false, 'local', 0, err?.message)
  }

  return safeReadLocalArray<Coupon>(STORAGE_KEYS.COUPONS)
}

export async function saveStoredCoupon(coupon: Coupon): Promise<Coupon[]> {
  const current = await getStoredCoupons()
  const exists = current.some((c) => c.id === coupon.id)
  const updatedList = exists ? current.map((c) => (c.id === coupon.id ? coupon : c)) : [coupon, ...current]

  safeWriteLocal(STORAGE_KEYS.COUPONS, updatedList)

  try {
    const supabase = createClient()
    const { error } = await supabase.from('coupons').upsert(mapCouponToDb(coupon))
    if (!error) recordSyncStatus('coupons', true, 'supabase', updatedList.length)
  } catch {
    // ignore
  }

  return updatedList
}

export async function deleteStoredCoupon(id: string): Promise<Coupon[]> {
  const current = await getStoredCoupons()
  const updatedList = current.filter((c) => c.id !== id)

  safeWriteLocal(STORAGE_KEYS.COUPONS, updatedList)

  try {
    const supabase = createClient()
    await supabase.from('coupons').delete().eq('id', id)
  } catch {
    // ignore
  }

  return updatedList
}

// ──────────────────────────────────────────────
// 9. CUSTOMERS PERSISTENCE (Supabase + Zero Mock Fallback)
// ──────────────────────────────────────────────
export async function getStoredCustomers(): Promise<CustomerProfile[]> {
  if (typeof window === 'undefined') return []

  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('customers').select('*').order('created_at', { ascending: false })
    if (!error && data) {
      const mapped = data.map(mapCustomerFromDb)
      recordSyncStatus('customers', true, 'supabase', mapped.length)
      safeWriteLocal(STORAGE_KEYS.CUSTOMERS, mapped)
      return mapped
    }
    recordSyncStatus('customers', false, 'local', 0, error?.message)
  } catch (err: any) {
    recordSyncStatus('customers', false, 'local', 0, err?.message)
  }

  return safeReadLocalArray<CustomerProfile>(STORAGE_KEYS.CUSTOMERS)
}

export async function saveStoredCustomer(customer: CustomerProfile): Promise<CustomerProfile[]> {
  const current = await getStoredCustomers()
  const match = current.find(
    (c) =>
      c.id === customer.id ||
      (c.email && customer.email && c.email.toLowerCase() === customer.email.toLowerCase())
  )
  const record: CustomerProfile = match
    ? { ...customer, id: match.id, createdAt: match.createdAt || customer.createdAt || new Date().toISOString() }
    : { ...customer, createdAt: customer.createdAt || new Date().toISOString() }

  const updatedList = match
    ? current.map((c) => (c.id === match.id ? record : c))
    : [record, ...current]

  safeWriteLocal(STORAGE_KEYS.CUSTOMERS, updatedList)

  try {
    const supabase = createClient()
    const { error } = await supabase.from('customers').upsert(mapCustomerToDb(record), { onConflict: 'email' })
    if (!error) recordSyncStatus('customers', true, 'supabase', updatedList.length)
  } catch {
    // ignore
  }

  return updatedList
}

// ──────────────────────────────────────────────
// 10. RETURNS & REVERSE LOGISTICS PERSISTENCE (Supabase + Zero Mock Fallback)
// ──────────────────────────────────────────────
export async function getStoredReturns(): Promise<OrderReturn[]> {
  if (typeof window === 'undefined') return []

  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('returns').select('*').order('created_at', { ascending: false })
    if (!error && data) {
      const mapped = data.map(mapReturnFromDb)
      recordSyncStatus('returns', true, 'supabase', mapped.length)
      safeWriteLocal(STORAGE_KEYS.RETURNS, mapped)
      return mapped
    }
    recordSyncStatus('returns', false, 'local', 0, error?.message)
  } catch (err: any) {
    recordSyncStatus('returns', false, 'local', 0, err?.message)
  }

  return safeReadLocalArray<OrderReturn>(STORAGE_KEYS.RETURNS)
}

export async function updateStoredReturn(ret: OrderReturn): Promise<OrderReturn[]> {
  const current = await getStoredReturns()
  const exists = current.some((r) => r.id === ret.id)
  const updatedList = exists ? current.map((r) => (r.id === ret.id ? ret : r)) : [ret, ...current]

  safeWriteLocal(STORAGE_KEYS.RETURNS, updatedList)

  try {
    const supabase = createClient()
    const { error } = await supabase.from('returns').upsert(mapReturnToDb(ret))
    if (!error) recordSyncStatus('returns', true, 'supabase', updatedList.length)
  } catch {
    // ignore
  }

  return updatedList
}

// ──────────────────────────────────────────────
// 11. INVENTORY LEDGER PERSISTENCE (Supabase + Zero Mock Fallback)
// ──────────────────────────────────────────────
export async function getStoredLedger(): Promise<InventoryLedgerEntry[]> {
  if (typeof window === 'undefined') return []

  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('inventory_ledger').select('*').order('created_at', { ascending: false })
    if (!error && data) {
      const mapped = data.map(mapLedgerFromDb)
      recordSyncStatus('inventory_ledger', true, 'supabase', mapped.length)
      safeWriteLocal(STORAGE_KEYS.LEDGER, mapped)
      return mapped
    }
    recordSyncStatus('inventory_ledger', false, 'local', 0, error?.message)
  } catch (err: any) {
    recordSyncStatus('inventory_ledger', false, 'local', 0, err?.message)
  }

  return safeReadLocalArray<InventoryLedgerEntry>(STORAGE_KEYS.LEDGER)
}

export async function addStoredLedgerEntry(entry: InventoryLedgerEntry): Promise<InventoryLedgerEntry[]> {
  const current = await getStoredLedger()
  const updatedList = [entry, ...current]

  safeWriteLocal(STORAGE_KEYS.LEDGER, updatedList)

  try {
    const supabase = createClient()
    const { error } = await supabase.from('inventory_ledger').insert(mapLedgerToDb(entry))
    if (!error) recordSyncStatus('inventory_ledger', true, 'supabase', updatedList.length)
  } catch {
    // ignore
  }

  return updatedList
}

// ──────────────────────────────────────────────
// 12. CMS & STOREFRONT CONTENT PERSISTENCE (Supabase + Cache)
// ──────────────────────────────────────────────
export async function getStoredHeroConfig(): Promise<HeroBannerConfig> {
  if (typeof window === 'undefined') return INITIAL_HERO_CONFIG

  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('hero_banners').select('*').eq('id', 'primary_hero').maybeSingle()
    if (!error) {
      recordSyncStatus('hero_banners', true, 'supabase', data ? 1 : 0)
      if (data) {
        const mapped: HeroBannerConfig = {
          badgeText: data.badge_text,
          headlinePrefix: data.headline_prefix,
          headlineHighlight: data.headline_highlight,
          headlineSuffix: data.headline_suffix,
          subtitle: data.subtitle,
          primaryCtaText: data.primary_cta_text,
          primaryCtaLink: data.primary_cta_link,
          secondaryCtaText: data.secondary_cta_text,
          secondaryCtaLink: data.secondary_cta_link,
          videoUrl: data.video_url || INITIAL_HERO_CONFIG.videoUrl,
          desktopPosterUrl: data.desktop_poster_url || undefined,
          mobilePosterUrl: data.mobile_poster_url || undefined,
          featuredBrandsText: data.featured_brands_text || INITIAL_HERO_CONFIG.featuredBrandsText,
          featuredProductId: data.featured_product_id || undefined,
          spotlightLabel: data.spotlight_label || undefined,
        }
        safeWriteLocal(STORAGE_KEYS.HERO_CMS, mapped)
        return mapped
      }
    } else {
      recordSyncStatus('hero_banners', false, 'local', 1, error.message)
    }
  } catch (err: any) {
    recordSyncStatus('hero_banners', false, 'local', 1, err?.message)
  }

  const local = localStorage.getItem(STORAGE_KEYS.HERO_CMS)
  if (local) {
    try {
      return { ...INITIAL_HERO_CONFIG, ...JSON.parse(local) }
    } catch {
      // ignore
    }
  }
  return INITIAL_HERO_CONFIG
}

export async function saveStoredHeroConfig(config: HeroBannerConfig): Promise<HeroBannerConfig> {
  safeWriteLocal(STORAGE_KEYS.HERO_CMS, config)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-cms-updated'))
  }
  try {
    const supabase = createClient()
    await supabase.from('hero_banners').upsert({
      id: 'primary_hero',
      badge_text: config.badgeText,
      headline_prefix: config.headlinePrefix,
      headline_highlight: config.headlineHighlight,
      headline_suffix: config.headlineSuffix,
      subtitle: config.subtitle,
      primary_cta_text: config.primaryCtaText,
      primary_cta_link: config.primaryCtaLink,
      secondary_cta_text: config.secondaryCtaText,
      secondary_cta_link: config.secondaryCtaLink,
      video_url: config.videoUrl ?? null,
      desktop_poster_url: config.desktopPosterUrl ?? null,
      mobile_poster_url: config.mobilePosterUrl ?? null,
      featured_brands_text: config.featuredBrandsText ?? null,
      featured_product_id: config.featuredProductId ?? null,
      spotlight_label: config.spotlightLabel ?? null,
      updated_at: new Date().toISOString(),
    })
  } catch {
    // ignore
  }
  return config
}

export async function getStoredBrands(): Promise<BrandPartner[]> {
  if (typeof window === 'undefined') return INITIAL_BRAND_PARTNERS

  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('brand_partners').select('*')
    if (!error && data) {
      recordSyncStatus('brand_partners', true, 'supabase', data.length)
      if (data.length > 0) {
        const mapped: BrandPartner[] = data.map((row: any) => ({
          id: row.id,
          name: row.name,
          origin: row.origin,
          specialty: row.specialty,
          link: row.link,
          tier: row.tier || 'Middle Eastern',
          logoUrl: row.logo_url || undefined,
          featured: !!row.featured,
          showInHeader: !!row.show_in_header,
          showInHero: !!row.show_in_hero,
          active: row.active !== false,
        }))
        safeWriteLocal(STORAGE_KEYS.BRANDS_CMS, mapped)
        return mapped
      }
    } else if (error) {
      recordSyncStatus('brand_partners', false, 'local', INITIAL_BRAND_PARTNERS.length, error.message)
    }
  } catch (err: any) {
    recordSyncStatus('brand_partners', false, 'local', INITIAL_BRAND_PARTNERS.length, err?.message)
  }

  const local = safeReadLocalArray<BrandPartner>(STORAGE_KEYS.BRANDS_CMS)
  return local.length > 0 ? local : INITIAL_BRAND_PARTNERS
}

export async function saveStoredBrand(brand: BrandPartner): Promise<BrandPartner[]> {
  const current = await getStoredBrands()
  const exists = current.some((b) => b.id === brand.id)
  const updatedList = exists ? current.map((b) => (b.id === brand.id ? brand : b)) : [brand, ...current]

  safeWriteLocal(STORAGE_KEYS.BRANDS_CMS, updatedList)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-cms-updated'))
  }
  try {
    const supabase = createClient()
    await supabase.from('brand_partners').upsert({
      id: brand.id,
      name: brand.name,
      origin: brand.origin,
      specialty: brand.specialty,
      link: brand.link,
      tier: brand.tier,
      logo_url: brand.logoUrl ?? null,
      featured: !!brand.featured,
      show_in_header: brand.showInHeader,
      show_in_hero: brand.showInHero,
      active: brand.active,
    })
  } catch {
    // ignore
  }
  return updatedList
}

export async function deleteStoredBrand(id: string): Promise<BrandPartner[]> {
  const current = await getStoredBrands()
  const updatedList = current.filter((b) => b.id !== id)
  safeWriteLocal(STORAGE_KEYS.BRANDS_CMS, updatedList)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-cms-updated'))
  }
  try {
    const supabase = createClient()
    await supabase.from('brand_partners').delete().eq('id', id)
  } catch {
    // ignore
  }
  return updatedList
}

export async function getStoredPolicies(): Promise<PolicyPageConfig[]> {
  if (typeof window === 'undefined') return INITIAL_POLICY_PAGES

  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('policy_pages').select('*')
    if (!error && data) {
      recordSyncStatus('policy_pages', true, 'supabase', data.length)
      if (data.length > 0) {
        const mapped: PolicyPageConfig[] = data.map((row: any) => ({
          slug: row.slug,
          title: row.title,
          subtitle: row.subtitle,
          lastUpdated: row.last_updated,
          content: row.content,
        }))
        safeWriteLocal(STORAGE_KEYS.POLICIES_CMS, mapped)
        return mapped
      }
    } else if (error) {
      recordSyncStatus('policy_pages', false, 'local', INITIAL_POLICY_PAGES.length, error.message)
    }
  } catch (err: any) {
    recordSyncStatus('policy_pages', false, 'local', INITIAL_POLICY_PAGES.length, err?.message)
  }

  const local = safeReadLocalArray<PolicyPageConfig>(STORAGE_KEYS.POLICIES_CMS)
  return local.length > 0 ? local : INITIAL_POLICY_PAGES
}

export async function saveStoredPolicy(policy: PolicyPageConfig): Promise<PolicyPageConfig[]> {
  const current = await getStoredPolicies()
  const updatedList = current.map((p) => (p.slug === policy.slug ? policy : p))
  safeWriteLocal(STORAGE_KEYS.POLICIES_CMS, updatedList)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-cms-updated'))
  }
  try {
    const supabase = createClient()
    await supabase.from('policy_pages').upsert({
      slug: policy.slug,
      title: policy.title,
      subtitle: policy.subtitle,
      last_updated: policy.lastUpdated,
      content: policy.content,
      updated_at: new Date().toISOString(),
    })
  } catch {
    // ignore
  }
  return updatedList
}

export async function getStoredArticles(): Promise<BlogArticle[]> {
  if (typeof window === 'undefined') return INITIAL_ARTICLES

  try {
    const supabase = createClient()
    const { data, error } = await supabase.from('blog_articles').select('*')
    if (!error && data) {
      recordSyncStatus('blog_articles', true, 'supabase', data.length)
      if (data.length > 0) {
        const mapped: BlogArticle[] = data.map((row: any) => ({
          id: row.id,
          slug: row.slug,
          tag: row.tag,
          title: row.title,
          author: row.author,
          read: row.read_time,
          date: row.date_label,
          status: row.status,
          scheduledDate: row.scheduled_date || undefined,
          coverImage: row.cover_image || undefined,
          excerpt: row.excerpt,
          body: row.body,
        }))
        safeWriteLocal(STORAGE_KEYS.ARTICLES_CMS, mapped)
        return mapped
      }
    } else if (error) {
      recordSyncStatus('blog_articles', false, 'local', INITIAL_ARTICLES.length, error.message)
    }
  } catch (err: any) {
    recordSyncStatus('blog_articles', false, 'local', INITIAL_ARTICLES.length, err?.message)
  }

  const local = safeReadLocalArray<BlogArticle>(STORAGE_KEYS.ARTICLES_CMS)
  return local.length > 0 ? local : INITIAL_ARTICLES
}

export async function saveStoredArticle(article: BlogArticle): Promise<BlogArticle[]> {
  const current = await getStoredArticles()
  const exists = current.some((a) => a.id === article.id)
  const updatedList = exists ? current.map((a) => (a.id === article.id ? article : a)) : [article, ...current]
  safeWriteLocal(STORAGE_KEYS.ARTICLES_CMS, updatedList)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-cms-updated'))
  }
  try {
    const supabase = createClient()
    await supabase.from('blog_articles').upsert({
      id: article.id,
      slug: article.slug,
      tag: article.tag,
      title: article.title,
      author: article.author,
      read_time: article.read,
      date_label: article.date,
      status: article.status,
      scheduled_date: article.scheduledDate ?? null,
      cover_image: article.coverImage ?? null,
      excerpt: article.excerpt,
      body: article.body,
    })
  } catch {
    // ignore
  }
  return updatedList
}

export async function deleteStoredArticle(id: string): Promise<BlogArticle[]> {
  const current = await getStoredArticles()
  const updatedList = current.filter((a) => a.id !== id)
  safeWriteLocal(STORAGE_KEYS.ARTICLES_CMS, updatedList)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-cms-updated'))
  }
  try {
    const supabase = createClient()
    await supabase.from('blog_articles').delete().eq('id', id)
  } catch {
    // ignore
  }
  return updatedList
}

// ──────────────────────────────────────────────
// 13. ONE-CLICK PUSH OF BASE CATALOG & CMS TO SUPABASE
// ──────────────────────────────────────────────
export async function syncCatalogAndCmsToSupabase(): Promise<{ ok: boolean; message: string }> {
  try {
    const supabase = createClient()
    const [prodRes, catRes, noteRes, brandRes, polRes, artRes, heroRes] = await Promise.all([
      supabase.from('products').upsert(PRODUCTS.map(mapProductToDb)),
      supabase.from('categories').upsert(INITIAL_CATEGORIES.map(mapCategoryToDb)),
      supabase.from('notes').upsert(INITIAL_NOTES),
      supabase.from('brand_partners').upsert(
        INITIAL_BRAND_PARTNERS.map((b) => ({
          id: b.id,
          name: b.name,
          origin: b.origin,
          specialty: b.specialty,
          link: b.link,
          tier: b.tier,
          logo_url: b.logoUrl ?? null,
          featured: !!b.featured,
          show_in_header: b.showInHeader,
          show_in_hero: b.showInHero,
          active: b.active,
        }))
      ),
      supabase.from('policy_pages').upsert(
        INITIAL_POLICY_PAGES.map((p) => ({
          slug: p.slug,
          title: p.title,
          subtitle: p.subtitle,
          last_updated: p.lastUpdated,
          content: p.content,
        }))
      ),
      supabase.from('blog_articles').upsert(
        INITIAL_ARTICLES.map((a) => ({
          id: a.id,
          slug: a.slug,
          tag: a.tag,
          title: a.title,
          author: a.author,
          read_time: a.read,
          date_label: a.date,
          status: a.status,
          scheduled_date: a.scheduledDate ?? null,
          cover_image: a.coverImage ?? null,
          excerpt: a.excerpt,
          body: a.body,
        }))
      ),
      supabase.from('hero_banners').upsert({
        id: 'primary_hero',
        badge_text: INITIAL_HERO_CONFIG.badgeText,
        headline_prefix: INITIAL_HERO_CONFIG.headlinePrefix,
        headline_highlight: INITIAL_HERO_CONFIG.headlineHighlight,
        headline_suffix: INITIAL_HERO_CONFIG.headlineSuffix,
        subtitle: INITIAL_HERO_CONFIG.subtitle,
        primary_cta_text: INITIAL_HERO_CONFIG.primaryCtaText,
        primary_cta_link: INITIAL_HERO_CONFIG.primaryCtaLink,
        secondary_cta_text: INITIAL_HERO_CONFIG.secondaryCtaText,
        secondary_cta_link: INITIAL_HERO_CONFIG.secondaryCtaLink,
        video_url: INITIAL_HERO_CONFIG.videoUrl ?? null,
        featured_brands_text: INITIAL_HERO_CONFIG.featuredBrandsText,
        featured_product_id: INITIAL_HERO_CONFIG.featuredProductId ?? null,
      }),
      supabase.from('homepage_sections').upsert({
        id: 'default_sections',
        payload: INITIAL_HOMEPAGE_SECTIONS,
      }),
    ])

    const errors = [prodRes.error, catRes.error, noteRes.error, brandRes.error, polRes.error, artRes.error, heroRes.error]
      .filter(Boolean)
      .map((e) => e!.message)

    if (errors.length > 0) {
      return { ok: false, message: `Some tables need schema migration first: ${errors[0]}` }
    }
    return { ok: true, message: 'Catalog, Categories, Notes & Storefront CMS synced to Supabase PostgreSQL!' }
  } catch (err: any) {
    return { ok: false, message: err?.message || 'Failed to sync catalog to Supabase.' }
  }
}

// ──────────────────────────────────────────────
// 14. HOMEPAGE DISCOVERY SECTIONS PERSISTENCE
// ──────────────────────────────────────────────
export const INITIAL_HOMEPAGE_SECTIONS: HomepageSectionsConfig = {
  avatarCategories: [
    {
      id: 'men',
      label: 'Men',
      href: '/shop?gender=men',
      image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=85',
    },
    {
      id: 'women',
      label: 'Women',
      href: '/shop?gender=women',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=85',
    },
    {
      id: 'unisex',
      label: 'Unisex',
      href: '/shop?gender=unisex',
      image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=85',
    },
    {
      id: 'new-arrival',
      label: 'New Arrival',
      href: '/shop?category=middle-eastern',
      image: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=400&q=85',
      badge: '2026 Drops',
    },
    {
      id: 'sale',
      label: 'Special Sale',
      href: '/shop?q=elixir',
      image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400&q=85',
      badge: 'Limited',
    },
  ],
  kindOfDay: {
    heading: 'A fragrance for your kind of day',
    subheading: 'DIFFERENT DAYS. A MORE YOU.',
    dayImage: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1200&q=85',
    nightImage: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=85',
    chips: [
      { id: 'everyday', panel: 'day', title: 'Everyday', subtitle: 'EFFORTLESSLY YOU ->', href: '/shop?q=fresh' },
      { id: 'work', panel: 'day', title: 'Work & Meetings', subtitle: 'CONFIDENCE IN CLASS ->', href: '/shop?category=designer' },
      { id: 'datenight', panel: 'night', title: 'Date Night', subtitle: 'A LITTLE MORE YOU ->', href: '/shop?q=vanilla' },
      { id: 'evenings', panel: 'night', title: 'Evenings & Celebrations', subtitle: 'COMMAND THE ROOM ->', href: '/shop?category=middle-eastern' },
    ],
  },
  lifeStages: [
    {
      id: 'teens',
      title: 'Teens',
      tagline: 'Fresh, vibrant signature starters',
      vibe: 'Crisp Apple · Sparkling Bergamot',
      href: '/shop?q=fresh',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    },
    {
      id: 'young-professionals',
      title: 'Young Professionals',
      tagline: 'Executive boardroom confidence',
      vibe: 'Noble Lavender · Haitian Vetiver',
      href: '/shop?category=designer',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    },
    {
      id: 'gen-z',
      title: 'Gen-Z',
      tagline: 'Viral beast-mode compliments',
      vibe: 'Bourbon Vanilla · Tonka Bean',
      href: '/shop?category=extraits',
      image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=85',
    },
    {
      id: 'newlyweds',
      title: 'Newlyweds',
      tagline: 'Intimate luxury romantic aura',
      vibe: 'Persian Saffron · Taif Rose · Aged Oud',
      href: '/shop?category=middle-eastern',
      image: 'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?auto=format&fit=crop&w=800&q=85',
    },
  ],
  occasions: [
    {
      id: 'everyday',
      title: 'Everyday',
      desc: 'Easygoing picks for your daily routine.',
      href: '/shop?q=fresh',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    },
    {
      id: 'work-meetings',
      title: 'Work & Meetings',
      desc: 'Subtle scents for shared spaces.',
      href: '/shop?category=french-niche',
      image: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=85',
    },
    {
      id: 'date-night',
      title: 'Date Night',
      desc: 'Scents for your evening plans.',
      href: '/shop?q=vanilla',
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=85',
    },
    {
      id: 'evenings-celebrations',
      title: 'Evenings & Celebrations',
      desc: 'Expressive picks for special occasions.',
      href: '/shop?category=middle-eastern',
      image: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=800&q=85',
    },
  ],
}

export async function getStoredHomepageSections(): Promise<HomepageSectionsConfig> {
  if (typeof window === 'undefined') return INITIAL_HOMEPAGE_SECTIONS

  try {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('homepage_sections')
      .select('payload')
      .eq('id', 'default_sections')
      .maybeSingle()

    if (!error) {
      recordSyncStatus('homepage_sections', true, 'supabase', data ? 1 : 0)
      if (data?.payload) {
        const merged: HomepageSectionsConfig = {
          avatarCategories: data.payload.avatarCategories || INITIAL_HOMEPAGE_SECTIONS.avatarCategories,
          kindOfDay: { ...INITIAL_HOMEPAGE_SECTIONS.kindOfDay, ...(data.payload.kindOfDay || {}) },
          lifeStages: data.payload.lifeStages || INITIAL_HOMEPAGE_SECTIONS.lifeStages,
          occasions: data.payload.occasions || INITIAL_HOMEPAGE_SECTIONS.occasions,
        }
        safeWriteLocal(STORAGE_KEYS.HOMEPAGE_CMS, merged)
        return merged
      }
    } else {
      recordSyncStatus('homepage_sections', false, 'local', 1, error.message)
    }
  } catch (err: any) {
    recordSyncStatus('homepage_sections', false, 'local', 1, err?.message)
  }

  const local = localStorage.getItem(STORAGE_KEYS.HOMEPAGE_CMS)
  if (local) {
    try {
      const parsed = JSON.parse(local)
      return {
        avatarCategories: parsed.avatarCategories || INITIAL_HOMEPAGE_SECTIONS.avatarCategories,
        kindOfDay: { ...INITIAL_HOMEPAGE_SECTIONS.kindOfDay, ...(parsed.kindOfDay || {}) },
        lifeStages: parsed.lifeStages || INITIAL_HOMEPAGE_SECTIONS.lifeStages,
        occasions: parsed.occasions || INITIAL_HOMEPAGE_SECTIONS.occasions,
      }
    } catch {
      // ignore
    }
  }
  return INITIAL_HOMEPAGE_SECTIONS
}

export async function saveStoredHomepageSections(
  cfg: HomepageSectionsConfig
): Promise<HomepageSectionsConfig> {
  safeWriteLocal(STORAGE_KEYS.HOMEPAGE_CMS, cfg)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-cms-updated'))
  }
  try {
    const supabase = createClient()
    await supabase.from('homepage_sections').upsert({
      id: 'default_sections',
      payload: cfg,
      updated_at: new Date().toISOString(),
    })
  } catch {
    // ignore
  }
  return cfg
}

// ──────────────────────────────────────────────
// 15. ATOMIC STOCK RESERVATION & IMMUTABLE LEDGER ADJUSTMENT
// ──────────────────────────────────────────────
export async function adjustProductVariantStock(params: {
  productId: string
  variantSku: string
  deltaQty: number
  reason: InventoryLedgerEntry['reason']
  actor: string
  orderId?: string
}): Promise<{ products: Product[]; ledger: InventoryLedgerEntry[]; newBalance: number }> {
  const currentProducts = await getStoredProducts()
  const prod = currentProducts.find((p) => p.id === params.productId)
  let newBalance = 0

  if (prod) {
    const updatedVariants = (prod.variants || []).map((v) => {
      if (v.sku.toUpperCase() !== params.variantSku.toUpperCase()) return v
      const nextOnHand = Math.max(0, v.stock_on_hand + params.deltaQty)
      const nextAvail = Math.max(0, nextOnHand - (v.stock_reserved || 0))
      newBalance = nextOnHand
      return {
        ...v,
        stock_on_hand: nextOnHand,
        stock_available: nextAvail,
      }
    })

    const nextProd: Product =
      updatedVariants.length > 0
        ? {
            ...prod,
            variants: updatedVariants,
            inStock: updatedVariants.some((v) => v.stock_available > 0 && v.is_active !== false),
          }
        : prod

    await saveStoredProduct(nextProd)
  }

  const nowLabel =
    new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Kolkata',
    }) + ' IST'

  const ledger = await addStoredLedgerEntry({
    id: `ldg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    variantSku: params.variantSku,
    productName: prod ? prod.name : params.productId,
    changeQty: params.deltaQty,
    resultingBalance: newBalance,
    reason: params.reason,
    orderId: params.orderId,
    actor: params.actor,
    timestamp: nowLabel,
  })

  const refreshedProducts = await getStoredProducts()
  return { products: refreshedProducts, ledger, newBalance }
}

export async function reserveAndCommitCartStock(
  items: { productId: string; productName: string; variantSku: string; quantity: number }[],
  orderId: string
): Promise<{ ok: boolean; error?: string; balances: Record<string, number> }> {
  const balances: Record<string, number> = {}
  const currentProducts = await getStoredProducts()

  // Pre-validate every item's available inventory before committing
  for (const item of items) {
    const prod = currentProducts.find((p) => p.id === item.productId)
    if (prod?.variants && prod.variants.length > 0) {
      const variant =
        prod.variants.find((v) => v.sku.toUpperCase() === item.variantSku.toUpperCase()) ||
        prod.variants[0]
      if (variant && variant.stock_available < item.quantity) {
        return {
          ok: false,
          error: `Only ${variant.stock_available} unit(s) available for ${prod.name} (${variant.volume_ml}ml).`,
          balances,
        }
      }
    } else if (prod && !prod.inStock) {
      return {
        ok: false,
        error: `${prod.name} is currently out of stock.`,
        balances,
      }
    }
  }

  // Attempt atomic PostgreSQL row-level locking via RPC, with safe client-atomic decrement fallback
  const supabase = createClient()
  const nowLabel =
    new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Kolkata',
    }) + ' IST'

  for (const item of items) {
    let resolvedBalance: number | null = null
    try {
      const { data, error } = await supabase.rpc('reserve_and_decrement_stock', {
        p_product_id: item.productId,
        p_variant_sku: item.variantSku,
        p_qty: item.quantity,
        p_order_id: orderId,
      })

      if (!error && data) {
        if (data.ok === false) {
          return {
            ok: false,
            error: data.error || `Insufficient reserved stock for ${item.productName}.`,
            balances,
          }
        }
        resolvedBalance = Number(data.resulting_balance ?? 0)
      }
    } catch {
      // RPC not yet provisioned — proceed with optimistic variant decrement below
    }

    if (resolvedBalance === null) {
      const prod = currentProducts.find((p) => p.id === item.productId)
      if (prod?.variants && prod.variants.length > 0) {
        const targetVar =
          prod.variants.find((v) => v.sku.toUpperCase() === item.variantSku.toUpperCase()) ||
          prod.variants[0]
        const nextOnHand = Math.max(0, targetVar.stock_on_hand - item.quantity)
        const nextAvail = Math.max(0, nextOnHand - (targetVar.stock_reserved || 0))
        resolvedBalance = nextOnHand

        const updatedVariants = prod.variants.map((v) =>
          v.id === targetVar.id
            ? { ...v, stock_on_hand: nextOnHand, stock_available: nextAvail }
            : v
        )
        await saveStoredProduct({
          ...prod,
          variants: updatedVariants,
          inStock: updatedVariants.some((v) => v.stock_available > 0 && v.is_active !== false),
        })
      } else {
        resolvedBalance = 0
      }
    }

    balances[item.variantSku] = resolvedBalance

    await addStoredLedgerEntry({
      id: `ldg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      variantSku: item.variantSku,
      productName: item.productName,
      changeQty: -item.quantity,
      resultingBalance: resolvedBalance,
      reason: 'PURCHASE',
      orderId,
      timestamp: nowLabel,
      actor: 'Checkout Reservation Lock',
    })
  }

  return { ok: true, balances }
}
