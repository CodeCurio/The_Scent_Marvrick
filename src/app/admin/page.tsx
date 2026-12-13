'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import {
  Package,
  ShoppingBag,
  Layers,
  Droplets,
  MessageSquare,
  TrendingUp,
  Settings,
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  X,
  ExternalLink,
  ShieldCheck,
  Crown,
  DollarSign,
  Users,
  Eye,
  EyeOff,
  Filter,
  RefreshCw,
  Phone,
  Mail,
  AlertCircle,
  ChevronDown,
  Lock,
  LogOut,
  ArrowLeft,
  KeyRound,
  Printer,
  MapPin,
  Tag,
  Check,
  Power,
  Truck,
  RotateCcw,
  FileSpreadsheet,
  Download,
  ShieldAlert,
  Database,
  LayoutTemplate,
  Video,
  ShieldBan,
  PackageCheck,
  Receipt,
  Calculator,
} from 'lucide-react'
import { PRODUCTS, Product, formatINR } from '@/data/fragrances'
import { useAuth } from '@/context/AuthContext'
import {
  Order,
  CustomerInquiry,
  FragranceCategory,
  OlfactoryNote,
  StoreSettings,
  Coupon,
  CustomerProfile,
  OrderReturn,
  InventoryLedgerEntry,
  TableSyncStatus,
  DEFAULT_STORE_SETTINGS,
  INITIAL_CATEGORIES,
  INITIAL_NOTES,
  getStoredProducts,
  saveStoredProduct,
  deleteStoredProduct,
  toggleStoredProductStock,
  getStoredOrders,
  updateStoredOrderStatus,
  getStoredInquiries,
  updateStoredInquiryStatus,
  getStoredCategories,
  saveStoredCategory,
  deleteStoredCategory,
  getStoredNotes,
  saveStoredNote,
  deleteStoredNote,
  getStoredSettings,
  saveStoredSettings,
  getStoredCoupons,
  getStoredCustomers,
  getStoredReturns,
  getStoredLedger,
  HeroBannerConfig,
  BrandPartner,
  PolicyPageConfig,
  BlogArticle,
  HomepageSectionsConfig,
  StorefrontReel,
  BlockedIdentifier,
  WholesaleExpense,
  INITIAL_HERO_CONFIG,
  INITIAL_BRAND_PARTNERS,
  INITIAL_POLICY_PAGES,
  INITIAL_ARTICLES,
  INITIAL_HOMEPAGE_SECTIONS,
  INITIAL_REELS,
  getStoredHeroConfig,
  getStoredBrands,
  getStoredPolicies,
  getStoredArticles,
  getStoredHomepageSections,
  getStoredReels,
  getStoredBlockedList,
  getStoredExpenses,
  getDatabaseSyncReport,
  syncCatalogAndCmsToSupabase,
  isOrderExcludedFromRevenue,
  getOrderNetRealizedRevenue,
  updateOrderStatusWithStockSync,
  formatWhatsAppNumber,
} from '@/lib/services/storeService'
import { createClient } from '@/lib/supabase/client'
import ImageDropzoneField from '@/components/admin/ImageDropzoneField'

const TabLoadingFallback = () => (
  <div className="p-10 rounded-2xl bg-white border border-slate-200 text-center text-xs text-slate-500 animate-pulse">
    Loading workspace module...
  </div>
)

const OrderWorkspaceModal = dynamic(() => import('@/components/admin/OrderWorkspaceModal'), { loading: TabLoadingFallback })
const ProductVariantModal = dynamic(() => import('@/components/admin/ProductVariantModal'), { loading: TabLoadingFallback })
const CouponsTab = dynamic(() => import('@/components/admin/CouponsTab'), { loading: TabLoadingFallback })
const CustomersTab = dynamic(() => import('@/components/admin/CustomersTab'), { loading: TabLoadingFallback })
const ReturnsTab = dynamic(() => import('@/components/admin/ReturnsTab'), { loading: TabLoadingFallback })
const ReportsTab = dynamic(() => import('@/components/admin/ReportsTab'), { loading: TabLoadingFallback })
const CmsStorefrontTab = dynamic(() => import('@/components/admin/CmsStorefrontTab'), { loading: TabLoadingFallback })
const SecurityAuthTab = dynamic(() => import('@/components/admin/SecurityAuthTab'), { loading: TabLoadingFallback })
const BrandsTab = dynamic(() => import('@/components/admin/BrandsTab'), { loading: TabLoadingFallback })
const StockLedgerTab = dynamic(() => import('@/components/admin/StockLedgerTab'), { loading: TabLoadingFallback })
const ReelsManagerTab = dynamic(() => import('@/components/admin/ReelsManagerTab'), { loading: TabLoadingFallback })
const BlockedListTab = dynamic(() => import('@/components/admin/BlockedListTab'), { loading: TabLoadingFallback })
const QuickStockTab = dynamic(() => import('@/components/admin/QuickStockTab'), { loading: TabLoadingFallback })
const ManualSaleTab = dynamic(() => import('@/components/admin/ManualSaleTab'), { loading: TabLoadingFallback })
const ExpensesProfitTab = dynamic(() => import('@/components/admin/ExpensesProfitTab'), { loading: TabLoadingFallback })

