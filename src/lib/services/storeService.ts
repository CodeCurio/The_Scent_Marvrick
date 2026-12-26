import { Product, PRODUCTS, COMMUNITY_REELS } from '@/data/fragrances'
import { createClient } from '@/lib/supabase/client'
import { sendOrderLifecycleEmail, OrderEmailEvent } from '@/lib/services/emailService'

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
  method:
  | 'Prepaid UPI'
  | 'Prepaid Cards'
  | 'Prepaid NetBanking'
  | 'Cash on Delivery'
  | 'Manual / Offline (Cash)'
  | 'Manual / Offline (UPI)'
  | 'Manual / Offline (Bank Transfer)'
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
  courier: 'Porter Local' | 'Shiprocket Bluedart' | 'Shiprocket Surface' | 'Delhivery' | 'Manual / Offline'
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

export interface StorefrontReel {
  id: string
  caption: string
  handle: string
  views: string
  videoUrl: string
  embedUrl?: string
  thumbnailUrl: string
  linkedProductId?: string
  linkedSku?: string
  displayOrder: number
  active: boolean
}

export interface BlockedIdentifier {
  id: string
  identifier: string
  identifierType: 'phone' | 'email' | 'account'
  customerName?: string
  reason: string
  blockedDate: string
  createdAt?: string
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
  // Social Media Handles
  socialInstagram?: string
  socialFacebook?: string
  socialYouTube?: string
  socialWhatsapp?: string
  socialTwitter?: string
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
  socialInstagram: '@thescentmaverick',
  socialFacebook: '',
  socialYouTube: '',
  socialWhatsapp: '+91 8858984994',
  socialTwitter: '',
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
  headlinePrefix: 'Smell Different.',
  headlineHighlight: 'Be Unforgettable.',
  headlineSuffix: '',
  subtitle: 'Discover Middle Eastern, French and niche fragrances.',
  primaryCtaText: 'EXPLORE COLLECTION',
  primaryCtaLink: '#catalog',
  secondaryCtaText: 'Find Signature Scent',
  secondaryCtaLink: '#seasons',
  videoUrl: '',
  featuredBrandsText: 'Rayhaan Nocturno · Ahmed Laathani · Afnan 9 PM',
}

