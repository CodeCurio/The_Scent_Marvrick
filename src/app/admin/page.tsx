'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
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
} from 'lucide-react'
import { PRODUCTS, Product, formatINR } from '@/data/fragrances'
import { useAuth } from '@/context/AuthContext'
import {
  Order,
  CustomerInquiry,
  FragranceCategory,
  OlfactoryNote,
  StoreSettings,
  DEFAULT_STORE_SETTINGS,
  INITIAL_ORDERS,
  INITIAL_INQUIRIES,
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
} from '@/lib/services/storeService'

export default function AdminDashboard() {
  const { user, loading: authLoading, signInWithPassword, signInWithGoogle, signOut, isConfigured } = useAuth()
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  const [isDemoAdmin, setIsDemoAdmin] = useState(false)
  const [roleChecking, setRoleChecking] = useState(true)
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [showAdminPassword, setShowAdminPassword] = useState(false)
  const [adminAuthLoading, setAdminAuthLoading] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'categories' | 'notes' | 'orders' | 'inquiries' | 'settings'>('overview')
  
  // Persistent Products state
  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  // Persistent Orders State
  const [ordersList, setOrdersList] = useState<Order[]>(INITIAL_ORDERS)
  const [orderSearch, setOrderSearch] = useState('')
  const [orderStatusFilter, setOrderStatusFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  // Persistent Inquiries State
  const [inquiriesList, setInquiriesList] = useState<CustomerInquiry[]>(INITIAL_INQUIRIES)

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

  // Load Initial Data from storeService
  useEffect(() => {
    async function loadData() {
      try {
        const [prods, ords, inqs, cats, nts, sttgs] = await Promise.all([
          getStoredProducts(),
          getStoredOrders(),
          getStoredInquiries(),
          getStoredCategories(),
          getStoredNotes(),
          getStoredSettings(),
        ])
        setProductsList(prods)
        setOrdersList(ords)
        setInquiriesList(inqs)
        setCategoriesList(cats)
        setNotesList(nts)
        setStoreSettings(sttgs)
      } catch (err) {
        console.error('Failed to load store service data:', err)
      }
    }
    loadData()
  }, [])

  // Verify Admin Role
  useEffect(() => {
    async function verifyAdminStatus() {
      if (!user) {
        setIsAdmin(false)
        setRoleChecking(false)
        return
      }

      setRoleChecking(true)
      try {
        if (
          user.user_metadata?.role === 'admin' ||
          user.app_metadata?.role === 'admin'
        ) {
          setIsAdmin(true)
        } else {
          setIsAdmin(false)
        }
      } finally {
        setRoleChecking(false)
        setAdminAuthLoading(false)
      }
    }

    if (!authLoading) {
      verifyAdminStatus()
    }
  }, [user, authLoading])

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

  const handleGoogleAdminLogin = async () => {
    try {
      setAdminAuthLoading(true)
      setAuthError(null)
      const origin = typeof window !== 'undefined' ? window.location.origin : ''
      const { error } = await signInWithGoogle(`${origin}/auth/callback?next=/admin`)
      if (error) {
        setAuthError(error.message || 'Google authentication failed.')
        setAdminAuthLoading(false)
      }
    } catch (err: any) {
      setAuthError(err.message || 'Google authentication failed.')
      setAdminAuthLoading(false)
    }
  }

  // Filtered Products
  const filteredProducts = productsList.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.house.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  // Filtered Orders
  const filteredOrders = ordersList.filter((order) => {
    const query = orderSearch.toLowerCase().trim()
    const matchesSearch =
      !query ||
      order.id.toLowerCase().includes(query) ||
      order.customerName.toLowerCase().includes(query) ||
      order.email.toLowerCase().includes(query) ||
      order.phone.toLowerCase().includes(query) ||
      order.city.toLowerCase().includes(query) ||
      order.paymentMethod.toLowerCase().includes(query) ||
      order.items.some((it) => it.productName.toLowerCase().includes(query))
    const matchesStatus = orderStatusFilter === 'all' || order.status === orderStatusFilter
    return matchesSearch && matchesStatus
  })

  // Total Metrics
  const totalRevenue = ordersList.reduce((acc, o) => acc + o.totalAmount, 0)
  const totalOrders = ordersList.length
  const totalInStock = productsList.filter(p => p.inStock).length
  const pendingInquiries = inquiriesList.filter(i => i.status === 'New').length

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

  // Order & Inquiry Handlers
  const handleUpdateOrderStatus = async (orderId: string, newStatus: Order['status']) => {
    const updated = await updateStoredOrderStatus(orderId, newStatus)
    setOrdersList(updated)
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : null)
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

  const hasAccess = isDemoAdmin || (user && isAdmin === true)

  // 1. Loading Splash
  if (!isDemoAdmin && (authLoading || (user && roleChecking))) {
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

  // 2. Unauthenticated: Clean Admin Login Gate
  if (!hasAccess && !user) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between p-4 sm:p-8">
        <header className="max-w-md w-full mx-auto flex items-center justify-between pb-6">
          <Link href="/" className="flex items-center gap-2">
            <img
              src="/images/logo.png"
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

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-2 text-slate-400 text-[11px] font-medium">Or</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleGoogleAdminLogin}
              disabled={adminAuthLoading}
              className="w-full py-2.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Instant Demo Access Button */}
            <button
              type="button"
              onClick={() => setIsDemoAdmin(true)}
              className="w-full py-2.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <KeyRound className="w-4 h-4 text-amber-700" />
              <span>Launch Demo / Evaluation Admin</span>
            </button>
          </div>
        </main>

        <footer className="text-center text-xs text-slate-400 py-4">
          The Scent Maverick · Executive Backoffice
        </footer>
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
              src="/images/logo.png"
              alt="The Scent Maverick"
              className="h-8 w-auto object-contain"
            />
          </Link>
          <span className="hidden sm:inline-block text-[11px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-md">
            Admin Portal
          </span>
          {isDemoAdmin && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-md">
              Evaluation Mode
            </span>
          )}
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
            onClick={() => {
              if (isDemoAdmin) {
                setIsDemoAdmin(false)
              } else {
                signOut()
              }
            }}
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
        <aside className="w-full lg:w-60 shrink-0 space-y-1 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs h-fit">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Overview & Stats</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'products'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Package className="w-4 h-4" />
              <span>Products Catalog</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${
              activeTab === 'products' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
            }`}>
              {productsList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-4 h-4" />
              <span>Customer Orders</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${
              activeTab === 'orders' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
            }`}>
              {ordersList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('inquiries')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'inquiries'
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
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'categories'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Layers className="w-4 h-4" />
              <span>Categories</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${
              activeTab === 'categories' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
            }`}>
              {categoriesList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('notes')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'notes'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Droplets className="w-4 h-4" />
              <span>Olfactory Notes</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${
              activeTab === 'notes' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
            }`}>
              {notesList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Store Settings</span>
          </button>
        </aside>

        {/* RIGHT MAIN CONTENT AREA */}
        <main className="flex-1 space-y-6 min-w-0">

          {/* ════════════ 1. OVERVIEW TAB ════════════ */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Dashboard Overview
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Real-time metrics, order status, and inventory summary.
                </p>
              </div>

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
                  <p className="text-[11px] text-emerald-600 font-medium">
                    ● Live database sync
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1.5">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-medium uppercase tracking-wider">Total Orders</span>
                    <ShoppingBag className="w-4 h-4 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900">
                    {totalOrders}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Avg Order: {formatINR(Math.round(totalRevenue / (totalOrders || 1)))}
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
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              order.status === 'Delivered'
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
                  <option value="all">All Categories</option>
                  <option value="middle-eastern">Middle Eastern</option>
                  <option value="french-niche">French Niche</option>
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
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                                p.inStock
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
                  {['all', 'Processing', 'Dispatched', 'Delivered', 'Cancelled'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setOrderStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer transition-colors shrink-0 ${
                        orderStatusFilter === st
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
                            <span className="text-[10px] text-slate-400 block">{order.city}</span>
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
                            <span className="text-[10px] text-slate-500">{order.paymentMethod}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={order.status}
                              onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as Order['status'])}
                              className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border cursor-pointer ${
                                order.status === 'Delivered'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : order.status === 'Dispatched'
                                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                                  : order.status === 'Cancelled'
                                  ? 'bg-red-50 text-red-700 border-red-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                              }`}
                            >
                              <option value="Processing">Processing</option>
                              <option value="Dispatched">Dispatched</option>
                              <option value="Delivered">Delivered</option>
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
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border cursor-pointer ${
                          inq.status === 'Resolved'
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
                            href={`https://wa.me/${inq.phone.replace(/[^0-9]/g, '')}`}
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
                <div className="space-y-3">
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

        </main>
      </div>

      {/* ════════════ ADD / EDIT PRODUCT MODAL ════════════ */}
      {(isAddModalOpen || editingProduct) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 animate-in fade-in duration-200"
          onClick={() => {
            setIsAddModalOpen(false)
            setEditingProduct(null)
          }}
        >
          <div
            className="bg-white rounded-2xl p-6 sm:p-8 max-w-xl w-full border border-slate-200 relative shadow-xl max-h-[90vh] overflow-y-auto space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => {
                setIsAddModalOpen(false)
                setEditingProduct(null)
              }}
              className="absolute top-5 right-5 p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900">
                {editingProduct ? `Edit ${editingProduct.name}` : 'Add New Fragrance Product'}
              </h3>
              <p className="text-xs text-slate-500">
                Fill in the details below to update or create a catalog item.
              </p>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Fragrance Name *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct ? editingProduct.name : newProd.name}
                    onChange={(e) => {
                      if (editingProduct) setEditingProduct({ ...editingProduct, name: e.target.value })
                      else setNewProd({ ...newProd, name: e.target.value })
                    }}
                    placeholder="e.g. Khamrah Qahwa"
                    className="w-full bg-white border border-slate-300 focus:border-amber-600 rounded-lg px-3 py-2 text-slate-900 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">House / Brand *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct ? editingProduct.house : newProd.house}
                    onChange={(e) => {
                      if (editingProduct) setEditingProduct({ ...editingProduct, house: e.target.value })
                      else setNewProd({ ...newProd, house: e.target.value })
                    }}
                    placeholder="e.g. Lattafa"
                    className="w-full bg-white border border-slate-300 focus:border-amber-600 rounded-lg px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={editingProduct ? editingProduct.price : newProd.price}
                    onChange={(e) => {
                      if (editingProduct) setEditingProduct({ ...editingProduct, price: Number(e.target.value) })
                      else setNewProd({ ...newProd, price: Number(e.target.value) })
                    }}
                    className="w-full bg-white border border-slate-300 focus:border-amber-600 rounded-lg px-3 py-2 text-slate-900 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Original Price (₹)</label>
                  <input
                    type="number"
                    value={(editingProduct ? editingProduct.originalPrice : newProd.originalPrice) || ''}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : undefined
                      if (editingProduct) setEditingProduct({ ...editingProduct, originalPrice: val })
                      else setNewProd({ ...newProd, originalPrice: val })
                    }}
                    placeholder="e.g. 5200"
                    className="w-full bg-white border border-slate-300 focus:border-amber-600 rounded-lg px-3 py-2 text-slate-900 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Size & Concentration</label>
                  <input
                    type="text"
                    value={editingProduct ? editingProduct.size : newProd.size}
                    onChange={(e) => {
                      if (editingProduct) setEditingProduct({ ...editingProduct, size: e.target.value })
                      else setNewProd({ ...newProd, size: e.target.value })
                    }}
                    placeholder="100ML Extrait"
                    className="w-full bg-white border border-slate-300 focus:border-amber-600 rounded-lg px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Category</label>
                  <select
                    value={editingProduct ? editingProduct.category : newProd.category}
                    onChange={(e) => {
                      const val = e.target.value as 'middle-eastern' | 'french-niche'
                      if (editingProduct) setEditingProduct({ ...editingProduct, category: val })
                      else setNewProd({ ...newProd, category: val })
                    }}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  >
                    <option value="middle-eastern">Middle Eastern</option>
                    <option value="french-niche">French Niche</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Season</label>
                  <select
                    value={(editingProduct ? editingProduct.season : newProd.season) || 'winter'}
                    onChange={(e) => {
                      const val = e.target.value as 'winter' | 'summer' | 'spring' | 'autumn'
                      if (editingProduct) setEditingProduct({ ...editingProduct, season: val })
                      else setNewProd({ ...newProd, season: val })
                    }}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  >
                    <option value="winter">Winter</option>
                    <option value="summer">Summer</option>
                    <option value="autumn">Autumn</option>
                    <option value="spring">Spring</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Badge</label>
                  <input
                    type="text"
                    value={editingProduct ? editingProduct.badge : newProd.badge}
                    onChange={(e) => {
                      if (editingProduct) setEditingProduct({ ...editingProduct, badge: e.target.value })
                      else setNewProd({ ...newProd, badge: e.target.value })
                    }}
                    placeholder="Bestseller"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">
                  Key Notes (Comma Separated)
                </label>
                <input
                  type="text"
                  value={
                    editingProduct
                      ? Array.isArray(editingProduct.notes)
                        ? editingProduct.notes.join(', ')
                        : editingProduct.notes
                      : Array.isArray(newProd.notes)
                      ? newProd.notes.join(', ')
                      : newProd.notes || ''
                  }
                  onChange={(e) => {
                    const str = e.target.value
                    if (editingProduct) setEditingProduct({ ...editingProduct, notes: str.split(',').map(s => s.trim()) })
                    else setNewProd({ ...newProd, notes: str.split(',').map(s => s.trim()) })
                  }}
                  placeholder="Cambodian Oud, Bourbon Vanilla, Saffron"
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div className="sm:col-span-2 space-y-1">
                  <label className="font-semibold text-slate-700">Product Image Path</label>
                  <input
                    type="text"
                    value={editingProduct ? editingProduct.image : newProd.image}
                    onChange={(e) => {
                      if (editingProduct) setEditingProduct({ ...editingProduct, image: e.target.value })
                      else setNewProd({ ...newProd, image: e.target.value })
                    }}
                    placeholder="/images/products/nocturno.webp"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  />
                </div>

                <div className="pt-4 flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="stockToggle"
                    checked={editingProduct ? editingProduct.inStock : newProd.inStock !== false}
                    onChange={(e) => {
                      if (editingProduct) setEditingProduct({ ...editingProduct, inStock: e.target.checked })
                      else setNewProd({ ...newProd, inStock: e.target.checked })
                    }}
                    className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
                  />
                  <label htmlFor="stockToggle" className="font-semibold text-slate-800 cursor-pointer">
                    In Stock
                  </label>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Description</label>
                <textarea
                  rows={3}
                  value={editingProduct ? editingProduct.description : newProd.description}
                  onChange={(e) => {
                    if (editingProduct) setEditingProduct({ ...editingProduct, description: e.target.value })
                    else setNewProd({ ...newProd, description: e.target.value })
                  }}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false)
                    setEditingProduct(null)
                  }}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer shadow-xs"
                >
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════ ORDER DETAILS MODAL (INVOICE VIEW) ════════════ */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 animate-in fade-in duration-200"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white rounded-2xl p-6 sm:p-8 max-w-2xl w-full border border-slate-200 relative shadow-xl max-h-[90vh] overflow-y-auto space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Order Details</span>
                <h3 className="text-lg font-bold text-slate-900">{selectedOrder.id}</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 flex items-center gap-1 text-xs font-medium cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print</span>
                </button>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Customer Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs">
              <div className="space-y-1">
                <span className="font-semibold text-slate-500 uppercase text-[10px]">Customer</span>
                <p className="font-bold text-slate-900">{selectedOrder.customerName}</p>
                <p className="text-slate-600">{selectedOrder.email}</p>
                <p className="text-slate-600">{selectedOrder.phone}</p>
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-slate-500 uppercase text-[10px]">Delivery City / Region</span>
                <p className="font-bold text-slate-900">{selectedOrder.city}</p>
                <p className="text-slate-600">Dispatched via Express Air Courier</p>
              </div>
            </div>

            {/* Items List */}
            <div className="space-y-2">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">Ordered Fragrances</h4>
              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden text-xs">
                {selectedOrder.items.map((item, i) => (
                  <div key={i} className="p-3 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-900">{item.productName}</p>
                      <p className="text-[11px] text-slate-500">Qty: {item.quantity} × {formatINR(item.price)}</p>
                    </div>
                    <span className="font-bold text-slate-900">{formatINR(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals & Status */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
              <div className="space-y-1">
                <span className="text-slate-500 block">Payment: <strong className="text-slate-800">{selectedOrder.paymentMethod}</strong></span>
                <span className="text-slate-500 block">Date: <strong className="text-slate-800">{selectedOrder.date}</strong></span>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-500 block">Grand Total</span>
                <span className="text-xl font-bold text-slate-900 block">{formatINR(selectedOrder.totalAmount)}</span>
              </div>
            </div>

            {/* Status Changer */}
            <div className="pt-2 flex items-center justify-between bg-slate-50 p-3 rounded-xl">
              <span className="text-xs font-semibold text-slate-700">Update Order Status:</span>
              <select
                value={selectedOrder.status}
                onChange={(e) => handleUpdateOrderStatus(selectedOrder.id, e.target.value as Order['status'])}
                className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none cursor-pointer"
              >
                <option value="Processing">Processing</option>
                <option value="Dispatched">Dispatched</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Image Path</label>
                  <input
                    type="text"
                    value={(editingCategory ? editingCategory.bgImage : newCat.bgImage) || ''}
                    onChange={(e) => {
                      if (editingCategory) setEditingCategory({ ...editingCategory, bgImage: e.target.value })
                      else setNewCat({ ...newCat, bgImage: e.target.value })
                    }}
                    placeholder="/images/middle-east-cat-img.jpg"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  />
                </div>
              </div>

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

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Image URL</label>
                <input
                  type="text"
                  value={editingNote ? editingNote.image : newNote.image}
                  onChange={(e) => {
                    if (editingNote) setEditingNote({ ...editingNote, image: e.target.value })
                    else setNewNote({ ...newNote, image: e.target.value })
                  }}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none"
                />
              </div>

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
