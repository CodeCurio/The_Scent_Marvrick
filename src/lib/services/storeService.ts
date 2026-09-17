import { Product, PRODUCTS } from '@/data/fragrances'
import { createClient } from '@/lib/supabase/client'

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
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  conciergeHotline: '+91 8858984994',
  conciergeEmail: 'concierge@thescentmaverick.com',
  announcementBarText: 'Zero decants · Zero clones · Sealed collector edition bottles only',
  freeShippingThreshold: 0,
  standardShippingFee: 0,
  currencySymbol: '₹',
  dispatchSLA: 'Within 24-48 Hours via Bluedart Express Air',
  maintenanceMode: false,
  maintenanceMessage: 'Vault is undergoing scheduled private curation. Check back shortly.',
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
      updated_at: new Date().toISOString(),
    })
  } catch {
    // Supabase fallback
  }

  return updated
}