export const INITIAL_BRAND_PARTNERS: BrandPartner[] = [
  { id: 'br-1', name: 'Ahmed Al Maghribi', origin: 'Sharjah · UAE', specialty: 'Rare Aged Cambodian Agarwood & Taif Rose', link: '/shop?q=ahmed', tier: 'Middle Eastern', logoUrl: '/images/brands/ahmed.png', featured: true, showInHeader: true, showInHero: true, active: true },
  { id: 'br-2', name: 'Afnan Perfumes', origin: 'Dubai · UAE', specialty: 'High-Concentration Date Night Elixirs (9 PM & Supremacy)', link: '/shop?q=afnan', tier: 'Middle Eastern', logoUrl: '/images/brands/afnan.png', featured: true, showInHeader: true, showInHero: true, active: true },
  { id: 'br-3', name: 'Rayhaan', origin: 'Dubai · UAE', specialty: 'Nuclear Beast-Mode Nocturnal Blends', link: '/shop?q=rayhaan', tier: 'Middle Eastern', logoUrl: '/images/brands/rayhaan.jpg', featured: false, showInHeader: true, showInHero: true, active: true },
  { id: 'br-4', name: 'Armaf', origin: 'Dubai · UAE', specialty: 'World-Renowned Sillage & Projection Giants', link: '/shop?q=armaf', tier: 'Middle Eastern', logoUrl: '/images/brands/armaf.png', featured: false, showInHeader: true, showInHero: false, active: true },
  { id: 'br-5', name: 'Lattafa Perfumes', origin: 'Dubai · UAE', specialty: 'Arabian Royal Amber & Velvet Woods', link: '/shop?q=lattafa', tier: 'Middle Eastern', logoUrl: '/images/brands/lattafa.png', featured: false, showInHeader: true, showInHero: false, active: true },
  { id: 'br-6', name: 'Rasasi', origin: 'Dubai · UAE', specialty: 'Pioneers of Oriental Pure Attars & Extraits', link: '/shop?q=rasasi', tier: 'Middle Eastern', logoUrl: '/images/brands/rasasi.png', featured: false, showInHeader: false, showInHero: false, active: true },
  { id: 'br-7', name: 'Parfums de Marly', origin: 'Paris · France', specialty: 'Haute Parfumerie Royal Niche (Layton, Althaïr)', link: '/shop?q=marly', tier: 'Niche', logoUrl: '/images/brands/parfums-de-marly.png', featured: true, showInHeader: true, showInHero: false, active: true },
  { id: 'br-8', name: 'Christian Dior', origin: 'Paris · France', specialty: 'Iconic Parisian Haute Perfumery (Sauvage Elixir)', link: '/shop?q=dior', tier: 'French', logoUrl: '/images/brands/dior.svg', featured: true, showInHeader: true, showInHero: false, active: true },
  { id: 'br-9', name: 'Giorgio Armani', origin: 'Milan · Italy', specialty: 'Italian Sartorial Sensuality (Stronger With You)', link: '/shop?q=armani', tier: 'Designer', logoUrl: '/images/brands/giorgio-armani.svg', featured: false, showInHeader: true, showInHero: false, active: true },
  { id: 'br-10', name: 'Paco Rabanne', origin: 'Paris · France', specialty: 'Bold Avant-Garde French Sculpted Extraits (Invictus)', link: '/shop?q=rabanne', tier: 'Designer', logoUrl: '/images/brands/paco-rabanne.svg', featured: false, showInHeader: false, showInHero: false, active: true },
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
  REELS_CMS: 'tsm_db_reels_v2',
  BLOCKED_LIST: 'tsm_db_blocked_identifiers_v2',
  WHOLESALE_EXPENSES: 'tsm_db_wholesale_expenses_v1',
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

export function mapOrderFromDb(row: Record<string, any>): Order {
  const fallbackDate =
    row.created_at
      ? new Date(row.created_at).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : ''

  return {
    id: String(row.id),
    customerName: row.customer_name ?? row.customerName ?? '',
    email: row.email ?? '',
    phone: row.phone ?? '',
    city: row.city ?? '',
    items: Array.isArray(row.items) ? row.items : [],
    totalAmount: Number(row.total_amount ?? row.totalAmount ?? 0),
    status: row.status || 'Processing',
    date: row.date || fallbackDate,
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
    const payload = mapOrderToDb(withTimestamp)
    let { error } = await supabase.from('orders').insert(payload)

    // Graceful retry if live Supabase table is missing optional `date` column
    if (error && error.message?.includes("'date' column")) {
      const { date: _omitDate, ...withoutDate } = payload
      const retry = await supabase.from('orders').insert(withoutDate)
      error = retry.error
    }

    if (error) {
      recordSyncStatus('orders', false, 'local', updatedList.length, error.message)
      console.warn('Supabase order insert fallback:', error.message)
    } else {
      recordSyncStatus('orders', true, 'supabase', updatedList.length)
    }
  } catch (err: any) {
    recordSyncStatus('orders', false, 'local', updatedList.length, err?.message)
  }

  return updatedList
}

function mapStatusToEmailEvent(status: Order['status']): OrderEmailEvent | null {
  switch (status) {
    case 'Dispatched':
      return 'order_dispatched'
    case 'Delivered':
      return 'order_delivered'
    case 'Cancelled':
      return 'order_cancelled'
    case 'Returned':
    case 'RTO':
      return 'order_returned'
    default:
      return null
  }
}

export async function updateStoredOrderStatus(orderId: string, newStatus: Order['status']): Promise<Order[]> {
  const current = await getStoredOrders()
  const targetOrder = current.find((o) => o.id === orderId)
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

  const emailEvent = mapStatusToEmailEvent(newStatus)
  if (emailEvent && targetOrder && targetOrder.status !== newStatus) {
    void sendOrderLifecycleEmail({
      event: emailEvent,
      orderId: targetOrder.id,
      customerName: targetOrder.customerName,
      customerEmail: targetOrder.email,
      items: targetOrder.items,
      totalAmount: targetOrder.totalAmount,
      paymentMethod: targetOrder.paymentMethod,
      paymentId: targetOrder.payment?.razorpayPaymentId,
      shippingCity: targetOrder.city,
      courier: targetOrder.fulfillment?.courier,
      trackingId: targetOrder.fulfillment?.awb,
    })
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
    const { error } = await supabase.from('categories').upsert(mapCategoryToDb(cat))
    if (error) {
      recordSyncStatus('categories', false, 'local', updatedList.length, error.message)
    } else {
      recordSyncStatus('categories', true, 'supabase', updatedList.length)
    }
  } catch (err: any) {
    recordSyncStatus('categories', false, 'local', updatedList.length, err?.message)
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
    const { error } = await supabase.from('notes').upsert(note)
    if (error) {
      recordSyncStatus('notes', false, 'local', updatedList.length, error.message)
    } else {
      recordSyncStatus('notes', true, 'supabase', updatedList.length)
    }
  } catch (err: any) {
    recordSyncStatus('notes', false, 'local', updatedList.length, err?.message)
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
        logoDarkUrl:
          !data.logo_dark_url || data.logo_dark_url === '/images/logo.png'
            ? DEFAULT_STORE_SETTINGS.logoDarkUrl
            : data.logo_dark_url,
        adminSessionTimeoutMinutes: data.admin_session_timeout_minutes ?? localParsed.adminSessionTimeoutMinutes ?? DEFAULT_STORE_SETTINGS.adminSessionTimeoutMinutes,
        socialInstagram: data.social_instagram ?? localParsed.socialInstagram ?? DEFAULT_STORE_SETTINGS.socialInstagram,
        socialFacebook: data.social_facebook ?? localParsed.socialFacebook ?? DEFAULT_STORE_SETTINGS.socialFacebook,
        socialYouTube: data.social_youtube ?? localParsed.socialYouTube ?? DEFAULT_STORE_SETTINGS.socialYouTube,
        socialWhatsapp: data.social_whatsapp ?? localParsed.socialWhatsapp ?? DEFAULT_STORE_SETTINGS.socialWhatsapp,
        socialTwitter: data.social_twitter ?? localParsed.socialTwitter ?? DEFAULT_STORE_SETTINGS.socialTwitter,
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
    return {
      ...DEFAULT_STORE_SETTINGS,
      ...localParsed,
      logoDarkUrl:
        !localParsed.logoDarkUrl || localParsed.logoDarkUrl === '/images/logo.png'
          ? DEFAULT_STORE_SETTINGS.logoDarkUrl
          : localParsed.logoDarkUrl,
    }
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
      social_instagram: updated.socialInstagram ?? '',
      social_facebook: updated.socialFacebook ?? '',
      social_youtube: updated.socialYouTube ?? '',
      social_whatsapp: updated.socialWhatsapp ?? '',
      social_twitter: updated.socialTwitter ?? '',
      updated_at: new Date().toISOString(),
    })
    if (error) {
      recordSyncStatus('store_settings', false, 'local', 1, error.message)
    } else {
      recordSyncStatus('store_settings', true, 'supabase', 1)
    }
  } catch (err: any) {
    recordSyncStatus('store_settings', false, 'local', 1, err?.message)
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
    const payload = mapOrderToDb(updatedOrder)
    let { error } = await supabase.from('orders').upsert(payload)
    if (error && error.message?.includes("'date' column")) {
      const { date: _omitDate, ...withoutDate } = payload
      const retry = await supabase.from('orders').upsert(withoutDate)
      error = retry.error
    }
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
    if (error) {
      recordSyncStatus('coupons', false, 'local', updatedList.length, error.message)
    } else {
      recordSyncStatus('coupons', true, 'supabase', updatedList.length)
    }
  } catch (err: any) {
    recordSyncStatus('coupons', false, 'local', updatedList.length, err?.message)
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
    if (error) {
      recordSyncStatus('customers', false, 'local', updatedList.length, error.message)
    } else {
      recordSyncStatus('customers', true, 'supabase', updatedList.length)
    }
  } catch (err: any) {
    recordSyncStatus('customers', false, 'local', updatedList.length, err?.message)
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

export async function deleteStoredReturn(id: string): Promise<OrderReturn[]> {
  const current = await getStoredReturns()
  const updatedList = current.filter((r) => r.id !== id)
  safeWriteLocal(STORAGE_KEYS.RETURNS, updatedList)

  try {
    const supabase = createClient()
    const { error } = await supabase.from('returns').delete().eq('id', id)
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
        const isLegacyDefaultCopy =
          data.headline_prefix === 'Next-Gen Luxury:' &&
          data.headline_highlight === 'Middle Eastern Oud'
        const isLegacyDefaultVideo = data.video_url === '/videos/hero.mp4'

        const mapped: HeroBannerConfig = {
          badgeText: data.badge_text,
          headlinePrefix: isLegacyDefaultCopy ? INITIAL_HERO_CONFIG.headlinePrefix : data.headline_prefix,
          headlineHighlight: isLegacyDefaultCopy ? INITIAL_HERO_CONFIG.headlineHighlight : data.headline_highlight,
          headlineSuffix: isLegacyDefaultCopy ? INITIAL_HERO_CONFIG.headlineSuffix : data.headline_suffix,
          subtitle: isLegacyDefaultCopy ? INITIAL_HERO_CONFIG.subtitle : data.subtitle,
          primaryCtaText: isLegacyDefaultCopy ? INITIAL_HERO_CONFIG.primaryCtaText : data.primary_cta_text,
          primaryCtaLink: data.primary_cta_link || INITIAL_HERO_CONFIG.primaryCtaLink,
          secondaryCtaText: data.secondary_cta_text,
          secondaryCtaLink: data.secondary_cta_link,
          videoUrl: isLegacyDefaultVideo ? '' : data.video_url || '',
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
      const parsed = JSON.parse(local)
      const isLegacyLocal =
        parsed.headlinePrefix === 'Next-Gen Luxury:' &&
        parsed.headlineHighlight === 'Middle Eastern Oud'
      if (isLegacyLocal) {
        return {
          ...parsed,
          headlinePrefix: INITIAL_HERO_CONFIG.headlinePrefix,
          headlineHighlight: INITIAL_HERO_CONFIG.headlineHighlight,
          headlineSuffix: INITIAL_HERO_CONFIG.headlineSuffix,
          subtitle: INITIAL_HERO_CONFIG.subtitle,
          primaryCtaText: INITIAL_HERO_CONFIG.primaryCtaText,
          videoUrl: parsed.videoUrl === '/videos/hero.mp4' ? '' : parsed.videoUrl || '',
        }
      }
      return {
        ...INITIAL_HERO_CONFIG,
        ...parsed,
        videoUrl: parsed.videoUrl === '/videos/hero.mp4' ? '' : parsed.videoUrl || '',
      }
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
    const { error } = await supabase.from('hero_banners').upsert({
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
    if (error) {
      recordSyncStatus('hero_banners', false, 'local', 1, error.message)
    } else {
      recordSyncStatus('hero_banners', true, 'supabase', 1)
    }
  } catch (err: any) {
    recordSyncStatus('hero_banners', false, 'local', 1, err?.message)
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
  const isLegacyUnbrandedSeed =
    local.length > 0 &&
    local.every((b) => /^br-[1-8]$/.test(b.id) && !b.logoUrl)
  if (local.length === 0 || isLegacyUnbrandedSeed) {
    safeWriteLocal(STORAGE_KEYS.BRANDS_CMS, INITIAL_BRAND_PARTNERS)
    return INITIAL_BRAND_PARTNERS
  }
  return local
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
    // Ensure initial catalog is not lost if Supabase brand_partners table was empty before this first edit
    const { count } = await supabase
      .from('brand_partners')
      .select('id', { count: 'exact', head: true })

    const rowsToUpsert = (count === 0 ? updatedList : [brand]).map((b) => ({
      id: b.id,
      name: b.name,
      origin: b.origin,
      specialty: b.specialty,
      link: b.link,
      tier: b.tier,
      logo_url: b.logoUrl ?? null,
      featured: !!b.featured,
      show_in_header: b.showInHeader,
      show_in_hero: !!b.showInHero,
      active: b.active !== false,
    }))

    const { error } = await supabase.from('brand_partners').upsert(rowsToUpsert)
    if (error) {
      recordSyncStatus('brand_partners', false, 'local', updatedList.length, error.message)
    } else {
      recordSyncStatus('brand_partners', true, 'supabase', updatedList.length)
    }
  } catch (err: any) {
    recordSyncStatus('brand_partners', false, 'local', updatedList.length, err?.message)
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
    const { count } = await supabase
      .from('brand_partners')
      .select('id', { count: 'exact', head: true })

    if (count === 0 && updatedList.length > 0) {
      await supabase.from('brand_partners').upsert(
        updatedList.map((b) => ({
          id: b.id,
          name: b.name,
          origin: b.origin,
          specialty: b.specialty,
          link: b.link,
          tier: b.tier,
          logo_url: b.logoUrl ?? null,
          featured: !!b.featured,
          show_in_header: b.showInHeader,
          show_in_hero: !!b.showInHero,
          active: b.active !== false,
        }))
      )
    }
    const { error } = await supabase.from('brand_partners').delete().eq('id', id)
    if (error) {
      recordSyncStatus('brand_partners', false, 'local', updatedList.length, error.message)
    } else {
      recordSyncStatus('brand_partners', true, 'supabase', updatedList.length)
    }
  } catch (err: any) {
    recordSyncStatus('brand_partners', false, 'local', updatedList.length, err?.message)
  }
  return updatedList
}

/**
 * Replaces the active brand_partners catalog in Supabase & local cache with the
 * curated INITIAL_BRAND_PARTNERS (verified official logos + classifications).
 */
export async function resetStoredBrandsToOfficial(): Promise<BrandPartner[]> {
  safeWriteLocal(STORAGE_KEYS.BRANDS_CMS, INITIAL_BRAND_PARTNERS)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-cms-updated'))
  }
  try {
    const supabase = createClient()
    // Remove prior stale rows first, then insert the curated official houses
    await supabase.from('brand_partners').delete().neq('id', '')
    const rows = INITIAL_BRAND_PARTNERS.map((b) => ({
      id: b.id,
      name: b.name,
      origin: b.origin,
      specialty: b.specialty,
      link: b.link,
      tier: b.tier,
      logo_url: b.logoUrl ?? null,
      featured: !!b.featured,
      show_in_header: b.showInHeader,
      show_in_hero: !!b.showInHero,
      active: b.active !== false,
    }))
    const { error } = await supabase.from('brand_partners').upsert(rows)
    if (error) {
      recordSyncStatus('brand_partners', false, 'local', INITIAL_BRAND_PARTNERS.length, error.message)
    } else {
      recordSyncStatus('brand_partners', true, 'supabase', INITIAL_BRAND_PARTNERS.length)
    }
  } catch (err: any) {
    recordSyncStatus('brand_partners', false, 'local', INITIAL_BRAND_PARTNERS.length, err?.message)
  }
  return INITIAL_BRAND_PARTNERS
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
    const [prodRes, catRes, noteRes, brandRes, polRes, artRes, heroRes, hpRes] = await Promise.all([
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

    const errors = [
      prodRes.error,
      catRes.error,
      noteRes.error,
      brandRes.error,
      polRes.error,
      artRes.error,
      heroRes.error,
      hpRes.error,
    ]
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
      image: '/images/collections/mens-collection.avif',
    },
    {
      id: 'women',
      label: 'Women',
      href: '/shop?gender=women',
      image: '/images/collections/women-collection.avif',
    },
    {
      id: 'unisex',
      label: 'Unisex',
      href: '/shop?gender=unisex',
      image: '/images/collections/unisex-collection.avif',
    },
    {
      id: 'new-arrival',
      label: 'New Arrival',
      href: '/shop?category=middle-eastern',
      image: '/images/collections/new-arrivals.webp',
      badge: '2026 Drops',
    },
    {
      id: 'sale',
      label: 'Special Sale',
      href: '/shop?q=elixir',
      image: '/images/collections/sale.avif',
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
      title: 'Teens & College',
      tagline: 'Light, fresh scents for everyday wear',
      vibe: 'Fresh & Fruity',
      href: '/shop?q=fresh',
      image: '/images/life-stage/teen.avif',
    },
    {
      id: 'young-professionals',
      title: 'Working Professionals',
      tagline: 'Clean, confident scents for office & meetings',
      vibe: 'Clean & Woody',
      href: '/shop?category=designer',
      image: '/images/life-stage/young-professional.avif',
    },
    {
      id: 'gen-z',
      title: 'Gen-Z',
      tagline: 'Bold, trendy perfumes that get compliments',
      vibe: 'Sweet & Long-Lasting',
      href: '/shop?category=extraits',
      image: '/images/life-stage/genz.avif',
    },
    {
      id: 'newlyweds',
      title: 'Newlyweds & Couples',
      tagline: 'Warm, romantic fragrances for evenings together',
      vibe: 'Rose & Warm Amber',
      href: '/shop?category=middle-eastern',
      image: '/images/life-stage/newly-weds.avif',
    },
  ],
  occasions: [
    {
      id: 'everyday',
      title: 'Everyday',
      desc: 'Fresh, light scents made for your daily routine.',
      href: '/shop?q=fresh',
      image: '/images/occasions/everyday.avif',
    },
    {
      id: 'work-meetings',
      title: 'Work & Meetings',
      desc: 'Clean, subtle perfumes for office and shared spaces.',
      href: '/shop?category=french-niche',
      image: '/images/occasions/work-and-meeting.avif',
    },
    {
      id: 'date-night',
      title: 'Date Night',
      desc: 'Warm, inviting fragrances for dinner and evening plans.',
      href: '/shop?q=vanilla',
      image: '/images/occasions/day-night.avif',
    },
    {
      id: 'evenings-celebrations',
      title: 'Evenings & Celebrations',
      desc: 'Rich, long-lasting perfumes for weddings and parties.',
      href: '/shop?category=middle-eastern',
      image: '/images/occasions/evenings-and-celeberation.avif',
    },
  ],
}

function upgradeLegacyAvatarImages(list?: AvatarCategoryItem[]): AvatarCategoryItem[] {
  if (!Array.isArray(list) || list.length === 0) return INITIAL_HOMEPAGE_SECTIONS.avatarCategories
  const legacyMap: Record<string, string> = {
    men: '/images/collections/mens-collection.avif',
    women: '/images/collections/women-collection.avif',
    unisex: '/images/collections/unisex-collection.avif',
    'new-arrival': '/images/collections/new-arrivals.webp',
    sale: '/images/collections/sale.avif',
  }
  const legacyUrls = new Set([
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=85',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=85',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=85',
    'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=400&q=85',
    'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400&q=85',
  ])
  return list.map((item) =>
    legacyMap[item.id] && (!item.image || legacyUrls.has(item.image))
      ? { ...item, image: legacyMap[item.id] }
      : item
  )
}

function upgradeLegacyLifeStages(list?: LifeStageItem[]): LifeStageItem[] {
  if (!Array.isArray(list) || list.length === 0) return INITIAL_HOMEPAGE_SECTIONS.lifeStages
  const defaultsById = new Map(INITIAL_HOMEPAGE_SECTIONS.lifeStages.map((s) => [s.id, s]))
  return list.map((item) => {
    const def = defaultsById.get(item.id)
    if (!def) return item
    const isLegacyImage = !item.image || item.image.includes('images.unsplash.com')
    return isLegacyImage ? def : item
  })
}

function upgradeLegacyOccasions(list?: OccasionCardItem[]): OccasionCardItem[] {
  if (!Array.isArray(list) || list.length === 0) return INITIAL_HOMEPAGE_SECTIONS.occasions
  const defaultsById = new Map(INITIAL_HOMEPAGE_SECTIONS.occasions.map((o) => [o.id, o]))
  return list.map((item) => {
    const def = defaultsById.get(item.id)
    if (!def) return item
    const isLegacyImage = !item.image || item.image.includes('images.unsplash.com')
    return isLegacyImage ? def : item
  })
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
          avatarCategories: upgradeLegacyAvatarImages(data.payload.avatarCategories),
          kindOfDay: { ...INITIAL_HOMEPAGE_SECTIONS.kindOfDay, ...(data.payload.kindOfDay || {}) },
          lifeStages: upgradeLegacyLifeStages(data.payload.lifeStages),
          occasions: upgradeLegacyOccasions(data.payload.occasions),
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
        avatarCategories: upgradeLegacyAvatarImages(parsed.avatarCategories),
        kindOfDay: { ...INITIAL_HOMEPAGE_SECTIONS.kindOfDay, ...(parsed.kindOfDay || {}) },
        lifeStages: upgradeLegacyLifeStages(parsed.lifeStages),
        occasions: upgradeLegacyOccasions(parsed.occasions),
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
export function getNormalizedProductVariants(product: Product): ProductVariant[] {
  if (product.variants && product.variants.length > 0) {
    return product.variants.map((v) => ({
      ...v,
      stock_reserved: Number(v.stock_reserved ?? 0),
      stock_on_hand: Number(v.stock_on_hand ?? 0),
      stock_available:
        v.stock_available != null
          ? Number(v.stock_available)
          : Math.max(0, Number(v.stock_on_hand ?? 0) - Number(v.stock_reserved ?? 0)),
      low_stock_threshold: Number(v.low_stock_threshold ?? 5),
    }))
  }

  const parsedVol = parseInt(product.size || '100', 10)
  const volumeMl = !Number.isNaN(parsedVol) && parsedVol > 0 ? parsedVol : 100
  const slugCode = product.id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase() || 'FRG'
  const fallbackStock = product.inStock ? 25 : 0

  return [
    {
      id: `v-${product.id}-${volumeMl}`,
      sku: `TSM-${slugCode}-${volumeMl}`,
      volume_ml: volumeMl,
      concentration: product.concentration || 'Extrait de Parfum',
      mrp: Number(product.originalPrice || product.price || 0),
      price: Number(product.price || 0),
      landed_cost: Math.round(Number(product.price || 0) * 0.45),
      stock_on_hand: fallbackStock,
      stock_reserved: 0,
      stock_available: fallbackStock,
      weight_grams: volumeMl >= 90 ? 450 : 280,
      low_stock_threshold: 5,
      is_active: true,
    },
  ]
}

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
    const baseVariants = getNormalizedProductVariants(prod)
    const hasExactSku = baseVariants.some(
      (v) => v.sku.toUpperCase() === params.variantSku.toUpperCase()
    )
    const updatedVariants = baseVariants.map((v, idx) => {
      const isMatch = hasExactSku
        ? v.sku.toUpperCase() === params.variantSku.toUpperCase()
        : idx === 0
      if (!isMatch) return v
      const nextOnHand = Math.max(0, v.stock_on_hand + params.deltaQty)
      const nextAvail = Math.max(0, nextOnHand - (v.stock_reserved || 0))
      newBalance = nextOnHand
      return {
        ...v,
        stock_on_hand: nextOnHand,
        stock_available: nextAvail,
      }
    })

    const nextProd: Product = {
      ...prod,
      variants: updatedVariants,
      inStock: updatedVariants.some((v) => v.stock_available > 0 && v.is_active !== false),
    }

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
    if (prod) {
      const normalizedVars = getNormalizedProductVariants(prod)
      const variant =
        normalizedVars.find((v) => v.sku.toUpperCase() === item.variantSku.toUpperCase()) ||
        normalizedVars[0]
      if (variant && variant.stock_available < item.quantity) {
        return {
          ok: false,
          error: `Only ${variant.stock_available} unit(s) available for ${prod.name} (${variant.volume_ml}ml).`,
          balances,
        }
      }
      if (!prod.inStock && (!variant || variant.stock_available <= 0)) {
        return {
          ok: false,
          error: `${prod.name} is currently out of stock.`,
          balances,
        }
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
      if (prod) {
        const normalizedVars = getNormalizedProductVariants(prod)
        const targetVar =
          normalizedVars.find((v) => v.sku.toUpperCase() === item.variantSku.toUpperCase()) ||
          normalizedVars[0]
        const nextOnHand = Math.max(0, targetVar.stock_on_hand - item.quantity)
        const nextAvail = Math.max(0, nextOnHand - (targetVar.stock_reserved || 0))
        resolvedBalance = nextOnHand

        const updatedVariants = normalizedVars.map((v) =>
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

// ──────────────────────────────────────────────
// 16. REELS & VIDEO MANAGER PERSISTENCE
// ──────────────────────────────────────────────
const DEFAULT_REEL_LINKS: Record<string, { thumbnail: string; productId: string; sku: string }> = {
  'reel-middle-eastern': {
    thumbnail: '/images/products/laathani.webp',
    productId: 'laathani-extrait',
    sku: 'TSM-LAA-100',
  },
  'reel-seduction': {
    thumbnail: '/images/products/supremacy.webp',
    productId: 'supremacy-not-only-intense',
    sku: 'TSM-SUP-100',
  },
  'reel-fall-autumn': {
    thumbnail: '/images/products/stronger-with-you.webp',
    productId: '9pm-edp',
    sku: 'TSM-9PM-100',
  },
  'reel-summer-fresh': {
    thumbnail: '/images/products/sauvage-edt.webp',
    productId: 'sauvage-elixir',
    sku: 'TSM-SAU-60',
  },
  'reel-this-or-that': {
    thumbnail: '/images/products/nocturno.webp',
    productId: 'nocturno-elixir',
    sku: 'TSM-NOC-100',
  },
  'reel-sexiest-men': {
    thumbnail: '/images/products/sauvage-elixir.webp',
    productId: 'sauvage-elixir',
    sku: 'TSM-SAU-60',
  },
  'reel-luxury-women': {
    thumbnail: '/images/products/oud-and-roses.webp',
    productId: 'oud-and-roses',
    sku: 'TSM-OUD-60',
  },
}

export const INITIAL_REELS: StorefrontReel[] = COMMUNITY_REELS.map((r, idx) => {
  const meta = DEFAULT_REEL_LINKS[r.id] || {
    thumbnail: '/images/products/nocturno.webp',
    productId: 'nocturno-elixir',
    sku: 'TSM-NOC-100',
  }
  return {
    id: r.id,
    caption: r.caption,
    handle: r.handle,
    views: r.views,
    videoUrl: r.videoUrl,
    thumbnailUrl: meta.thumbnail,
    linkedProductId: meta.productId,
    linkedSku: meta.sku,
    displayOrder: idx + 1,
    active: true,
  }
})

function mapReelFromDb(row: Record<string, any>): StorefrontReel {
  return {
    id: String(row.id),
    caption: row.caption || '',
    handle: row.handle || '@thescentmaverick',
    views: row.views || '10k',
    videoUrl: row.video_url ?? row.videoUrl ?? '',
    embedUrl: row.embed_url ?? row.embedUrl ?? undefined,
    thumbnailUrl: row.thumbnail_url ?? row.thumbnailUrl ?? '/images/products/nocturno.webp',
    linkedProductId: row.linked_product_id ?? row.linkedProductId ?? undefined,
    linkedSku: row.linked_sku ?? row.linkedSku ?? undefined,
    displayOrder: Number(row.display_order ?? row.displayOrder ?? 1),
    active: row.active !== false,
  }
}

function mapReelToDb(r: StorefrontReel): Record<string, any> {
  return {
    id: r.id,
    caption: r.caption,
    handle: r.handle,
    views: r.views,
    video_url: r.videoUrl ?? null,
    embed_url: r.embedUrl ?? null,
    thumbnail_url: r.thumbnailUrl ?? null,
    linked_product_id: r.linkedProductId ?? null,
    linked_sku: r.linkedSku ?? null,
    display_order: r.displayOrder,
    active: r.active !== false,
  }
}

export async function getStoredReels(): Promise<StorefrontReel[]> {
  if (typeof window === 'undefined') return INITIAL_REELS

  try {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('storefront_reels')
      .select('*')
      .order('display_order', { ascending: true })
    if (!error && data) {
      const mapped = data.map(mapReelFromDb)
      recordSyncStatus('storefront_reels', true, 'supabase', mapped.length)
      if (mapped.length > 0) {
        safeWriteLocal(STORAGE_KEYS.REELS_CMS, mapped)
        return mapped
      }
      const local = safeReadLocalArray<StorefrontReel>(STORAGE_KEYS.REELS_CMS)
      return local.length > 0
        ? local.sort((a, b) => a.displayOrder - b.displayOrder)
        : INITIAL_REELS
    }
    recordSyncStatus('storefront_reels', false, 'local', INITIAL_REELS.length, error?.message)
  } catch (err: any) {
    recordSyncStatus('storefront_reels', false, 'local', INITIAL_REELS.length, err?.message)
  }

  const local = safeReadLocalArray<StorefrontReel>(STORAGE_KEYS.REELS_CMS)
  return local.length > 0
    ? local.sort((a, b) => a.displayOrder - b.displayOrder)
    : INITIAL_REELS
}

export async function saveStoredReel(reel: StorefrontReel): Promise<StorefrontReel[]> {
  const current = await getStoredReels()
  const exists = current.some((r) => r.id === reel.id)
  const updatedList = (
    exists ? current.map((r) => (r.id === reel.id ? reel : r)) : [reel, ...current]
  ).sort((a, b) => a.displayOrder - b.displayOrder)

  safeWriteLocal(STORAGE_KEYS.REELS_CMS, updatedList)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-cms-updated'))
  }

  try {
    const supabase = createClient()
    const { error } = await supabase.from('storefront_reels').upsert(mapReelToDb(reel))
    if (!error) recordSyncStatus('storefront_reels', true, 'supabase', updatedList.length)
  } catch {
    // ignore
  }

  return updatedList
}

export async function deleteStoredReel(id: string): Promise<StorefrontReel[]> {
  const current = await getStoredReels()
  const updatedList = current.filter((r) => r.id !== id)
  safeWriteLocal(STORAGE_KEYS.REELS_CMS, updatedList)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-cms-updated'))
  }

  try {
    const supabase = createClient()
    await supabase.from('storefront_reels').delete().eq('id', id)
  } catch {
    // ignore
  }

  return updatedList
}

// ──────────────────────────────────────────────
// 17. USER, PHONE NUMBER & EMAIL BLOCKLIST PERSISTENCE (ZERO MOCK DATA)
// ──────────────────────────────────────────────
export function normalizeIdentifierValue(
  value: string,
  type: BlockedIdentifier['identifierType']
): string {
  const trimmed = value.trim()
  if (type === 'phone') {
    const digits = trimmed.replace(/\D/g, '')
    return digits.length >= 10 ? digits.slice(-10) : digits
  }
  return trimmed.toLowerCase()
}

function mapBlockedFromDb(row: Record<string, any>): BlockedIdentifier {
  return {
    id: String(row.id),
    identifier: row.identifier || '',
    identifierType: row.identifier_type ?? row.identifierType ?? 'phone',
    customerName: row.customer_name ?? row.customerName ?? undefined,
    reason: row.reason || 'Fake COD / RTO Abuser',
    blockedDate: row.blocked_date ?? row.blockedDate ?? '',
    createdAt: row.created_at ?? row.createdAt ?? undefined,
  }
}

export async function getStoredBlockedList(): Promise<BlockedIdentifier[]> {
  if (typeof window === 'undefined') return []

  try {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('blocked_identifiers')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error && data) {
      const mapped = data.map(mapBlockedFromDb)
      recordSyncStatus('blocked_identifiers', true, 'supabase', mapped.length)
      safeWriteLocal(STORAGE_KEYS.BLOCKED_LIST, mapped)
      return mapped
    }
    recordSyncStatus('blocked_identifiers', false, 'local', 0, error?.message)
  } catch (err: any) {
    recordSyncStatus('blocked_identifiers', false, 'local', 0, err?.message)
  }

  return safeReadLocalArray<BlockedIdentifier>(STORAGE_KEYS.BLOCKED_LIST)
}

export async function blockIdentifier(entry: {
  identifier: string
  identifierType: BlockedIdentifier['identifierType']
  customerName?: string
  reason: string
}): Promise<BlockedIdentifier[]> {
  const current = await getStoredBlockedList()
  const normalized = normalizeIdentifierValue(entry.identifier, entry.identifierType)
  if (!normalized) return current

  const nowDateLabel = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  })

  const existing = current.find(
    (b) =>
      normalizeIdentifierValue(b.identifier, b.identifierType) === normalized &&
      b.identifierType === entry.identifierType
  )

  const record: BlockedIdentifier = {
    id: existing?.id || `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    identifier: normalized,
    identifierType: entry.identifierType,
    customerName: entry.customerName?.trim() || existing?.customerName,
    reason: entry.reason.trim() || 'Fake COD / RTO Abuser',
    blockedDate: existing?.blockedDate || nowDateLabel,
    createdAt: existing?.createdAt || new Date().toISOString(),
  }

  const updatedList = existing
    ? current.map((b) => (b.id === record.id ? record : b))
    : [record, ...current]

  safeWriteLocal(STORAGE_KEYS.BLOCKED_LIST, updatedList)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-blocked-updated'))
  }

  try {
    const supabase = createClient()
    const { error } = await supabase.from('blocked_identifiers').upsert(
      {
        id: record.id,
        identifier: record.identifier,
        identifier_type: record.identifierType,
        customer_name: record.customerName ?? null,
        reason: record.reason,
        blocked_date: record.blockedDate,
        created_at: record.createdAt,
      },
      { onConflict: 'identifier' }
    )
    if (!error) recordSyncStatus('blocked_identifiers', true, 'supabase', updatedList.length)
  } catch {
    // ignore
  }

  return updatedList
}

export async function unblockIdentifier(id: string): Promise<BlockedIdentifier[]> {
  const current = await getStoredBlockedList()
  const updatedList = current.filter((b) => b.id !== id)

  safeWriteLocal(STORAGE_KEYS.BLOCKED_LIST, updatedList)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tsm-blocked-updated'))
  }

  try {
    const supabase = createClient()
    await supabase.from('blocked_identifiers').delete().eq('id', id)
  } catch {
    // ignore
  }

  return updatedList
}

export async function checkCheckoutBlocked(params: {
  phone: string
  email?: string
}): Promise<{ blocked: boolean; reason?: string }> {
  const normPhone = normalizeIdentifierValue(params.phone || '', 'phone')
  const normEmail = normalizeIdentifierValue(params.email || '', 'email')

  // Prefer server-side SECURITY DEFINER RPC (safe under strict RLS)
  try {
    const supabase = createClient()
    const { data, error } = await supabase.rpc('check_checkout_blocked', {
      p_phone: normPhone,
      p_email: normEmail,
    })
    if (!error && data && typeof data.blocked === 'boolean') {
      return {
        blocked: data.blocked,
        reason: data.reason || undefined,
      }
    }
  } catch {
    // Fall back to direct read if RPC is not yet provisioned
  }

  const [blockedList, customers] = await Promise.all([
    getStoredBlockedList(),
    getStoredCustomers(),
  ])

  const matchedBlock = blockedList.find((b) => {
    const target = normalizeIdentifierValue(b.identifier, b.identifierType)
    if (normPhone && b.identifierType === 'phone' && target === normPhone) return true
    if (normEmail && (b.identifierType === 'email' || b.identifierType === 'account') && target === normEmail) {
      return true
    }
    if (normPhone && target === normPhone) return true
    return false
  })

  if (matchedBlock) {
    return {
      blocked: true,
      reason: matchedBlock.reason || 'This phone/email has been restricted from placing orders.',
    }
  }

  // Also check Suspended Customer CRM accounts
  const suspendedCustomer = customers.find(
    (c) =>
      c.status === 'Suspended' &&
      ((normEmail && c.email.toLowerCase() === normEmail) ||
        (normPhone && normalizeIdentifierValue(c.phone, 'phone') === normPhone))
  )

  if (suspendedCustomer) {
    return {
      blocked: true,
      reason: 'Customer account suspended due to order policy violation.',
    }
  }

  return { blocked: false }
}

// ──────────────────────────────────────────────
// 18. MANUAL / OFFLINE POS SALE CREATION (Stock Deduct + Order + CRM + Analytics)
// ──────────────────────────────────────────────
export interface ManualPosSaleItemInput {
  productId: string
  variantSku: string
  quantity: number
  unitSalePrice: number
}

export async function createManualPosSale(params: {
  items: ManualPosSaleItemInput[]
  paymentMode: 'Cash' | 'UPI' | 'Bank Transfer'
  customerName: string
  customerPhone: string
  customerCity?: string
  notes?: string
  channelLabel?: string
  actor?: string
}): Promise<{
  ok: boolean
  error?: string
  order?: Order
  orders?: Order[]
  products?: Product[]
  ledger?: InventoryLedgerEntry[]
}> {
  if (!params.items || params.items.length === 0) {
    return { ok: false, error: 'Please select at least one product and variant.' }
  }

  const [currentProducts, settings] = await Promise.all([
    getStoredProducts(),
    getStoredSettings(),
  ])
  const resolvedLines: {
    product: Product
    variant: ProductVariant
    quantity: number
    unitSalePrice: number
    lineTotal: number
  }[] = []

  // Track requested quantity per product+sku in case the same variant appears twice
  const requestedPerKey: Record<string, number> = {}

  for (const item of params.items) {
    const prod = currentProducts.find((p) => p.id === item.productId)
    if (!prod) {
      return { ok: false, error: 'Selected fragrance was not found in the catalog.' }
    }
    const variants = getNormalizedProductVariants(prod)
    const variant =
      variants.find((v) => v.sku.toUpperCase() === item.variantSku.toUpperCase()) || variants[0]
    if (!variant) {
      return { ok: false, error: `No active variant found for ${prod.name}.` }
    }
    const qty = Math.max(1, Math.floor(Number(item.quantity || 1)))
    const unitPrice = Math.max(0, Number(item.unitSalePrice ?? variant.price))
    const key = `${prod.id}::${variant.sku.toUpperCase()}`
    requestedPerKey[key] = (requestedPerKey[key] || 0) + qty

    if (variant.stock_available < requestedPerKey[key]) {
      return {
        ok: false,
        error: `Insufficient available stock for ${prod.name} (${variant.volume_ml}ml · ${variant.sku}). Available: ${variant.stock_available}, Requested: ${requestedPerKey[key]}.`,
      }
    }

    resolvedLines.push({
      product: prod,
      variant,
      quantity: qty,
      unitSalePrice: unitPrice,
      lineTotal: unitPrice * qty,
    })
  }

  const totalAmount = resolvedLines.reduce((acc, l) => acc + l.lineTotal, 0)
  const listMrpSubtotal = resolvedLines.reduce(
    (acc, l) => acc + (l.variant.price || l.unitSalePrice) * l.quantity,
    0
  )
  const discountAmount = Math.max(0, listMrpSubtotal - totalAmount)
  const gstTax = Math.round((totalAmount * 0.18) / 1.18)

  const now = new Date()
  const orderId = `POS-${now.getTime().toString(36).toUpperCase().slice(-4)}-${Math.floor(
    100 + Math.random() * 900
  )}`
  const dateFormatted = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
  const invoiceNum = `POS-INV-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
  const cleanName = params.customerName.trim() || 'Offline / DM Customer'
  const cleanPhone = params.customerPhone.trim() || 'Not Provided'
  const cleanCity = params.customerCity?.trim() || 'Offline / Direct Handover'
  const channelText = params.channelLabel?.trim() || 'Manual / Offline POS'

  // 1. Automatically deduct stock from each sold variant & log in immutable ledger
  let latestProducts = currentProducts
  let latestLedger: InventoryLedgerEntry[] = await getStoredLedger()
  for (const line of resolvedLines) {
    const adj = await adjustProductVariantStock({
      productId: line.product.id,
      variantSku: line.variant.sku,
      deltaQty: -line.quantity,
      reason: 'MANUAL_SALE',
      actor: params.actor?.trim() || channelText,
      orderId,
    })
    latestProducts = adj.products
    latestLedger = adj.ledger
  }

  const combinedNoteParts: string[] = []
  if (params.channelLabel?.trim()) combinedNoteParts.push(`[${params.channelLabel.trim()}]`)
  if (params.notes?.trim()) combinedNoteParts.push(params.notes.trim())

  const phoneDigits = cleanPhone.replace(/\D/g, '').slice(-10)
  const customerEmail = phoneDigits
    ? `pos.${phoneDigits}@offline.thescentmaverick.in`
    : `pos.${Date.now()}@offline.thescentmaverick.in`

  const newOrder: Order = {
    id: orderId,
    customerName: cleanName,
    email: customerEmail,
    phone: cleanPhone,
    city: cleanCity,
    items: resolvedLines.map((l) => ({
      productName: `${l.product.name} (${l.variant.volume_ml}ml)`,
      quantity: l.quantity,
      price: l.unitSalePrice,
    })),
    totalAmount,
    status: 'Delivered',
    date: dateFormatted,
    createdAt: now.toISOString(),
    paymentMethod: `Manual / Offline (${params.paymentMode})`,
    customerNote: combinedNoteParts.join(' · ') || undefined,
    shippingAddress: {
      fullName: cleanName,
      street: `${channelText} Sale`,
      city: cleanCity,
      state: 'India',
      postcode: '000000',
      country: 'India',
      phone: cleanPhone,
    },
    detailedItems: resolvedLines.map((l) => ({
      variantId: l.variant.id,
      sku: l.variant.sku,
      productName: l.product.name,
      size: `${l.variant.volume_ml}ml`,
      quantity: l.quantity,
      unitPrice: l.unitSalePrice,
      totalPrice: l.lineTotal,
      hsnCode: settings.hsnCode || '330300',
      taxRate: 18,
      taxAmount: Math.round((l.lineTotal * 0.18) / 1.18),
    })),
    financials: {
      subtotal: listMrpSubtotal,
      discountAmount,
      cgst: Math.round(gstTax / 2),
      sgst: Math.round(gstTax / 2),
      igst: 0,
      totalTax: gstTax,
      shippingFee: 0,
      totalAmount,
    },
    payment: {
      method: `Manual / Offline (${params.paymentMode})`,
      status: 'paid',
      paidAt: dateFormatted,
      refundedAmount: 0,
      refunds: [],
    },
    fulfillment: {
      status: 'Delivered',
      courier: 'Manual / Offline',
      deliveredAt: dateFormatted,
      isDangerousGoodsApproved: true,
      packageWeightGrams: resolvedLines.reduce(
        (acc, l) => acc + l.quantity * (l.variant.weight_grams || 450),
        0
      ),
    },
    invoice: {
      invoiceNumber: invoiceNum,
      invoiceDate: dateFormatted,
      sellerName: settings.legalEntityName || 'Luxsiva Scentura LLP',
      sellerGSTIN: settings.gstin || '27AAHCL8829M1Z8',
      sellerAddress:
        settings.registeredAddress ||
        'Unit 402, Trade Square, Senapati Bapat Marg, Lower Parel, Mumbai, Maharashtra 400013',
      isGift: false,
    },
    timeline: [
      {
        timestamp: dateFormatted,
        actor: params.actor?.trim() || 'Admin POS',
        event: `Manual / Offline Sale Recorded (${params.paymentMode})`,
        note: `Inventory deducted automatically from vault SKUs.`,
      },
    ],
  }

  // 2. Log order under Orders (automatically included in Sales Analytics)
  const updatedOrders = await createStoredOrder(newOrder)

  // 3. Upsert customer profile in Customer CRM if phone or name was supplied
  if (cleanPhone !== 'Not Provided') {
    try {
      const existingCustomers = await getStoredCustomers()
      const normPhone = normalizeIdentifierValue(cleanPhone, 'phone')
      const matchedCust = existingCustomers.find(
        (c) => normalizeIdentifierValue(c.phone, 'phone') === normPhone
      )
      if (matchedCust) {
        await saveStoredCustomer({
          ...matchedCust,
          orderCount: (matchedCust.orderCount || 0) + 1,
          totalSpend: (matchedCust.totalSpend || 0) + totalAmount,
          netSpend: (matchedCust.netSpend || 0) + totalAmount,
          notes: params.notes?.trim()
            ? [matchedCust.notes, `[POS ${orderId}]: ${params.notes.trim()}`]
              .filter(Boolean)
              .join('\n')
            : matchedCust.notes,
        })
      } else {
        await saveStoredCustomer({
          id: `cust-${now.getTime().toString(36)}`,
          name: cleanName,
          email: customerEmail,
          phone: cleanPhone,
          city: cleanCity,
          addresses: [
            {
              street: `${channelText} Buyer`,
              city: cleanCity,
              state: 'India',
              postcode: '000000',
            },
          ],
          orderCount: 1,
          totalSpend: totalAmount,
          netSpend: totalAmount,
          joinedDate: dateFormatted.split(',')[0],
          createdAt: now.toISOString(),
          tier: totalAmount >= 15000 ? 'VIP Sovereign' : totalAmount >= 5000 ? 'Collector' : 'Client',
          status: 'Active',
          wishlistIds: [],
          marketingOptIn: { whatsapp: true, sms: true, email: false },
          notes: params.notes?.trim() ? `[POS ${orderId}]: ${params.notes.trim()}` : undefined,
        })
      }
    } catch {
      // CRM update non-blocking
    }
  }

  return {
    ok: true,
    order: newOrder,
    orders: updatedOrders,
    products: latestProducts,
    ledger: latestLedger,
  }
}

// ──────────────────────────────────────────────
// 19. SOCIAL LINK NORMALIZER & WHOLESALE EXPENSES / COGS TRACKER
// ──────────────────────────────────────────────
export function normalizeSocialUrl(
  raw: string | undefined,
  platform: 'instagram' | 'facebook' | 'youtube' | 'whatsapp' | 'twitter'
): string | null {
  const val = (raw || '').trim()
  if (!val) return null
  if (/^https?:\/\//i.test(val)) return val

  const cleanedHandle = val.replace(/^@+/, '').trim()
  if (!cleanedHandle) return null

  switch (platform) {
    case 'instagram':
      return `https://instagram.com/${cleanedHandle}`
    case 'facebook':
      return `https://facebook.com/${cleanedHandle}`
    case 'youtube':
      return val.startsWith('@')
        ? `https://youtube.com/${val}`
        : `https://youtube.com/@${cleanedHandle}`
    case 'twitter':
      return `https://x.com/${cleanedHandle}`
    case 'whatsapp': {
      const digits = val.replace(/\D/g, '')
      return digits ? `https://wa.me/${digits}` : null
    }
  }
}

export interface WholesaleExpense {
  id: string
  supplierName: string
  invoiceBatch: string
  amountPaid: number
  purchaseDate: string // YYYY-MM-DD
  paymentMode?: string
  notes?: string
  createdAt?: string
}

function mapExpenseFromDb(row: Record<string, any>): WholesaleExpense {
  return {
    id: String(row.id),
    supplierName: row.supplier_name ?? row.supplierName ?? '',
    invoiceBatch: row.invoice_batch ?? row.invoiceBatch ?? '',
    amountPaid: Number(row.amount_paid ?? row.amountPaid ?? 0),
    purchaseDate: row.purchase_date ?? row.purchaseDate ?? '',
    paymentMode: row.payment_mode ?? row.paymentMode ?? 'Bank Transfer',
    notes: row.notes ?? undefined,
    createdAt: row.created_at ?? row.createdAt ?? undefined,
  }
}

function mapExpenseToDb(exp: WholesaleExpense): Record<string, any> {
  return {
    id: exp.id,
    supplier_name: exp.supplierName,
    invoice_batch: exp.invoiceBatch,
    amount_paid: exp.amountPaid,
    purchase_date: exp.purchaseDate,
    payment_mode: exp.paymentMode || 'Bank Transfer',
    notes: exp.notes ?? null,
    created_at: exp.createdAt ?? new Date().toISOString(),
  }
}

export async function getStoredExpenses(): Promise<WholesaleExpense[]> {
  if (typeof window === 'undefined') return []

  try {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('wholesale_expenses')
      .select('*')
      .order('purchase_date', { ascending: false })
    if (!error && data) {
      const mapped = data.map(mapExpenseFromDb)
      recordSyncStatus('wholesale_expenses', true, 'supabase', mapped.length)
      safeWriteLocal(STORAGE_KEYS.WHOLESALE_EXPENSES, mapped)
      return mapped
    }
    recordSyncStatus('wholesale_expenses', false, 'local', 0, error?.message)
  } catch (err: any) {
    recordSyncStatus('wholesale_expenses', false, 'local', 0, err?.message || 'Query failed')
  }

  return safeReadLocalArray<WholesaleExpense>(STORAGE_KEYS.WHOLESALE_EXPENSES)
}

export async function saveStoredExpense(expense: WholesaleExpense): Promise<WholesaleExpense[]> {
  const current = await getStoredExpenses()
  const exists = current.some((e) => e.id === expense.id)
  const withTimestamp: WholesaleExpense = {
    ...expense,
    createdAt: expense.createdAt || new Date().toISOString(),
  }
  const updatedList = (
    exists
      ? current.map((e) => (e.id === expense.id ? withTimestamp : e))
      : [withTimestamp, ...current]
  ).sort((a, b) => (b.purchaseDate || '').localeCompare(a.purchaseDate || ''))

  safeWriteLocal(STORAGE_KEYS.WHOLESALE_EXPENSES, updatedList)

  try {
    const supabase = createClient()
    const { error } = await supabase
      .from('wholesale_expenses')
      .upsert(mapExpenseToDb(withTimestamp))
    if (!error) {
      recordSyncStatus('wholesale_expenses', true, 'supabase', updatedList.length)
    } else {
      recordSyncStatus('wholesale_expenses', false, 'local', updatedList.length, error.message)
    }
  } catch (err: any) {
    recordSyncStatus('wholesale_expenses', false, 'local', updatedList.length, err?.message)
  }

  return updatedList
}

export async function deleteStoredExpense(id: string): Promise<WholesaleExpense[]> {
  const current = await getStoredExpenses()
  const updatedList = current.filter((e) => e.id !== id)
  safeWriteLocal(STORAGE_KEYS.WHOLESALE_EXPENSES, updatedList)

  try {
    const supabase = createClient()
    const { error } = await supabase.from('wholesale_expenses').delete().eq('id', id)
    if (!error) {
      recordSyncStatus('wholesale_expenses', true, 'supabase', updatedList.length)
    }
  } catch {
    // ignore
  }

  return updatedList
}

export interface SkuCogsSummary {
  sku: string
  productName: string
  brand: string
  unitsSold: number
  unitLandedCost: number
  totalCogs: number
  revenue: number
  grossProfit: number
  marginPct: number
}

export interface OrdersCogsSummary {
  validOrdersCount: number
  unitsSold: number
  netRevenue: number
  totalCogs: number
  grossProfit: number
  grossMarginPct: number
  skuRows: SkuCogsSummary[]
}

export function computeOrdersCogsAndProfit(
  orders: Order[],
  products: Product[]
): OrdersCogsSummary {
  let validOrdersCount = 0
  let unitsSold = 0
  let netRevenue = 0
  let totalCogs = 0
  const skuMap: Record<string, SkuCogsSummary> = {}

  orders.forEach((order) => {
    if (isOrderExcludedFromRevenue(order)) return
    validOrdersCount += 1
    const orderNet = getOrderNetRealizedRevenue(order)
    netRevenue += orderNet

    const lineItems =
      order.detailedItems && order.detailedItems.length > 0
        ? order.detailedItems.map((d) => ({
          sku: d.sku,
          productName: d.productName,
          quantity: Number(d.quantity || 1),
          revenue: Number(d.totalPrice ?? (d.unitPrice || 0) * (d.quantity || 1)),
        }))
        : order.items.map((it) => ({
          sku: `SKU-${it.productName.slice(0, 6).toUpperCase().replace(/[^A-Z0-9]/g, '')}`,
          productName: it.productName,
          quantity: Number(it.quantity || 1),
          revenue: Number(it.price || 0) * Number(it.quantity || 1),
        }))

    const rawLinesSum = lineItems.reduce((acc, l) => acc + l.revenue, 0)
    const discountScale = rawLinesSum > 0 ? orderNet / rawLinesSum : 1

    lineItems.forEach((line) => {
      const matchedProd = products.find(
        (p) =>
          p.name.toLowerCase() === line.productName.toLowerCase() ||
          line.productName.toLowerCase().includes(p.name.toLowerCase()) ||
          p.variants?.some((v) => v.sku.toUpperCase() === line.sku.toUpperCase())
      )
      const normalizedVars = matchedProd ? getNormalizedProductVariants(matchedProd) : []
      const matchedVar =
        normalizedVars.find((v) => v.sku.toUpperCase() === line.sku.toUpperCase()) ||
        normalizedVars[0]

      const unitCost = Number(
        matchedVar?.landed_cost ??
        Math.round((matchedProd?.price || line.revenue / Math.max(1, line.quantity)) * 0.45)
      )
      const lineCost = unitCost * line.quantity
      const realizedLineRev = Math.round(line.revenue * discountScale)
      const resolvedSku = matchedVar?.sku || line.sku

      unitsSold += line.quantity
      totalCogs += lineCost

      if (!skuMap[resolvedSku]) {
        skuMap[resolvedSku] = {
          sku: resolvedSku,
          productName: matchedProd?.name || line.productName,
          brand: matchedProd?.house || 'The Scent Maverick',
          unitsSold: 0,
          unitLandedCost: unitCost,
          totalCogs: 0,
          revenue: 0,
          grossProfit: 0,
          marginPct: 0,
        }
      }
      skuMap[resolvedSku].unitsSold += line.quantity
      skuMap[resolvedSku].totalCogs += lineCost
      skuMap[resolvedSku].revenue += realizedLineRev
    })
  })

  const skuRows = Object.values(skuMap)
    .map((r) => {
      const gp = r.revenue - r.totalCogs
      return {
        ...r,
        grossProfit: gp,
        marginPct: r.revenue > 0 ? Math.round((gp / r.revenue) * 1000) / 10 : 0,
      }
    })
    .sort((a, b) => b.grossProfit - a.grossProfit)

  const grossProfit = netRevenue - totalCogs
  const grossMarginPct =
    netRevenue > 0 ? Math.round((grossProfit / netRevenue) * 1000) / 10 : 0

  return {
    validOrdersCount,
    unitsSold,
    netRevenue,
    totalCogs,
    grossProfit,
    grossMarginPct,
    skuRows,
  }
}

// ──────────────────────────────────────────────
// 20. PRODUCTION HELPERS: WHATSAPP NORMALIZER, IST DATE, COUPON RPC & AUTO-RESTOCK
// ──────────────────────────────────────────────
export function formatWhatsAppNumber(rawPhone: string | undefined): string {
  const digits = (rawPhone || '').replace(/\D/g, '').replace(/^0+/, '')
  if (!digits) return '918858984994'
  if (digits.length === 10) return `91${digits}`
  if (digits.startsWith('91') && digits.length >= 12) return digits.slice(0, 12)
  return digits
}

export function getTodayIstDateString(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

export async function incrementCouponUsageSafely(coupon: Coupon): Promise<void> {
  try {
    const supabase = createClient()
    const { error } = await supabase.rpc('increment_coupon_usage', {
      p_coupon_id: coupon.id,
    })
    if (!error) return
  } catch {
    // fallback if RPC not provisioned
  }
  await saveStoredCoupon({
    ...coupon,
    usedCount: (coupon.usedCount || 0) + 1,
  })
}

export async function updateOrderStatusWithStockSync(params: {
  order: Order
  newStatus: Order['status']
  actor?: string
}): Promise<{
  orders: Order[]
  products: Product[]
  ledger: InventoryLedgerEntry[]
  restockedUnits: number
}> {
  const { order, newStatus, actor = 'Admin Fulfillment' } = params
  const restockTargets: Order['status'][] = ['Cancelled', 'RTO', 'Returned']
  const shouldAttemptRestock =
    restockTargets.includes(newStatus) && !restockTargets.includes(order.status)

  const nowStr = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
  let restockedUnits = 0
  let latestProducts = await getStoredProducts()
  let latestLedger = await getStoredLedger()

  if (shouldAttemptRestock) {
    const alreadyRestocked = latestLedger.some(
      (entry) =>
        entry.orderId === order.id &&
        (entry.reason === 'CANCEL_RESTOCK' || entry.reason === 'RETURN_RESTOCK')
    )

    if (!alreadyRestocked) {
      const reason: InventoryLedgerEntry['reason'] =
        newStatus === 'Cancelled' ? 'CANCEL_RESTOCK' : 'RETURN_RESTOCK'

      const lines =
        order.detailedItems && order.detailedItems.length > 0
          ? order.detailedItems.map((d) => ({
            sku: d.sku,
            productName: d.productName,
            quantity: Math.max(1, Number(d.quantity || 1)),
          }))
          : order.items.map((it) => ({
            sku: '',
            productName: it.productName,
            quantity: Math.max(1, Number(it.quantity || 1)),
          }))

      for (const line of lines) {
        const matchedProd = latestProducts.find(
          (p) =>
            p.name.toLowerCase() === line.productName.toLowerCase() ||
            line.productName.toLowerCase().includes(p.name.toLowerCase()) ||
            p.variants?.some((v) => v.sku.toUpperCase() === line.sku.toUpperCase())
        )
        if (!matchedProd) continue

        const normalizedVars = getNormalizedProductVariants(matchedProd)
        const matchedVar =
          (line.sku &&
            normalizedVars.find((v) => v.sku.toUpperCase() === line.sku.toUpperCase())) ||
          normalizedVars[0]
        if (!matchedVar) continue

        const adj = await adjustProductVariantStock({
          productId: matchedProd.id,
          variantSku: matchedVar.sku,
          deltaQty: line.quantity,
          reason,
          actor,
          orderId: order.id,
        })
        latestProducts = adj.products
        latestLedger = adj.ledger
        restockedUnits += line.quantity
      }
    }
  }

  const timelineEventNote =
    restockedUnits > 0
      ? `Auto-restocked ${restockedUnits} bottle(s) back to vault inventory`
      : undefined

  const updatedOrder: Order = {
    ...order,
    status: newStatus,
    fulfillment: order.fulfillment
      ? {
        ...order.fulfillment,
        status: newStatus as any,
      }
      : undefined,
    timeline: [
      ...(order.timeline || []),
      {
        timestamp: nowStr,
        actor,
        event: `Order status changed to ${newStatus}`,
        note: timelineEventNote,
      },
    ],
  }

  const orders = await updateStoredOrder(updatedOrder)

  const emailEvent = mapStatusToEmailEvent(newStatus)
  if (emailEvent && order.status !== newStatus) {
    void sendOrderLifecycleEmail({
      event: emailEvent,
      orderId: updatedOrder.id,
      customerName: updatedOrder.customerName,
      customerEmail: updatedOrder.email,
      items: updatedOrder.items,
      totalAmount: updatedOrder.totalAmount,
      paymentMethod: updatedOrder.paymentMethod,
      paymentId: updatedOrder.payment?.razorpayPaymentId,
      shippingCity: updatedOrder.city,
      courier: updatedOrder.fulfillment?.courier,
      trackingId: updatedOrder.fulfillment?.awb,
    })
  }

  return { orders, products: latestProducts, ledger: latestLedger, restockedUnits }
}

const WISHLIST_STORAGE_KEY = 'tsm_wishlist_ids_v1'

export function getWishlistIds(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.map(String) : []
  } catch {
    return []
  }
}

export function toggleWishlistId(productId: string): { ids: string[]; saved: boolean } {
  const current = getWishlistIds()
  const exists = current.includes(productId)
  const next = exists ? current.filter((id) => id !== productId) : [productId, ...current]
  if (typeof window !== 'undefined') {
    safeWriteLocal(WISHLIST_STORAGE_KEY, next)
    window.dispatchEvent(new CustomEvent('tsm-wishlist-updated', { detail: next }))
  }
  return { ids: next, saved: !exists }
}

export async function submitStoredProductReview(params: {
  productId: string
  author: string
  location: string
  rating: number
  comment: string
}): Promise<{
  ok: boolean
  syncedToSupabase: boolean
  reviews: Product['reviews']
  rating: number
  reviewsCount: number
  error?: string
}> {
  const cleanRating = Math.min(5, Math.max(1, Math.round(Number(params.rating) || 5)))
  const cleanAuthor = params.author.trim()
  const cleanLocation = params.location.trim() || 'India'
  const cleanComment = params.comment.trim()

  const fallbackReview = {
    id: `rev-${Date.now()}`,
    author: cleanAuthor,
    location: cleanLocation,
    rating: cleanRating,
    date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    comment: cleanComment,
    verified: true,
  }

  let syncedToSupabase = false
  let resolvedReviews: NonNullable<Product['reviews']> | null = null
  let resolvedRating: number | null = null
  let resolvedCount: number | null = null

  try {
    const supabase = createClient()
    const { data, error } = await supabase.rpc('submit_product_review', {
      p_product_id: params.productId,
      p_author: cleanAuthor,
      p_location: cleanLocation,
      p_rating: cleanRating,
      p_comment: cleanComment,
    })

    if (!error && data && (data as any).ok) {
      syncedToSupabase = true
      const payload = data as any
      resolvedReviews = Array.isArray(payload.reviews) ? payload.reviews : null
      resolvedCount = Number(payload.reviews_count ?? 0)
      resolvedRating = Number(payload.rating ?? cleanRating)
    }
  } catch {
    // RPC may not be deployed yet — fall back cleanly to local catalog state
  }

  const current = await getStoredProducts()
  const target = current.find((p) => p.id === params.productId)
  const existingReviews = Array.isArray(target?.reviews) ? target.reviews : []
  const nextReviews = resolvedReviews || [fallbackReview, ...existingReviews]
  const nextCount = resolvedCount ?? nextReviews.length
  const nextRating =
    resolvedRating ??
    Number(
      (
        nextReviews.reduce((acc, r) => acc + Number(r.rating || 5), 0) /
        Math.max(1, nextReviews.length)
      ).toFixed(1)
    )

  if (target) {
    const updatedList = current.map((p) =>
      p.id === params.productId
        ? {
          ...p,
          reviews: nextReviews,
          reviewsCount: nextCount,
          rating: nextRating,
        }
        : p
    )
    if (typeof window !== 'undefined') {
      safeWriteLocal(STORAGE_KEYS.PRODUCTS, updatedList)
      window.dispatchEvent(new CustomEvent('tsm-products-updated'))
    }
  }

  return {
    ok: true,
    syncedToSupabase,
    reviews: nextReviews,
    rating: nextRating,
    reviewsCount: nextCount,
  }
}