export default function AdminDashboard() {
  const { user, loading: authLoading, signInWithPassword, signOut, isConfigured } = useAuth()
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  const [roleChecking, setRoleChecking] = useState(true)
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [showAdminPassword, setShowAdminPassword] = useState(false)
  const [adminAuthLoading, setAdminAuthLoading] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  const [activeTab, setActiveTab] = useState<
    'overview' | 'products' | 'inventory' | 'pos' | 'ledger' | 'expenses' | 'brands' | 'reels' | 'blocked' | 'orders' | 'returns' | 'coupons' | 'customers' | 'categories' | 'notes' | 'inquiries' | 'reports' | 'cms' | 'security' | 'settings'
  >('overview')

  // Persistent Products state
  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  // Persistent Orders State (Database-backed, zero mock seeding)
  const [ordersList, setOrdersList] = useState<Order[]>([])
  const [orderSearch, setOrderSearch] = useState('')
  const [orderStatusFilter, setOrderStatusFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  // Live Database Datasets (fetched strictly from Supabase / persisted records)
  const [couponsList, setCouponsList] = useState<Coupon[]>([])
  const [customersList, setCustomersList] = useState<CustomerProfile[]>([])
  const [returnsList, setReturnsList] = useState<OrderReturn[]>([])
  const [ledgerList, setLedgerList] = useState<InventoryLedgerEntry[]>([])
  const [dbSyncStatus, setDbSyncStatus] = useState<TableSyncStatus[]>([])
  const [isSyncingDb, setIsSyncingDb] = useState(false)
  const [dbActionMsg, setDbActionMsg] = useState<string | null>(null)
  const [lastSyncTime, setLastSyncTime] = useState<string>('')

  // CMS & Storefront State
  const [heroConfig, setHeroConfig] = useState<HeroBannerConfig>(INITIAL_HERO_CONFIG)
  const [brandsList, setBrandsList] = useState<BrandPartner[]>(INITIAL_BRAND_PARTNERS)
  const [policiesList, setPoliciesList] = useState<PolicyPageConfig[]>(INITIAL_POLICY_PAGES)
  const [articlesList, setArticlesList] = useState<BlogArticle[]>(INITIAL_ARTICLES)
  const [homepageSections, setHomepageSections] = useState<HomepageSectionsConfig>(INITIAL_HOMEPAGE_SECTIONS)
  const [reelsList, setReelsList] = useState<StorefrontReel[]>(INITIAL_REELS)
  const [blockedList, setBlockedList] = useState<BlockedIdentifier[]>([])
  const [expensesList, setExpensesList] = useState<WholesaleExpense[]>([])
  const [sessionDeadlineMs, setSessionDeadlineMs] = useState<number | null>(null)

  // Persistent Inquiries State
  const [inquiriesList, setInquiriesList] = useState<CustomerInquiry[]>([])

  // Persistent Categories State
  const [categoriesList, setCategoriesList] = useState<FragranceCategory[]>(INITIAL_CATEGORIES)
  const [editingCategory, setEditingCategory] = useState<FragranceCategory | null>(null)
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false)
  const [newCat, setNewCat] = useState<Partial<FragranceCategory>>({
    title: '',
    badge: 'Exclusive',
    desc: '',
    notes: ['Oud', 'Amber'],
    bgImage: '/images/middle-east-cat-img.jpg',
    active: true,
  })

  // Persistent Notes State
  const [notesList, setNotesList] = useState<OlfactoryNote[]>(INITIAL_NOTES)
  const [editingNote, setEditingNote] = useState<OlfactoryNote | null>(null)
  const [isAddNoteOpen, setIsAddNoteOpen] = useState(false)
  const [newNote, setNewNote] = useState<Partial<OlfactoryNote>>({
    name: '',
    family: 'Precious Woods',
    vibe: '',
    image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=700&q=85',
    perfumes: 'Nocturno · Laathani',
  })

  // Persistent Store Settings State
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS)
  const [settingsSaved, setSettingsSaved] = useState(false)

  // New Product Form State
  const [newProd, setNewProd] = useState<Partial<Product>>({
    name: '',
    house: '',
    subtitle: 'Extrait de Parfum',
    category: 'middle-eastern',
    season: 'winter',
    price: 4500,
    originalPrice: 5200,
    size: '100ML Extrait',
    notes: ['Cambodian Oud', 'Bourbon Vanilla', 'Saffron'],
    image: '/images/products/nocturno.webp',
    badge: 'Vault Exclusive',
    rating: 5.0,
    reviewsCount: 1,
    inStock: true,
    description: '',
  })

  // Load Live Data from Supabase via storeService
  const reloadAllFromDatabase = async () => {
    setIsSyncingDb(true)
    try {
      const [prods, ords, inqs, cats, nts, sttgs, cpns, custs, rets, ledg, hCfg, brnds, pols, arts, hpSec, rls, blk, exps] = await Promise.all([
        getStoredProducts(),
        getStoredOrders(),
        getStoredInquiries(),
        getStoredCategories(),
        getStoredNotes(),
        getStoredSettings(),
        getStoredCoupons(),
        getStoredCustomers(),
        getStoredReturns(),
        getStoredLedger(),
        getStoredHeroConfig(),
        getStoredBrands(),
        getStoredPolicies(),
        getStoredArticles(),
        getStoredHomepageSections(),
        getStoredReels(),
        getStoredBlockedList(),
        getStoredExpenses(),
      ])
      setProductsList(prods)
      setOrdersList(ords)
      setInquiriesList(inqs)
      setCategoriesList(cats)
      setNotesList(nts)
      setStoreSettings(sttgs)
      setCouponsList(cpns)
      setCustomersList(custs)
      setReturnsList(rets)
      setLedgerList(ledg)
      setHeroConfig(hCfg)
      setBrandsList(brnds)
      setPoliciesList(pols)
      setArticlesList(arts)
      setHomepageSections(hpSec)
      setReelsList(rls)
      setBlockedList(blk)
      setExpensesList(exps)
      setDbSyncStatus(getDatabaseSyncReport())
      setLastSyncTime(
        new Date().toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }) + ' IST'
      )
    } catch (err) {
      console.error('Failed to load store service data:', err)
    } finally {
      setIsSyncingDb(false)
    }
  }

  const handlePushCatalogToDb = async () => {
    setIsSyncingDb(true)
    const res = await syncCatalogAndCmsToSupabase()
    setDbActionMsg(res.message)
    await reloadAllFromDatabase()
    setTimeout(() => setDbActionMsg(null), 5000)
  }

  // Verify Admin Role strictly from authenticated Supabase user metadata or public.profiles table
  useEffect(() => {
    async function verifyAdminStatus() {
      if (!user) {
        setIsAdmin(false)
        setRoleChecking(false)
        return
      }

      setRoleChecking(true)
      try {
        const metaRole = String(
          user.app_metadata?.role || user.user_metadata?.role || ''
        ).toLowerCase()

        if (metaRole === 'admin') {
          setIsAdmin(true)
          return
        }

        const supabase = createClient()
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .maybeSingle()

        const profileRole = String(profile?.role || '').toLowerCase()
        setIsAdmin(profileRole === 'admin')
      } catch {
        setIsAdmin(false)
      } finally {
        setRoleChecking(false)
        setAdminAuthLoading(false)
      }
    }

    if (!authLoading) {
      verifyAdminStatus()
    }
  }, [user, authLoading])

  const hasAccess = Boolean(user && isAdmin === true)

  useEffect(() => {
    if (!hasAccess) return
    reloadAllFromDatabase()
    const handleSync = () => {
      reloadAllFromDatabase()
    }
    window.addEventListener('tsm-orders-updated', handleSync)
    return () => window.removeEventListener('tsm-orders-updated', handleSync)
  }, [hasAccess])

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError(null)
    if (!adminEmail || !adminPassword) {
      setAuthError('Please provide both administrator email and password.')
      return
    }

    try {
      setAdminAuthLoading(true)
      const { error } = await signInWithPassword(adminEmail, adminPassword)
      if (error) {
        if (!isConfigured) {
          setAuthError('Supabase is not configured yet. Please check .env.local')
        } else {
          setAuthError(error.message || 'Invalid administrator email or password.')
        }
        setAdminAuthLoading(false)
      }
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed. Please verify credentials.')
      setAdminAuthLoading(false)
    }
  }

  // Memoized Filtered Products
  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase()
    return productsList.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(q) || p.house.toLowerCase().includes(q)
      const matchesCategory =
        categoryFilter === 'all' ||
        p.category === categoryFilter ||
        (categoryFilter === 'designer' && (p.house === 'Dior' || p.house === 'Creed' || p.category === 'all')) ||
        (categoryFilter === 'beast-mode' && (p.longevity?.includes('Beast') || p.badge?.includes('Bestseller') || p.subtitle?.includes('Elixir')))
      return matchesSearch && matchesCategory
    })
  }, [productsList, searchQuery, categoryFilter])

  // Memoized Filtered Orders (Supports Manual POS, Payment Pending, Prepaid, COD Verified, Returned/Refunded & Fulfillment States)
  const filteredOrders = useMemo(() => {
    const query = orderSearch.toLowerCase().trim()
    return ordersList.filter((order) => {
      const matchesSearch =
        !query ||
        order.id.toLowerCase().includes(query) ||
        order.customerName.toLowerCase().includes(query) ||
        order.email.toLowerCase().includes(query) ||
        order.phone.toLowerCase().includes(query) ||
        order.city.toLowerCase().includes(query) ||
        order.paymentMethod.toLowerCase().includes(query) ||
        order.items.some((it) => it.productName.toLowerCase().includes(query))

      const payStatus = order.payment?.status || 'paid'
      let matchesStatus = true
      if (orderStatusFilter === 'Manual / Offline') {
        matchesStatus =
          order.fulfillment?.courier === 'Manual / Offline' ||
          order.paymentMethod?.toLowerCase().includes('manual / offline') ||
          order.id.startsWith('POS-')
      } else if (orderStatusFilter === 'Payment Pending') {
        matchesStatus = payStatus === 'pending' || payStatus === 'cod_unconfirmed'
      } else if (orderStatusFilter === 'Paid (Prepaid)') {
        matchesStatus = payStatus === 'paid'
      } else if (orderStatusFilter === 'COD Verified') {
        matchesStatus = payStatus === 'cod_confirmed'
      } else if (orderStatusFilter === 'Returned/Refunded') {
        matchesStatus =
          order.status === 'Returned' ||
          order.status === 'RTO' ||
          payStatus === 'refunded' ||
          payStatus === 'partially_refunded'
      } else if (orderStatusFilter !== 'all') {
        matchesStatus = order.status === orderStatusFilter
      }
      return matchesSearch && matchesStatus
    })
  }, [ordersList, orderSearch, orderStatusFilter])

  // Memoized Total Metrics (Strictly Excludes Cancelled, Returned, RTO & Fully Refunded Orders)
  const {
    excludedOrdersCount,
    totalRevenue,
    totalOrders,
    avgOrderValue,
    totalInStock,
    pendingInquiries,
  } = useMemo(() => {
    const activeRevenueOrders = ordersList.filter((o) => !isOrderExcludedFromRevenue(o))
    const rev = activeRevenueOrders.reduce((acc, o) => acc + getOrderNetRealizedRevenue(o), 0)
    const count = activeRevenueOrders.length
    return {
      excludedOrdersCount: ordersList.length - count,
      totalRevenue: rev,
      totalOrders: count,
      avgOrderValue: count > 0 ? Math.round(rev / count) : 0,
      totalInStock: productsList.filter((p) => p.inStock).length,
      pendingInquiries: inquiriesList.filter((i) => i.status === 'New').length,
    }
  }, [ordersList, productsList, inquiriesList])

  // Handlers
  const handleToggleStock = async (id: string) => {
    const updated = await toggleStoredProductStock(id)
    setProductsList(updated)
  }

  const handleDeleteProduct = async (id: string) => {
    if (confirm('Are you sure you want to remove this fragrance from the catalog?')) {
      const updated = await deleteStoredProduct(id)
      setProductsList(updated)
    }
  }

  // Product Save Handler
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault()

    if (editingProduct) {
      if (!editingProduct.name.trim() || !editingProduct.house.trim()) return

      const parsedNotes = Array.isArray(editingProduct.notes)
        ? editingProduct.notes
        : typeof editingProduct.notes === 'string'
          ? (editingProduct.notes as string).split(',').map((s: string) => s.trim()).filter(Boolean)
          : ['Cambodian Oud', 'Amber', 'Saffron']

      const updated: Product = {
        ...editingProduct,
        name: editingProduct.name.trim(),
        house: editingProduct.house.trim(),
        subtitle: editingProduct.subtitle || 'Extrait de Parfum',
        category: editingProduct.category || 'middle-eastern',
        season: editingProduct.season || 'winter',
        price: Number(editingProduct.price) || 0,
        originalPrice: editingProduct.originalPrice ? Number(editingProduct.originalPrice) : undefined,
        size: editingProduct.size || '100ML Extrait',
        notes: parsedNotes.length > 0 ? parsedNotes : ['Cambodian Oud', 'Amber'],
        image: editingProduct.image || '/images/products/nocturno.webp',
        badge: editingProduct.badge || 'Vault Exclusive',
        rating: Number(editingProduct.rating) || 5.0,
        reviewsCount: Number(editingProduct.reviewsCount) || 1,
        inStock: editingProduct.inStock !== false,
        description: editingProduct.description || 'Curated luxury collector edition fragrance bottle.',
      }

      const updatedList = await saveStoredProduct(updated)
      setProductsList(updatedList)
      setEditingProduct(null)
    } else {
      if (!newProd.name?.trim() || !newProd.house?.trim()) return

      const parsedNotes = Array.isArray(newProd.notes)
        ? newProd.notes
        : typeof newProd.notes === 'string'
          ? (newProd.notes as string).split(',').map((s: string) => s.trim()).filter(Boolean)
          : ['Cambodian Oud', 'Amber', 'Saffron']

      const created: Product = {
        id: (newProd.name || 'fragrance').toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now().toString().slice(-4),
        name: newProd.name.trim(),
        house: newProd.house.trim(),
        subtitle: newProd.subtitle || 'Extrait de Parfum',
        category: newProd.category || 'middle-eastern',
        season: newProd.season || 'winter',
        price: Number(newProd.price) || 0,
        originalPrice: newProd.originalPrice ? Number(newProd.originalPrice) : undefined,
        size: newProd.size || '100ML Extrait',
        notes: parsedNotes.length > 0 ? parsedNotes : ['Cambodian Oud', 'Amber'],
        image: newProd.image || '/images/products/nocturno.webp',
        badge: newProd.badge || 'Vault Exclusive',
        rating: 5.0,
        reviewsCount: 1,
        inStock: newProd.inStock !== false,
        description: newProd.description || 'Curated luxury collector edition fragrance bottle.',
      }

      const updatedList = await saveStoredProduct(created)
      setProductsList(updatedList)
      setIsAddModalOpen(false)
      setNewProd({
        name: '',
        house: '',
        subtitle: 'Extrait de Parfum',
        category: 'middle-eastern',
        season: 'winter',
        price: 4500,
        originalPrice: 5200,
        size: '100ML Extrait',
        notes: ['Cambodian Oud', 'Bourbon Vanilla', 'Saffron'],
        image: '/images/products/nocturno.webp',
        badge: 'Vault Exclusive',
        rating: 5.0,
        reviewsCount: 1,
        inStock: true,
        description: '',
      })
    }
  }

  // Category Handlers
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingCategory) {
      if (!editingCategory.title.trim()) return
      const updated: FragranceCategory = {
        ...editingCategory,
        title: editingCategory.title.trim(),
        badge: editingCategory.badge || 'Curated',
        desc: editingCategory.desc || 'Signature perfume collection.',
        notes: Array.isArray(editingCategory.notes)
          ? editingCategory.notes
          : typeof editingCategory.notes === 'string'
            ? (editingCategory.notes as string).split(',').map((s: string) => s.trim())
            : ['Oud', 'Amber'],
        bgImage: editingCategory.bgImage || '/images/middle-east-cat-img.jpg',
        active: editingCategory.active !== false,
      }
      const updatedList = await saveStoredCategory(updated)
      setCategoriesList(updatedList)
      setEditingCategory(null)
    } else {
      if (!newCat.title?.trim()) return
      const created: FragranceCategory = {
        id: (newCat.title || 'category').toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now().toString().slice(-4),
        title: newCat.title.trim(),
        badge: newCat.badge || 'Curated',
        desc: newCat.desc || 'Signature perfume collection.',
        notes: Array.isArray(newCat.notes)
          ? newCat.notes
          : typeof newCat.notes === 'string'
            ? (newCat.notes as string).split(',').map((s: string) => s.trim())
            : ['Oud', 'Amber'],
        bgImage: newCat.bgImage || '/images/middle-east-cat-img.jpg',
        active: newCat.active !== false,
      }
      const updatedList = await saveStoredCategory(created)
      setCategoriesList(updatedList)
      setIsAddCategoryOpen(false)
      setNewCat({
        title: '',
        badge: 'Exclusive',
        desc: '',
        notes: ['Oud', 'Amber'],
        bgImage: '/images/middle-east-cat-img.jpg',
        active: true,
      })
    }
  }

  const handleDeleteCategory = async (id: string) => {
    if (confirm('Are you sure you want to remove this category?')) {
      const updated = await deleteStoredCategory(id)
      setCategoriesList(updated)
    }
  }

  // Note Handlers
  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingNote) {
      if (!editingNote.name.trim()) return
      const updated: OlfactoryNote = {
        ...editingNote,
        name: editingNote.name.trim(),
        family: editingNote.family || 'Precious Woods',
        vibe: editingNote.vibe || 'Regal and intoxicating aroma.',
        image: editingNote.image || 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=700&q=85',
        perfumes: editingNote.perfumes || 'Vault Masterpieces',
      }
      const updatedList = await saveStoredNote(updated)
      setNotesList(updatedList)
      setEditingNote(null)
    } else {
      if (!newNote.name?.trim()) return
      const created: OlfactoryNote = {
        id: (newNote.name || 'note').toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now().toString().slice(-4),
        name: newNote.name.trim(),
        family: newNote.family || 'Precious Woods',
        vibe: newNote.vibe || 'Intensely rich scent profile.',
        image: newNote.image || 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=700&q=85',
        perfumes: newNote.perfumes || 'Vault Masterpieces',
      }
      const updatedList = await saveStoredNote(created)
      setNotesList(updatedList)
      setIsAddNoteOpen(false)
      setNewNote({
        name: '',
        family: 'Precious Woods',
        vibe: '',
        image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=700&q=85',
        perfumes: 'Nocturno · Laathani',
      })
    }
  }

  const handleDeleteNote = async (id: string) => {
    if (confirm('Are you sure you want to remove this olfactory ingredient?')) {
      const updated = await deleteStoredNote(id)
      setNotesList(updated)
    }
  }

  // Order & Inquiry Handlers (auto-restocks cancelled/RTO/returned items & logs ledger)
  const handleUpdateOrderStatus = async (orderId: string, newStatus: Order['status']) => {
    const existing = ordersList.find((o) => o.id === orderId)
    if (!existing) return
    const res = await updateOrderStatusWithStockSync({
      order: existing,
      newStatus,
      actor: user?.email || 'Admin Orders Table',
    })
    setOrdersList(res.orders)
    if (res.restockedUnits > 0) {
      setProductsList(res.products)
      setLedgerList(res.ledger)
    }
    if (selectedOrder && selectedOrder.id === orderId) {
      const updated = res.orders.find((o) => o.id === orderId)
      if (updated) setSelectedOrder(updated)
    }
  }

  const handleUpdateInquiryStatus = async (inqId: string, newStatus: CustomerInquiry['status']) => {
    const updated = await updateStoredInquiryStatus(inqId, newStatus)
    setInquiriesList(updated)
  }

  // Store Settings Save Handler
  const handleSaveStoreSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    const updated = await saveStoredSettings(storeSettings)
    setStoreSettings(updated)
    setSettingsSaved(true)
    setTimeout(() => setSettingsSaved(false), 3000)
  }

  // Idle Session Timeout Tracker (Debounced timer — zero 1-second full-dashboard re-renders)
  useEffect(() => {
    const timeoutMins = storeSettings.adminSessionTimeoutMinutes ?? 30
    if (!hasAccess || timeoutMins <= 0) {
      setSessionDeadlineMs(null)
      return
    }

    const timeoutMs = timeoutMins * 60 * 1000
    let lockTimer: ReturnType<typeof setTimeout> | null = null
    let lastActivityAt = Date.now()

    const scheduleLock = () => {
      if (lockTimer) clearTimeout(lockTimer)
      const deadline = Date.now() + timeoutMs
      setSessionDeadlineMs(deadline)
      lockTimer = setTimeout(() => {
        signOut()
        setAuthError(`Admin session locked automatically after ${timeoutMins} minutes of inactivity.`)
      }, timeoutMs)
    }

    const handleActivity = () => {
      const now = Date.now()
      // Throttle timer resets to at most once every 5s so mousemove never triggers churn
      if (now - lastActivityAt < 5000) return
      lastActivityAt = now
      scheduleLock()
    }

    scheduleLock()
    const events = ['mousemove', 'keydown', 'click', 'scroll']
    events.forEach((ev) => window.addEventListener(ev, handleActivity, { passive: true }))

    return () => {
      if (lockTimer) clearTimeout(lockTimer)
      events.forEach((ev) => window.removeEventListener(ev, handleActivity))
    }
  }, [hasAccess, storeSettings.adminSessionTimeoutMinutes, signOut])

  // 1. Loading Splash
  if (authLoading || (user && roleChecking)) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-sm bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto text-amber-700">
            <ShieldCheck className="w-6 h-6 animate-pulse" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900">
              Verifying Admin Access
            </h2>
            <p className="text-xs text-slate-500">
              Checking administrator privileges...
            </p>
          </div>
        </div>
      </div>
    )
  }

  // 2. Unauthenticated: Clean Supabase ID & Password Admin Login Gate
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between p-4 sm:p-8">
        <header className="max-w-md w-full mx-auto flex items-center justify-between pb-6">
          <Link href="/" className="flex items-center gap-2">
            <img
              src={storeSettings.logoLightUrl || '/images/logo.png'}
              alt="The Scent Maverick"
              className="h-8 w-auto object-contain"
            />
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3.5 py-1.5 rounded-lg shadow-xs transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Storefront</span>
          </Link>
        </header>

        <main className="max-w-md w-full mx-auto my-auto p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-6">
          <div className="space-y-2 text-center">
            <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              Admin Portal Login
            </h1>
            <p className="text-xs text-slate-500 leading-relaxed">
              Sign in with your verified credentials to manage catalog, orders, and store settings.
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div className="space-y-1 text-left">
              <label className="text-xs font-semibold text-slate-700">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@thescentmaverick.com"
                  required
                  className="w-full bg-white border border-slate-300 focus:border-amber-600 focus:ring-1 focus:ring-amber-600 rounded-lg pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1 text-left">
              <label className="text-xs font-semibold text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showAdminPassword ? 'text' : 'password'}
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full bg-white border border-slate-300 focus:border-amber-600 focus:ring-1 focus:ring-amber-600 rounded-lg pl-10 pr-10 py-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowAdminPassword(!showAdminPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={adminAuthLoading}
              className="w-full py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors cursor-pointer shadow-xs disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {adminAuthLoading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <span>Sign In to Admin Portal</span>
              )}
            </button>
          </form>

          <p className="text-[11px] text-center text-slate-400 leading-relaxed pt-1">
            Secured by Supabase Email &amp; Password Authentication. Only administrator accounts with assigned admin privileges can enter.
          </p>
        </main>

        <footer className="text-center text-xs text-slate-400 py-4">
          The Scent Maverick · Executive Backoffice
        </footer>
      </div>
    )
  }

  // 2b. Authenticated User WITHOUT Admin Role: Strict Block
  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl border border-rose-200 shadow-sm text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-lg font-bold text-slate-900">
              Administrator Access Denied
            </h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              Signed in as <strong className="text-slate-900">{user.email}</strong>, which does not have administrator privileges. Sign in with an authorized Supabase admin ID &amp; password.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => signOut()}
              className="flex-1 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs cursor-pointer transition-colors"
            >
              Sign Out &amp; Switch Account
            </button>
            <Link
              href="/"
              className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors"
            >
              Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // 3. Authenticated: Clean Light Dashboard
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">

      {/* Top Admin Header Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 py-3 px-4 sm:px-8 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2">
            <img
              src={storeSettings.logoLightUrl || '/images/logo.png'}
              alt="The Scent Maverick"
              className="h-8 w-auto object-contain"
            />
          </Link>
          <span className="hidden sm:inline-block text-[11px] font-bold uppercase tracking-wider text-[#0E3231] bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
            Luxsiva Scentura Admin
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 rounded-md flex items-center gap-1.5 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
              Live Production DB
            </span>
            {lastSyncTime && (
              <span className="text-[11px] text-slate-500 hidden xl:inline">
                Refreshed: <strong className="text-slate-700">{lastSyncTime}</strong>
              </span>
            )}
          </div>
          {storeSettings.maintenanceMode && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-md flex items-center gap-1">
              <Power className="w-3 h-3" /> Maintenance Active
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>{user?.email || 'Administrator'}</span>
          </div>

          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors"
          >
            <span>Live Store</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={() => signOut()}
            className="flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-800 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Admin Layout */}
      <div className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row gap-6">

        {/* LEFT SIDEBAR NAVIGATION */}
        <aside className="w-full lg:w-64 shrink-0 space-y-1 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs h-fit">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'overview'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Overview & Live Sync</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'products'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <div className="flex items-center gap-2.5">
              <Package className="w-4 h-4" />
              <span>Products & Variants</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${activeTab === 'products' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
              }`}>
              {productsList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('inventory')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'inventory'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <div className="flex items-center gap-2.5">
              <PackageCheck className="w-4 h-4" />
              <span>Inventory / Stock</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${activeTab === 'inventory' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
              }`}>
              {productsList.reduce((acc, p) => acc + Math.max(1, p.variants?.length || 0), 0)}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('pos')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'pos'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <div className="flex items-center gap-2.5">
              <Receipt className="w-4 h-4" />
              <span>Manual Sale / POS</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${activeTab === 'pos' ? 'bg-slate-800 text-slate-200' : 'bg-purple-50 text-purple-700'
              }`}>
              POS
            </span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'orders'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-4 h-4" />
              <span>Orders & Fulfillment</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${activeTab === 'orders' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
              }`}>
              {ordersList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('returns')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'returns'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <div className="flex items-center gap-2.5">
              <RotateCcw className="w-4 h-4" />
              <span>Returns & Claims</span>
            </div>
            {returnsList.length > 0 && (
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 font-bold">
                {returnsList.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('coupons')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'coupons'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <div className="flex items-center gap-2.5">
              <Tag className="w-4 h-4" />
              <span>Coupons & Promos</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${activeTab === 'coupons' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
              }`}>
              {couponsList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('customers')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'customers'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <div className="flex items-center gap-2.5">
              <Users className="w-4 h-4" />
              <span>Customer CRM</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${activeTab === 'customers' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
              }`}>
              {customersList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'reports'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Decision Reports (IST)</span>
          </button>

          <button
            onClick={() => setActiveTab('expenses')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'expenses'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <div className="flex items-center gap-2.5">
              <Calculator className="w-4 h-4" />
              <span>Expenses &amp; P&amp;L</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${activeTab === 'expenses' ? 'bg-slate-800 text-slate-200' : 'bg-emerald-50 text-emerald-700'
              }`}>
              {expensesList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('inquiries')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'inquiries'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <div className="flex items-center gap-2.5">
              <MessageSquare className="w-4 h-4" />
              <span>Inquiries</span>
            </div>
            {pendingInquiries > 0 && (
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-red-500 text-white font-bold">
                {pendingInquiries}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'categories'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <div className="flex items-center gap-2.5">
              <Layers className="w-4 h-4" />
              <span>Categories</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${activeTab === 'categories' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
              }`}>
              {categoriesList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('notes')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'notes'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <div className="flex items-center gap-2.5">
              <Droplets className="w-4 h-4" />
              <span>Olfactory Notes</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${activeTab === 'notes' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
              }`}>
              {notesList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('brands')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'brands'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <div className="flex items-center gap-2.5">
              <Crown className="w-4 h-4" />
              <span>Brands Manager</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${activeTab === 'brands' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
              }`}>
              {brandsList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('ledger')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'ledger'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <div className="flex items-center gap-2.5">
              <Layers className="w-4 h-4" />
              <span>Stock &amp; Ledger</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${activeTab === 'ledger' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
              }`}>
              {ledgerList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('reels')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'reels'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <div className="flex items-center gap-2.5">
              <Video className="w-4 h-4" />
              <span>Reels &amp; Videos</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${activeTab === 'reels' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
              }`}>
              {reelsList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('blocked')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'blocked'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <div className="flex items-center gap-2.5">
              <ShieldBan className="w-4 h-4 text-rose-500" />
              <span>Blocked List</span>
            </div>
            {blockedList.length > 0 && (
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 font-bold">
                {blockedList.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('cms')}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'cms'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <LayoutTemplate className="w-4 h-4" />
            <span>CMS &amp; Storefront</span>
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'security'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>Security &amp; Auth</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${activeTab === 'settings'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
          >
            <Settings className="w-4 h-4" />
            <span>Store & Legal Settings</span>
          </button>
        </aside>

        {/* RIGHT MAIN CONTENT AREA */}
        <main className="flex-1 space-y-6 min-w-0">

          {/* ════════════ 1. OVERVIEW TAB ════════════ */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Dashboard Overview
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Real-time PostgreSQL metrics, orders, and inventory synced in IST ({lastSyncTime || 'Syncing...'}).
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePushCatalogToDb}
                    disabled={isSyncingDb}
                    className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Database className="w-3.5 h-3.5" />
                    <span>Sync Base Catalog to DB</span>
                  </button>
                  <button
                    type="button"
                    onClick={reloadAllFromDatabase}
                    disabled={isSyncingDb}
                    className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncingDb ? 'animate-spin' : ''}`} />
                    <span>Refresh DB</span>
                  </button>
                </div>
              </div>

              {dbActionMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                  {dbActionMsg}
                </div>
              )}

              {dbSyncStatus.some((t) => !t.ok) && (
                <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-300 text-amber-950 text-xs space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-amber-700" />
                    Database Schema Sync Notice
                  </p>
                  <p className="text-amber-900">
                    Run the updated <code className="font-mono font-bold bg-amber-100 px-1.5 py-0.5 rounded">supabase_schema.sql</code> in your Supabase SQL Editor so these tables store &amp; query directly in PostgreSQL:{' '}
                    <strong>{dbSyncStatus.filter((t) => !t.ok).map((t) => t.table).join(', ')}</strong>
                  </p>
                </div>
              )}

              {/* 4 Clean Metric KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1.5">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-medium uppercase tracking-wider">Total Sales</span>
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900">
                    {formatINR(totalRevenue)}
                  </h3>
                  <p className="text-[11px] font-semibold">
                    {dbSyncStatus.find((t) => t.table === 'orders')?.ok ? (
                      <span className="text-emerald-700">● Live Supabase PostgreSQL ({lastSyncTime || 'IST'})</span>
                    ) : (
                      <span className="text-amber-700">● Pending SQL migration / Local store</span>
                    )}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1.5">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-medium uppercase tracking-wider">Active Orders</span>
                    <ShoppingBag className="w-4 h-4 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900">
                    {totalOrders}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Avg Order: {formatINR(avgOrderValue)}
                    {excludedOrdersCount > 0 ? ` · Excl. ${excludedOrdersCount} cancelled/refunded` : ''}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1.5">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-medium uppercase tracking-wider">Inventory In-Stock</span>
                    <Package className="w-4 h-4 text-amber-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900">
                    {totalInStock} / {productsList.length}
                  </h3>
                  <p className="text-[11px] text-emerald-600 font-medium">
                    100% Sealed Original
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1.5">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-medium uppercase tracking-wider">New Inquiries</span>
                    <MessageSquare className="w-4 h-4 text-purple-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900">
                    {pendingInquiries} Pending
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Customer assistance queue
                  </p>
                </div>
              </div>

              {/* Recent Orders Feed */}
              <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Recent Customer Orders
                    </h3>
                    <p className="text-xs text-slate-500">
                      Latest orders received from the storefront.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs text-slate-700 hover:text-slate-900 font-semibold cursor-pointer"
                  >
                    View All Orders →
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-600 uppercase font-semibold text-[10px]">
                        <th className="pb-3">Order ID</th>
                        <th className="pb-3">Customer</th>
                        <th className="pb-3">Fragrances</th>
                        <th className="pb-3">Amount</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {ordersList.slice(0, 5).map((order) => (
                        <tr key={order.id} className="hover:bg-slate-50/80">
                          <td className="py-3.5 font-bold text-slate-900">{order.id}</td>
                          <td className="py-3.5">
                            <span className="font-medium text-slate-900 block">{order.customerName}</span>
                            <span className="text-[11px] text-slate-500">{order.city}</span>
                          </td>
                          <td className="py-3.5 text-slate-600">
                            {order.items.map((it, idx) => (
                              <span key={idx} className="block truncate max-w-[220px]">
                                {it.quantity}x {it.productName}
                              </span>
                            ))}
                          </td>
                          <td className="py-3.5 font-bold text-slate-900">
                            {formatINR(order.totalAmount)}
                          </td>
                          <td className="py-3.5">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${order.status === 'Delivered'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : order.status === 'Dispatched'
                                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                : order.status === 'Cancelled'
                                  ? 'bg-red-50 text-red-700 border border-red-200'
                                  : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="py-3.5 text-right">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="text-xs text-amber-700 hover:text-amber-800 font-semibold cursor-pointer"
                            >
                              View Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ════════════ 2. PRODUCTS TAB (CRUD) ════════════ */}
          {activeTab === 'products' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Product Catalog ({productsList.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Manage prices, stock availability, notes, and details.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setEditingProduct(null)
                    setIsAddModalOpen(true)
                  }}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1.5 text-xs font-semibold cursor-pointer shadow-xs self-start sm:self-auto transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Product</span>
                </button>
              </div>

              {/* Search and Filters */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search fragrance name or house..."
                    className="w-full bg-white border border-slate-300 focus:border-amber-600 focus:ring-1 focus:ring-amber-600 rounded-lg pl-10 pr-8 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-white border border-slate-300 focus:border-amber-600 rounded-lg px-3 py-2 text-xs text-slate-700 outline-none cursor-pointer"
                >
                  <option value="all">All Classifications</option>
                  <option value="middle-eastern">Middle Eastern Oud & Extrait</option>
                  <option value="french-niche">French Niche & Parisian</option>
                  <option value="designer">Designer Haute Parfumerie</option>
                  <option value="beast-mode">Beast-Mode Extraits (30%+)</option>
                </select>
              </div>

              {/* Products Table */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 uppercase font-semibold text-[10px]">
                        <th className="py-3 px-4">Fragrance</th>
                        <th className="py-3 px-4">House & Size</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Price</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/80">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 relative overflow-hidden shrink-0">
                                <Image
                                  src={p.image}
                                  alt={p.name}
                                  fill
                                  className="object-cover"
                                  unoptimized
                                />
                              </div>
                              <div>
                                <span className="font-bold text-slate-900 block">{p.name}</span>
                                <span className="text-[11px] text-slate-500">{p.subtitle}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-semibold text-slate-800 block">{p.house}</span>
                            <span className="text-[11px] text-slate-500">{p.size}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase bg-slate-100 text-slate-700 border border-slate-200">
                              {p.category}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-bold text-slate-900 block">{formatINR(p.price)}</span>
                            {p.originalPrice && (
                              <span className="text-[10px] text-slate-400 line-through">
                                {formatINR(p.originalPrice)}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <button
                              onClick={() => handleToggleStock(p.id)}
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors ${p.inStock
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                : 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                                }`}
                            >
                              {p.inStock ? 'In Stock' : 'Sold Out'}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => {
                                  setEditingProduct(p)
                                  setIsAddModalOpen(true)
                                }}
                                className="p-1.5 rounded-md hover:bg-slate-100 text-slate-600 hover:text-slate-900 cursor-pointer"
                                title="Edit Product"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(p.id)}
                                className="p-1.5 rounded-md hover:bg-red-50 text-red-500 hover:text-red-700 cursor-pointer"
                                title="Delete Product"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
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
          )}

          {/* ════════════ 3. ORDERS TAB ════════════ */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Customer Orders ({ordersList.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Track shipments, payment status, and dispatch schedules.
                  </p>
                </div>
              </div>

              {/* Status Filters & Search */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  {[
                    'all',
                    'Manual / Offline',
                    'Payment Pending',
                    'Paid (Prepaid)',
                    'COD Verified',
                    'Returned/Refunded',
                    'Processing',
                    'Dispatched',
                    'Delivered',
                    'RTO',
                    'Cancelled',
                  ].map((st) => (
                    <button
                      key={st}
                      onClick={() => setOrderStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors shrink-0 ${orderStatusFilter === st
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                        }`}
                    >
                      {st === 'all' ? 'All Orders' : st}
                    </button>
                  ))}
                </div>

                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search order ID, customer name, phone, city..."
                    className="w-full bg-white border border-slate-300 focus:border-amber-600 focus:ring-1 focus:ring-amber-600 rounded-lg pl-10 pr-8 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none"
                  />
                  {orderSearch && (
                    <button
                      onClick={() => setOrderSearch('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Orders Table */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 uppercase font-semibold text-[10px]">
                        <th className="py-3 px-4">Order ID & Date</th>
                        <th className="py-3 px-4">Customer Contact</th>
                        <th className="py-3 px-4">Items</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-slate-50/80">
                          <td className="py-3.5 px-4">
                            <span className="font-bold text-slate-900 block">{order.id}</span>
                            <span className="text-[11px] text-slate-500">{order.date}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-semibold text-slate-900 block">{order.customerName}</span>
                            <span className="text-[11px] text-slate-500 block">{order.phone}</span>
                            <span className="text-[10px] text-slate-600 font-medium block truncate max-w-[200px]" title={order.shippingAddress?.street || order.city}>
                              {order.shippingAddress?.street ? `${order.shippingAddress.street}, ${order.shippingAddress.postcode}` : order.city}
                            </span>
                            {order.fulfillment?.courier && (
                              <span className={`inline-block text-[9px] font-black uppercase px-1.5 py-0.5 rounded mt-1 mr-1 ${order.fulfillment.courier === 'Porter Local'
                                ? 'bg-emerald-100 text-emerald-800'
                                : order.fulfillment.courier === 'Manual / Offline'
                                  ? 'bg-purple-100 text-purple-800'
                                  : 'bg-blue-100 text-blue-800'
                                }`}>
                                {order.fulfillment.courier}
                              </span>
                            )}
                            {order.customerNote && (
                              <span
                                title={order.customerNote}
                                className="inline-block text-[9px] font-bold text-amber-900 bg-amber-100/90 border border-amber-300 px-1.5 py-0.5 rounded mt-1 truncate max-w-[220px]"
                              >
                                Note: {order.customerNote}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600">
                            {order.items.map((it, idx) => (
                              <span key={idx} className="block truncate max-w-[200px]">
                                {it.quantity}x {it.productName}
                              </span>
                            ))}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-bold text-slate-900 block">{formatINR(order.totalAmount)}</span>
                            <span className="text-[10px] text-slate-500 block">{order.paymentMethod}</span>
                            <span
                              className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${order.payment?.status === 'cod_confirmed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : order.payment?.status === 'pending' || order.payment?.status === 'cod_unconfirmed'
                                  ? 'bg-amber-100 text-amber-900'
                                  : order.payment?.status === 'refunded' || order.payment?.status === 'partially_refunded'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-blue-50 text-blue-800'
                                }`}
                            >
                              {order.payment?.status === 'cod_confirmed'
                                ? 'COD Verified'
                                : order.payment?.status === 'pending'
                                  ? 'Payment Pending'
                                  : order.payment?.status === 'cod_unconfirmed'
                                    ? 'COD Unverified'
                                    : order.payment?.status === 'refunded' || order.payment?.status === 'partially_refunded'
                                      ? 'Returned / Refunded'
                                      : 'Paid (Prepaid)'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={order.status}
                              onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as Order['status'])}
                              className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border cursor-pointer ${order.status === 'Delivered'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : order.status === 'Dispatched'
                                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                                  : order.status === 'Cancelled' || order.status === 'RTO' || order.status === 'Returned'
                                    ? 'bg-red-50 text-red-700 border-red-200'
                                    : 'bg-amber-50 text-amber-700 border-amber-200'
                                }`}
                            >
                              <option value="Processing">Processing</option>
                              <option value="Dispatched">Dispatched</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Returned">Returned</option>
                              <option value="RTO">RTO</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="px-3 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer transition-colors"
                            >
                              Inspect
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ════════════ 4. INQUIRIES TAB ════════════ */}
          {activeTab === 'inquiries' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Customer Concierge Inquiries ({inquiriesList.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Messages submitted through the contact page & fragrance finder.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {inquiriesList.map((inq) => (
                  <div
                    key={inq.id}
                    className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">{inq.name}</h4>
                        <span className="text-[11px] text-slate-500">{inq.date} · Topic: {inq.topic}</span>
                      </div>
                      <select
                        value={inq.status}
                        onChange={(e) => handleUpdateInquiryStatus(inq.id, e.target.value as CustomerInquiry['status'])}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border cursor-pointer ${inq.status === 'Resolved'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : inq.status === 'In Progress'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                      >
                        <option value="New">New</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-xs text-slate-700">
                      <p className="italic leading-relaxed">"{inq.message}"</p>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <div className="space-y-0.5">
                        <p className="text-slate-600 font-medium">{inq.email}</p>
                        <p className="text-slate-500">{inq.phone}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {inq.phone && (
                          <a
                            href={`https://wa.me/${formatWhatsAppNumber(inq.phone)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100"
                          >
                            WhatsApp
                          </a>
                        )}
                        <a
                          href={`mailto:${inq.email}`}
                          className="px-3 py-1 rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-semibold"
                        >
                          Email
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ════════════ 5. CATEGORIES TAB ════════════ */}
          {activeTab === 'categories' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Fragrance Categories ({categoriesList.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Collection categories shown on the storefront bento showcase.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setEditingCategory(null)
                    setIsAddCategoryOpen(true)
                  }}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1.5 text-xs font-semibold cursor-pointer shadow-xs self-start sm:self-auto transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Category</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {categoriesList.map((cat) => (
                  <div
                    key={cat.id}
                    className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                          {cat.badge}
                        </span>
                        <h4 className="text-base font-bold text-slate-900 mt-1.5">{cat.title}</h4>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingCategory(cat)
                            setIsAddCategoryOpen(true)
                          }}
                          className="p-1.5 rounded-md hover:bg-slate-100 text-slate-600 hover:text-slate-900"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="p-1.5 rounded-md hover:bg-red-50 text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{cat.desc}</p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {cat.notes.map((n, i) => (
                        <span
                          key={i}
                          className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium"
                        >
                          {n}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ════════════ 6. NOTES TAB ════════════ */}
          {activeTab === 'notes' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Olfactory Ingredients ({notesList.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Raw note showcase displayed on the "Shop by Notes" section.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setEditingNote(null)
                    setIsAddNoteOpen(true)
                  }}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1.5 text-xs font-semibold cursor-pointer shadow-xs self-start sm:self-auto transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Note</span>
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 uppercase font-semibold text-[10px]">
                        <th className="py-3 px-4">Ingredient Name</th>
                        <th className="py-3 px-4">Olfactory Family</th>
                        <th className="py-3 px-4">Vibe / Profile</th>
                        <th className="py-3 px-4">Featured Perfumes</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {notesList.map((n) => (
                        <tr key={n.id} className="hover:bg-slate-50/80">
                          <td className="py-3 px-4 font-bold text-slate-900">{n.name}</td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                              {n.family}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-600">{n.vibe}</td>
                          <td className="py-3 px-4 font-medium text-slate-700">{n.perfumes}</td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => {
                                  setEditingNote(n)
                                  setIsAddNoteOpen(true)
                                }}
                                className="p-1.5 rounded-md hover:bg-slate-100 text-slate-600 hover:text-slate-900"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteNote(n.id)}
                                className="p-1.5 rounded-md hover:bg-red-50 text-red-500 hover:text-red-700"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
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
          )}

          {/* ════════════ 7. SETTINGS TAB ════════════ */}
          {activeTab === 'settings' && (
            <div className="space-y-4 max-w-3xl">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Store Settings
                </h2>
                <p className="text-xs text-slate-500">
                  Configure store identity, support contact details, and banner announcements.
                </p>
              </div>

              {settingsSaved && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Store settings updated and synchronized successfully!</span>
                </div>
              )}

              <form onSubmit={handleSaveStoreSettings} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5 text-xs">
                {/* Site Logo & Brand Identity */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">Site Logo &amp; Brand Identity</h3>
                      <p className="text-[11px] text-slate-500">Updates Navbar, Footer, Auth Modal, Login/Signup &amp; Admin Portal logos live.</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="h-20 rounded-xl bg-[#FAF8F5] border border-[#E5DFD3] flex items-center justify-center p-3">
                        <img
                          src={storeSettings.logoLightUrl || '/images/logo.png'}
                          alt="Light Logo Preview"
                          className="max-h-14 w-auto object-contain"
                        />
                      </div>
                      <ImageDropzoneField
                        label="Light Mode Site Logo"
                        value={storeSettings.logoLightUrl || '/images/logo.png'}
                        onChange={(url) => setStoreSettings({ ...storeSettings, logoLightUrl: url })}
                        folder="cms"
                        placeholder="/images/logo.png"
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="h-20 rounded-xl bg-[#103D3C] border border-[#38605A] flex items-center justify-center p-3">
                        <img
                          src={storeSettings.logoDarkUrl || '/images/logo-dark.png'}
                          alt="Dark Footer Logo Preview"
                          className="max-h-14 w-auto object-contain"
                        />
                      </div>
                      <ImageDropzoneField
                        label="Dark Mode & Footer Logo"
                        value={storeSettings.logoDarkUrl || '/images/logo-dark.png'}
                        onChange={(url) => setStoreSettings({ ...storeSettings, logoDarkUrl: url })}
                        folder="cms"
                        placeholder="/images/logo-dark.png"
                      />
                    </div>
                  </div>
                </div>

                {/* Social Media Handles */}
                <div className="space-y-3 pt-2">
                  <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
                    Social Media Handles (Displayed in Storefront Footer &amp; Contact Page)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Instagram Handle or URL</label>
                      <input
                        type="text"
                        value={storeSettings.socialInstagram || ''}
                        onChange={(e) => setStoreSettings({ ...storeSettings, socialInstagram: e.target.value })}
                        placeholder="@thescentmaverick or https://instagram.com/..."
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:border-amber-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">WhatsApp Number / Channel URL</label>
                      <input
                        type="text"
                        value={storeSettings.socialWhatsapp || ''}
                        onChange={(e) => setStoreSettings({ ...storeSettings, socialWhatsapp: e.target.value })}
                        placeholder="+91 8858984994 or https://wa.me/..."
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:border-amber-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">YouTube Handle or URL</label>
                      <input
                        type="text"
                        value={storeSettings.socialYouTube || ''}
                        onChange={(e) => setStoreSettings({ ...storeSettings, socialYouTube: e.target.value })}
                        placeholder="@thescentmaverick or https://youtube.com/..."
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:border-amber-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Facebook Page Handle or URL</label>
                      <input
                        type="text"
                        value={storeSettings.socialFacebook || ''}
                        onChange={(e) => setStoreSettings({ ...storeSettings, socialFacebook: e.target.value })}
                        placeholder="thescentmaverick or https://facebook.com/..."
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:border-amber-600"
                      />
                    </div>
                    <div className="space-y-1 sm:col-span-2">
                      <label className="font-semibold text-slate-700">X / Twitter Handle or URL</label>
                      <input
                        type="text"
                        value={storeSettings.socialTwitter || ''}
                        onChange={(e) => setStoreSettings({ ...storeSettings, socialTwitter: e.target.value })}
                        placeholder="@thescentmaverick or https://x.com/..."
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:border-amber-600"
                      />
                    </div>
                  </div>
                </div>

                {/* Legal Entity & GST Configuration */}
                <div className="space-y-3 pt-2">
                  <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2 flex items-center justify-between">
                    <span>Tax Invoicing & Legal Entity</span>
                    <span className="text-[10px] font-black uppercase text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                      GST Rule 46 Compliant
                    </span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Legal Entity Name</label>
                      <input
                        type="text"
                        value={storeSettings.legalEntityName || 'Luxsiva Scentura LLP'}
                        onChange={(e) => setStoreSettings({ ...storeSettings, legalEntityName: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-bold outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">GSTIN (State: Maharashtra - 27)</label>
                      <input
                        type="text"
                        value={storeSettings.gstin || '27AAHCL8829M1Z8'}
                        onChange={(e) => setStoreSettings({ ...storeSettings, gstin: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono font-bold outline-none uppercase"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">HSN Code (Perfumes & Toiletries)</label>
                      <input
                        type="text"
                        value={storeSettings.hsnCode || '330300'}
                        onChange={(e) => setStoreSettings({ ...storeSettings, hsnCode: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Porter Local Dispatch Status</label>
                      <div className="flex items-center gap-2 pt-2">
                        <input
                          type="checkbox"
                          id="porterAuto"
                          checked={storeSettings.porterAutoDispatch !== false}
                          onChange={(e) => setStoreSettings({ ...storeSettings, porterAutoDispatch: e.target.checked })}
                          className="w-4 h-4 rounded text-emerald-600 cursor-pointer"
                        />
                        <label htmlFor="porterAuto" className="font-semibold text-slate-800 cursor-pointer text-xs">
                          Enable Local Porter Auto-Routing for Mumbai / Thane (400xxx)
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Principal Registered Address</label>
                    <input
                      type="text"
                      value={storeSettings.registeredAddress || 'Unit 402, Trade Square, Senapati Bapat Marg, Lower Parel, Mumbai, Maharashtra 400013'}
                      onChange={(e) => setStoreSettings({ ...storeSettings, registeredAddress: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
                    Store Shipping & Delivery
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Dispatch SLA</label>
                      <input
                        type="text"
                        value={storeSettings.dispatchSLA}
                        onChange={(e) => setStoreSettings({ ...storeSettings, dispatchSLA: e.target.value })}
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:border-amber-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Free Shipping Threshold (₹)</label>
                      <input
                        type="number"
                        value={storeSettings.freeShippingThreshold}
                        onChange={(e) => setStoreSettings({ ...storeSettings, freeShippingThreshold: Number(e.target.value) })}
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:border-amber-600"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
                    Customer Support Channels
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Concierge Hotline Number</label>
                      <input
                        type="text"
                        value={storeSettings.conciergeHotline}
                        onChange={(e) => setStoreSettings({ ...storeSettings, conciergeHotline: e.target.value })}
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:border-amber-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Concierge Email Address</label>
                      <input
                        type="email"
                        value={storeSettings.conciergeEmail}
                        onChange={(e) => setStoreSettings({ ...storeSettings, conciergeEmail: e.target.value })}
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:border-amber-600"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
                    Storefront Top Announcement
                  </h3>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Banner Announcement Text</label>
                    <input
                      type="text"
                      value={storeSettings.announcementBarText}
                      onChange={(e) => setStoreSettings({ ...storeSettings, announcementBarText: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:border-amber-600"
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
                    Store Status & Maintenance
                  </h3>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="maintenanceToggle"
                      checked={storeSettings.maintenanceMode}
                      onChange={(e) => setStoreSettings({ ...storeSettings, maintenanceMode: e.target.checked })}
                      className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
                    />
                    <label htmlFor="maintenanceToggle" className="text-xs font-semibold text-slate-800 cursor-pointer">
                      Enable Maintenance Mode (Display maintenance banner to visitors)
                    </label>
                  </div>
                  {storeSettings.maintenanceMode && (
                    <div className="space-y-1 pt-2">
                      <label className="font-semibold text-slate-700">Maintenance Message</label>
                      <input
                        type="text"
                        value={storeSettings.maintenanceMessage}
                        onChange={(e) => setStoreSettings({ ...storeSettings, maintenanceMessage: e.target.value })}
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:border-amber-600"
                      />
                    </div>
                  )}
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors cursor-pointer shadow-xs"
                  >
                    Save Store Settings
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ════════════ 8. RETURNS TAB ════════════ */}
          {activeTab === 'returns' && (
            <ReturnsTab
              returns={returnsList}
              orders={ordersList}
              onReturnsUpdated={setReturnsList}
              onOpenOrder={(ord) => setSelectedOrder(ord)}
              onOrderUpdated={(updatedOrder) => {
                setOrdersList((prev) =>
                  prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))
                )
              }}
            />
          )}

          {/* ════════════ 9. COUPONS TAB ════════════ */}
          {activeTab === 'coupons' && (
            <CouponsTab coupons={couponsList} products={productsList} onCouponsUpdated={setCouponsList} />
          )}

          {/* ════════════ 10. CUSTOMERS TAB ════════════ */}
          {activeTab === 'customers' && (
            <CustomersTab
              customers={customersList}
              orders={ordersList}
              products={productsList}
              blockedList={blockedList}
              onCustomersUpdated={setCustomersList}
              onBlockedUpdated={setBlockedList}
            />
          )}

          {/* ════════════ 11. REPORTS TAB ════════════ */}
          {activeTab === 'reports' && (
            <ReportsTab
              orders={ordersList}
              products={productsList}
              expenses={expensesList}
              dbStatus={dbSyncStatus}
              onRefreshData={reloadAllFromDatabase}
              isRefreshing={isSyncingDb}
            />
          )}

          {/* ════════════ WHOLESALE EXPENSES & P&L TAB ════════════ */}
          {activeTab === 'expenses' && (
            <ExpensesProfitTab
              orders={ordersList}
              products={productsList}
              expenses={expensesList}
              onExpensesUpdated={setExpensesList}
              onOpenReports={() => setActiveTab('reports')}
            />
          )}

          {/* ════════════ DEDICATED BRANDS MANAGER TAB ════════════ */}
          {activeTab === 'brands' && (
            <BrandsTab brands={brandsList} onBrandsUpdated={setBrandsList} />
          )}

          {/* ════════════ QUICK STOCK MANAGER (INVENTORY / STOCK) ════════════ */}
          {activeTab === 'inventory' && (
            <QuickStockTab
              products={productsList}
              onStockAdjusted={(updatedProds, updatedLedger) => {
                setProductsList(updatedProds)
                setLedgerList(updatedLedger)
              }}
              onOpenLedger={() => setActiveTab('ledger')}
            />
          )}

          {/* ════════════ MANUAL SALES / OFFLINE POS ENTRY ════════════ */}
          {activeTab === 'pos' && (
            <ManualSaleTab
              products={productsList}
              orders={ordersList}
              onSaleCompleted={({ orders: nextOrders, products: nextProds, ledger: nextLedger }) => {
                setOrdersList(nextOrders)
                setProductsList(nextProds)
                setLedgerList(nextLedger)
              }}
              onOpenOrders={() => {
                setOrderStatusFilter('Manual / Offline')
                setActiveTab('orders')
              }}
              onOpenReports={() => setActiveTab('reports')}
            />
          )}

          {/* ════════════ STOCK RESERVATION & LEDGER TAB ════════════ */}
          {activeTab === 'ledger' && (
            <StockLedgerTab
              ledger={ledgerList}
              products={productsList}
              onStockAdjusted={(updatedProds, updatedLedger) => {
                setProductsList(updatedProds)
                setLedgerList(updatedLedger)
              }}
            />
          )}

          {/* ════════════ DEDICATED REELS & VIDEO MANAGER TAB ════════════ */}
          {activeTab === 'reels' && (
            <ReelsManagerTab
              reels={reelsList}
              products={productsList}
              onReelsUpdated={setReelsList}
            />
          )}

          {/* ════════════ DEDICATED BLOCKED IDENTIFIERS TAB ════════════ */}
          {activeTab === 'blocked' && (
            <BlockedListTab
              blockedList={blockedList}
              onBlockedUpdated={setBlockedList}
            />
          )}

          {/* ════════════ 12. CMS & STOREFRONT TAB ════════════ */}
          {activeTab === 'cms' && (
            <CmsStorefrontTab
              heroConfig={heroConfig}
              onHeroUpdated={setHeroConfig}
              brands={brandsList}
              onBrandsUpdated={setBrandsList}
              policies={policiesList}
              onPoliciesUpdated={setPoliciesList}
              articles={articlesList}
              onArticlesUpdated={setArticlesList}
              storeSettings={storeSettings}
              onSettingsUpdated={setStoreSettings}
              products={productsList}
              homepageSections={homepageSections}
              onHomepageSectionsUpdated={setHomepageSections}
            />
          )}

          {/* ════════════ 13. SECURITY & AUTH TAB ════════════ */}
          {activeTab === 'security' && (
            <SecurityAuthTab
              storeSettings={storeSettings}
              onSettingsUpdated={setStoreSettings}
              sessionDeadlineMs={sessionDeadlineMs}
              onForceLockSession={() => signOut()}
            />
          )}

        </main>
      </div>

      {/* ════════════ ADD / EDIT PRODUCT MODAL (MULTI-VARIANT) ════════════ */}
      {(isAddModalOpen || editingProduct) && (
        <ProductVariantModal
          product={editingProduct}
          onClose={() => {
            setIsAddModalOpen(false)
            setEditingProduct(null)
          }}
          onSaved={(updated) => setProductsList(updated)}
          onLedgerUpdated={(ledg) => setLedgerList(ledg)}
        />
      )}


      {/* ════════════ ORDER WORKSPACE MODAL (FULFILLMENT, PORTER/SHIPROCKET & TAX INVOICE) ════════════ */}
      {selectedOrder && (
        <OrderWorkspaceModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onOrderUpdated={(updated) => {
            setOrdersList((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
            setSelectedOrder(updated)
          }}
          onInventoryUpdated={(nextProds, nextLedger) => {
            setProductsList(nextProds)
            setLedgerList(nextLedger)
          }}
        />
      )}

      {/* ════════════ ADD / EDIT CATEGORY MODAL ════════════ */}
      {(isAddCategoryOpen || editingCategory) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 animate-in fade-in duration-200"
          onClick={() => {
            setIsAddCategoryOpen(false)
            setEditingCategory(null)
          }}
        >
          <div
            className="bg-white rounded-2xl p-6 sm:p-8 max-w-md w-full border border-slate-200 relative shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => {
                setIsAddCategoryOpen(false)
                setEditingCategory(null)
              }}
              className="absolute top-5 right-5 p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900">
                {editingCategory ? `Edit ${editingCategory.title}` : 'Add Category'}
              </h3>
              <p className="text-xs text-slate-500">Configure category bento card on the homepage.</p>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Category Title *</label>
                <input
                  type="text"
                  required
                  value={editingCategory ? editingCategory.title : newCat.title}
                  onChange={(e) => {
                    if (editingCategory) setEditingCategory({ ...editingCategory, title: e.target.value })
                    else setNewCat({ ...newCat, title: e.target.value })
                  }}
                  placeholder="e.g. Royal Oud Extrait"
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Badge Label</label>
                <input
                  type="text"
                  value={editingCategory ? editingCategory.badge : newCat.badge}
                  onChange={(e) => {
                    if (editingCategory) setEditingCategory({ ...editingCategory, badge: e.target.value })
                    else setNewCat({ ...newCat, badge: e.target.value })
                  }}
                  placeholder="Arabian Beast"
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                />
              </div>

              <ImageDropzoneField
                label="Category Artwork Image *"
                folder="categories"
                value={(editingCategory ? editingCategory.bgImage : newCat.bgImage) || ''}
                onChange={(url) => {
                  if (editingCategory) setEditingCategory({ ...editingCategory, bgImage: url })
                  else setNewCat({ ...newCat, bgImage: url })
                }}
              />

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Notes (Comma Separated)</label>
                <input
                  type="text"
                  value={
                    editingCategory
                      ? Array.isArray(editingCategory.notes)
                        ? editingCategory.notes.join(', ')
                        : editingCategory.notes
                      : Array.isArray(newCat.notes)
                        ? newCat.notes.join(', ')
                        : ''
                  }
                  onChange={(e) => {
                    const str = e.target.value
                    if (editingCategory) setEditingCategory({ ...editingCategory, notes: str.split(',').map(s => s.trim()) })
                    else setNewCat({ ...newCat, notes: str.split(',').map(s => s.trim()) })
                  }}
                  placeholder="Oud, Amber, Saffron"
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Description</label>
                <textarea
                  rows={2}
                  value={editingCategory ? editingCategory.desc : newCat.desc}
                  onChange={(e) => {
                    if (editingCategory) setEditingCategory({ ...editingCategory, desc: e.target.value })
                    else setNewCat({ ...newCat, desc: e.target.value })
                  }}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddCategoryOpen(false)
                    setEditingCategory(null)
                  }}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold shadow-xs"
                >
                  {editingCategory ? 'Save Updates' : 'Add Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════ ADD / EDIT NOTE MODAL ════════════ */}
      {(isAddNoteOpen || editingNote) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 animate-in fade-in duration-200"
          onClick={() => {
            setIsAddNoteOpen(false)
            setEditingNote(null)
          }}
        >
          <div
            className="bg-white rounded-2xl p-6 sm:p-8 max-w-md w-full border border-slate-200 relative shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => {
                setIsAddNoteOpen(false)
                setEditingNote(null)
              }}
              className="absolute top-5 right-5 p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900">
                {editingNote ? `Edit ${editingNote.name}` : 'Add Olfactory Note'}
              </h3>
              <p className="text-xs text-slate-500">Configure ingredient details for note finder.</p>
            </div>

            <form onSubmit={handleSaveNote} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Ingredient Name *</label>
                  <input
                    type="text"
                    required
                    value={editingNote ? editingNote.name : newNote.name}
                    onChange={(e) => {
                      if (editingNote) setEditingNote({ ...editingNote, name: e.target.value })
                      else setNewNote({ ...newNote, name: e.target.value })
                    }}
                    placeholder="e.g. Cambodian Oud"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Olfactory Family</label>
                  <select
                    value={editingNote ? editingNote.family : newNote.family}
                    onChange={(e) => {
                      if (editingNote) setEditingNote({ ...editingNote, family: e.target.value })
                      else setNewNote({ ...newNote, family: e.target.value })
                    }}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  >
                    <option value="Precious Woods">Precious Woods</option>
                    <option value="Gourmand">Gourmand / Sweet</option>
                    <option value="Royal Spice">Royal Spice / Oriental</option>
                    <option value="Velvet Floral">Velvet Floral</option>
                    <option value="Citrus">Citrus / Zesty</option>
                    <option value="Warm Amber">Warm Amber & Resins</option>
                  </select>
                </div>
              </div>

              <ImageDropzoneField
                label="Ingredient Visual Photo *"
                folder="notes"
                value={(editingNote ? editingNote.image : newNote.image) || ''}
                onChange={(url) => {
                  if (editingNote) setEditingNote({ ...editingNote, image: url })
                  else setNewNote({ ...newNote, image: url })
                }}
              />

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Scent Vibe</label>
                <input
                  type="text"
                  value={editingNote ? editingNote.vibe : newNote.vibe}
                  onChange={(e) => {
                    if (editingNote) setEditingNote({ ...editingNote, vibe: e.target.value })
                    else setNewNote({ ...newNote, vibe: e.target.value })
                  }}
                  placeholder="Regal, intoxicating and woody"
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Featured In Perfumes</label>
                <input
                  type="text"
                  value={editingNote ? editingNote.perfumes : newNote.perfumes}
                  onChange={(e) => {
                    if (editingNote) setEditingNote({ ...editingNote, perfumes: e.target.value })
                    else setNewNote({ ...newNote, perfumes: e.target.value })
                  }}
                  placeholder="Nocturno · Laathani"
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddNoteOpen(false)
                    setEditingNote(null)
                  }}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold shadow-xs"
                >
                  {editingNote ? 'Save Updates' : 'Add Note'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
