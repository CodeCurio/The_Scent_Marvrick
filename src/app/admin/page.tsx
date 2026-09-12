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
  Filter,
  RefreshCw,
  Phone,
  Mail,
  AlertCircle,
  Sparkles,
  ArrowUpRight,
  ChevronDown,
} from 'lucide-react'
import { PRODUCTS, Product, formatINR } from '@/data/fragrances'

// Initial Mock Orders
interface Order {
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

const INITIAL_ORDERS: Order[] = [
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

// Initial Inquiries
interface CustomerInquiry {
  id: string
  name: string
  email: string
  phone: string
  topic: string
  message: string
  date: string
  status: 'New' | 'In Progress' | 'Resolved'
}

const INITIAL_INQUIRIES: CustomerInquiry[] = [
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

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'categories' | 'notes' | 'orders' | 'inquiries' | 'settings'>('overview')
  
  // Product state
  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  // Orders State
  const [ordersList, setOrdersList] = useState<Order[]>(INITIAL_ORDERS)
  const [orderSearch, setOrderSearch] = useState('')
  const [orderStatusFilter, setOrderStatusFilter] = useState('all')

  // Inquiries State
  const [inquiriesList, setInquiriesList] = useState<CustomerInquiry[]>(INITIAL_INQUIRIES)
  
  // New Product Form State
  const [newProd, setNewProd] = useState<Partial<Product>>({
    name: '',
    house: '',
    subtitle: '',
    category: 'middle-eastern',
    season: 'winter',
    price: 4500,
    originalPrice: 5200,
    size: '100ML Extrait',
    notes: ['Cambodian Oud', 'Amber', 'Saffron'],
    image: '/images/products/nocturno.webp',
    badge: 'Limited Edition',
    rating: 5.0,
    reviewsCount: 120,
    inStock: true,
    description: 'A rich and intense fragrance masterpiece.',
  })

  // Filtered Products
  const filteredProducts = productsList.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.house.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  // Total Metrics Calculations
  const totalRevenue = ordersList.reduce((acc, o) => acc + o.totalAmount, 0)
  const totalOrders = ordersList.length
  const totalInStock = productsList.filter(p => p.inStock).length
  const pendingInquiries = inquiriesList.filter(i => i.status === 'New').length

  // Handlers
  const handleToggleStock = (id: string) => {
    setProductsList(prev => prev.map(p => p.id === id ? { ...p, inStock: !p.inStock } : p))
  }

  const handleDeleteProduct = (id: string) => {
    if (confirm('Are you sure you want to remove this fragrance from the vault catalog?')) {
      setProductsList(prev => prev.filter(p => p.id !== id))
    }
  }

  const handleSaveNewProduct = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newProd.name || !newProd.house) return

    const created: Product = {
      id: (newProd.name || 'product').toLowerCase().replace(/[^a-z0-9]/g, '-'),
      name: newProd.name || 'New Masterpiece',
      house: newProd.house || 'Maison',
      subtitle: newProd.subtitle || 'Extrait de Parfum',
      category: newProd.category || 'middle-eastern',
      season: newProd.season || 'winter',
      price: Number(newProd.price) || 4500,
      originalPrice: Number(newProd.originalPrice) || 5200,
      size: newProd.size || '100ML Extrait',
      notes: typeof newProd.notes === 'string' ? (newProd.notes as string).split(',').map((s: string) => s.trim()) : (newProd.notes || ['Oud', 'Amber']),
      image: newProd.image || '/images/products/nocturno.webp',
      badge: newProd.badge || 'New Drop',
      rating: Number(newProd.rating) || 5.0,
      reviewsCount: Number(newProd.reviewsCount) || 1,
      inStock: newProd.inStock !== false,
      description: newProd.description || 'Curated luxury collector edition fragrance bottle.',
    }

    setProductsList([created, ...productsList])
    setIsAddModalOpen(false)
    setNewProd({
      name: '',
      house: '',
      subtitle: '',
      category: 'middle-eastern',
      season: 'winter',
      price: 4500,
      originalPrice: 5200,
      size: '100ML Extrait',
      notes: ['Cambodian Oud', 'Amber', 'Saffron'],
      image: '/images/products/nocturno.webp',
      badge: 'Limited Edition',
      rating: 5.0,
      reviewsCount: 120,
      inStock: true,
      description: 'A rich and intense fragrance masterpiece.',
    })
  }

  const handleUpdateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    setOrdersList(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o))
  }

  const handleUpdateInquiryStatus = (inqId: string, newStatus: CustomerInquiry['status']) => {
    setInquiriesList(prev => prev.map(i => i.id === inqId ? { ...i, status: newStatus } : i))
  }

  return (
    <div className="min-h-screen bg-[#08080A] text-foreground flex flex-col font-sans-brand">
      
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-40 bg-[#0E0E12]/95 backdrop-blur-xl border-b border-[#C5A059]/25 py-3 px-4 sm:px-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 group">
            <img
              src="/images/logo-dark.png"
              alt="The Scent Maverick"
              className="h-9 w-auto object-contain"
            />
          </Link>
          <span className="hidden sm:inline-block text-[11px] uppercase font-extrabold tracking-[0.25em] text-[#C5A059] bg-[#C5A059]/15 border border-[#C5A059]/30 px-3 py-1 rounded-full">
            Admin Portal
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-bold text-[#D4CBBF] hover:text-[#C5A059] bg-foreground/[0.04] border border-white/[0.1] hover:border-[#C5A059]/50 px-3.5 py-1.5 rounded-full transition-all"
          >
            <span>Live Storefront</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <div className="w-8 h-8 rounded-full bg-[#C5A059] text-[#0B0B0D] font-extrabold text-xs flex items-center justify-center shadow-md">
            M
          </div>
        </div>
      </header>

      {/* Main Admin Body */}
      <div className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
        
        {/* LEFT SIDEBAR NAVIGATION */}
        <aside className="w-full lg:w-64 shrink-0 space-y-2 bg-card p-3 rounded-3xl border border-[#C5A059]/25 shadow-xl h-fit">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'overview'
                ? 'gold-button shadow-md'
                : 'text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Overview & Stats</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'products'
                ? 'gold-button shadow-md'
                : 'text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Package className="w-4 h-4" />
              <span>Products Catalog</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-md bg-black/40 font-extrabold">
              {productsList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'orders'
                ? 'gold-button shadow-md'
                : 'text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]'
            }`}
          >
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-4 h-4" />
              <span>Customer Orders</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-md bg-black/40 font-extrabold">
              {ordersList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('inquiries')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'inquiries'
                ? 'gold-button shadow-md'
                : 'text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]'
            }`}
          >
            <div className="flex items-center gap-3">
              <MessageSquare className="w-4 h-4" />
              <span>Concierge Inquiries</span>
            </div>
            {pendingInquiries > 0 && (
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-red-600 text-white font-extrabold animate-pulse">
                {pendingInquiries}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'categories'
                ? 'gold-button shadow-md'
                : 'text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Categories</span>
          </button>

          <button
            onClick={() => setActiveTab('notes')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'notes'
                ? 'gold-button shadow-md'
                : 'text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]'
            }`}
          >
            <Droplets className="w-4 h-4" />
            <span>Olfactory Notes</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'settings'
                ? 'gold-button shadow-md'
                : 'text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Store Settings</span>
          </button>
        </aside>

        {/* RIGHT MAIN CONTENT AREA */}
        <main className="flex-1 space-y-6">

          {/* ════════════ 1. OVERVIEW TAB ════════════ */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Header */}
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
                  Executive Overview
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  Real-time sales velocity, inventory status, and active concierge queues.
                </p>
              </div>

              {/* 4 Key Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="p-6 rounded-3xl bg-gradient-to-br from-[#16151C] to-[#101014] border border-[#C5A059]/30 shadow-xl space-y-2">
                  <div className="flex items-center justify-between text-[#C5A059]">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest">Total Sales</span>
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
                    {formatINR(totalRevenue)}
                  </h3>
                  <p className="text-[11px] text-[#34D399] font-bold flex items-center gap-1">
                    ↑ +28% vs last week
                  </p>
                </div>

                <div className="p-6 rounded-3xl bg-gradient-to-br from-[#16151C] to-[#101014] border border-[#C5A059]/30 shadow-xl space-y-2">
                  <div className="flex items-center justify-between text-[#C5A059]">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest">Dispatched Orders</span>
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
                    {totalOrders} Orders
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    Average Order: {formatINR(Math.round(totalRevenue / (totalOrders || 1)))}
                  </p>
                </div>

                <div className="p-6 rounded-3xl bg-gradient-to-br from-[#16151C] to-[#101014] border border-[#C5A059]/30 shadow-xl space-y-2">
                  <div className="flex items-center justify-between text-[#C5A059]">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest">Vault Inventory</span>
                    <Package className="w-4 h-4" />
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
                    {totalInStock} / {productsList.length} In Stock
                  </h3>
                  <p className="text-[11px] text-[#34D399]">
                    100% Sealed Original Stock
                  </p>
                </div>

                <div className="p-6 rounded-3xl bg-gradient-to-br from-[#16151C] to-[#101014] border border-[#C5A059]/30 shadow-xl space-y-2">
                  <div className="flex items-center justify-between text-[#C5A059]">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest">Pending Inquiries</span>
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
                    {pendingInquiries} New
                  </h3>
                  <p className="text-[11px] text-[#C5A059]">
                    Target Response: &lt; 2 hours
                  </p>
                </div>
              </div>

              {/* Recent Orders & Quick Dispatch Feed */}
              <div className="p-6 sm:p-8 rounded-3xl bg-card border border-[#C5A059]/25 shadow-xl space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-xl font-bold text-foreground">
                      Latest Customer Orders
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Real-time allocations ready for express air courier dispatch.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs text-[#C5A059] font-bold uppercase tracking-wider hover:underline"
                  >
                    View All Orders →
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-[#C5A059] uppercase tracking-wider text-[10px]">
                        <th className="pb-3">Order ID</th>
                        <th className="pb-3">Customer</th>
                        <th className="pb-3">Fragrances</th>
                        <th className="pb-3">Amount</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.04]">
                      {ordersList.slice(0, 3).map((order) => (
                        <tr key={order.id} className="hover:bg-white/[0.02]">
                          <td className="py-4 font-extrabold text-foreground">{order.id}</td>
                          <td className="py-4">
                            <span className="font-semibold text-foreground block">{order.customerName}</span>
                            <span className="text-[11px] text-[#7A746B]">{order.city}</span>
                          </td>
                          <td className="py-4 text-[#D4CBBF]">
                            {order.items.map((it, idx) => (
                              <span key={idx} className="block truncate max-w-[200px]">
                                {it.quantity}x {it.productName}
                              </span>
                            ))}
                          </td>
                          <td className="py-4 font-bold text-[#C5A059]">
                            {formatINR(order.totalAmount)}
                          </td>
                          <td className="py-4">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                              order.status === 'Delivered'
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                : order.status === 'Dispatched'
                                ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                                : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="py-4 text-right">
                            <button
                              onClick={() => setActiveTab('orders')}
                              className="text-xs text-foreground hover:text-[#C5A059] font-bold underline"
                            >
                              Details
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
            <div className="space-y-6">
              {/* Header & Add Button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
                    Vault Fragrance Inventory ({productsList.length})
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Manage stock, pricing, olfactory notes, and descriptions.
                  </p>
                </div>

                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="gold-button px-5 py-2.5 rounded-2xl flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider cursor-pointer shadow-lg shadow-[#C5A059]/20 self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4 text-[#0B0B0D]" />
                  <span>Add New Fragrance</span>
                </button>
              </div>

              {/* Search and Filters */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#7A746B]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search fragrance name or perfume house..."
                    className="w-full bg-secondary border border-white/[0.1] focus:border-[#C5A059] rounded-2xl pl-11 pr-4 py-2.5 text-xs text-foreground placeholder-[#7A746B] focus:outline-none"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-secondary border border-white/[0.1] focus:border-[#C5A059] rounded-2xl px-4 py-2.5 text-xs text-foreground focus:outline-none"
                >
                  <option value="all">All Categories</option>
                  <option value="middle-eastern">Middle Eastern</option>
                  <option value="french-niche">French Niche</option>
                </select>
              </div>

              {/* Products Table */}
              <div className="bg-card rounded-3xl border border-[#C5A059]/25 overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/[0.08] bg-[#16161D] text-[#C5A059] uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-5">Fragrance</th>
                        <th className="py-3 px-4">House & Size</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Price</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.04]">
                      {filteredProducts.map((product) => (
                        <tr key={product.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-3.5 px-5 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] p-1 flex items-center justify-center shrink-0 border border-[#C5A059]/30">
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-contain mix-blend-multiply"
                              />
                            </div>
                            <div>
                              <span className="font-bold text-foreground block">{product.name}</span>
                              <span className="text-[10px] text-[#C5A059] uppercase font-semibold">{product.badge}</span>
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <span className="font-semibold text-[#D4CBBF] block">{product.house}</span>
                            <span className="text-[11px] text-[#7A746B]">{product.size}</span>
                          </td>

                          <td className="py-3.5 px-4">
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-foreground/[0.05] border border-white/[0.1] text-[#E8E2D5]">
                              {product.category}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 font-bold text-foreground">
                            {formatINR(product.price)}
                            {product.originalPrice && (
                              <span className="text-[10px] text-[#7A746B] line-through block">
                                {formatINR(product.originalPrice)}
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-4">
                            <button
                              onClick={() => handleToggleStock(product.id)}
                              className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all ${
                                product.inStock
                                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                  : 'bg-red-500/15 text-red-400 border border-red-500/30'
                              }`}
                            >
                              {product.inStock ? 'In Stock' : 'Out of Stock'}
                            </button>
                          </td>

                          <td className="py-3.5 px-5 text-right space-x-2">
                            <button
                              onClick={() => setEditingProduct(product)}
                              className="p-1.5 rounded-lg bg-foreground/[0.05] hover:bg-white/[0.1] text-foreground hover:text-[#C5A059] cursor-pointer"
                              title="Edit Details"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product.id)}
                              className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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

          {/* ════════════ 3. ORDERS TAB ════════════ */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
                  Customer Orders Management ({ordersList.length})
                </h2>
                <p className="text-xs text-muted-foreground">
                  Track customer fulfillments, update tracking statuses, and view delivery details.
                </p>
              </div>

              {/* Orders List */}
              <div className="space-y-4">
                {ordersList.map((order) => (
                  <div
                    key={order.id}
                    className="p-6 rounded-3xl bg-card border border-[#C5A059]/25 shadow-xl space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.06]">
                      <div className="flex items-center gap-3">
                        <span className="font-display text-lg font-extrabold text-foreground">{order.id}</span>
                        <span className="text-xs text-[#7A746B]">{order.date}</span>
                      </div>

                      {/* Status Selector */}
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] text-muted-foreground uppercase font-bold">Status:</span>
                        <select
                          value={order.status}
                          onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as Order['status'])}
                          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold uppercase tracking-wider focus:outline-none cursor-pointer ${
                            order.status === 'Delivered'
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              : order.status === 'Dispatched'
                              ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                              : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                          }`}
                        >
                          <option value="Processing" className="bg-card text-foreground">Processing</option>
                          <option value="Dispatched" className="bg-card text-foreground">Dispatched</option>
                          <option value="Delivered" className="bg-card text-foreground">Delivered</option>
                          <option value="Cancelled" className="bg-card text-foreground">Cancelled</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      {/* Customer Info */}
                      <div>
                        <span className="text-[10px] uppercase font-bold text-[#C5A059] tracking-wider block">Recipient</span>
                        <p className="font-bold text-foreground mt-1">{order.customerName}</p>
                        <p className="text-muted-foreground">{order.phone}</p>
                        <p className="text-muted-foreground">{order.city}</p>
                      </div>

                      {/* Items */}
                      <div>
                        <span className="text-[10px] uppercase font-bold text-[#C5A059] tracking-wider block">Items in Parcel</span>
                        <div className="mt-1 space-y-1">
                          {order.items.map((it, idx) => (
                            <div key={idx} className="flex justify-between text-[#D4CBBF]">
                              <span>{it.quantity}x {it.productName}</span>
                              <span className="font-bold">{formatINR(it.price)}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Total & Payment */}
                      <div className="bg-white/[0.02] p-4 rounded-2xl border border-white/[0.06]">
                        <span className="text-[10px] uppercase font-bold text-[#C5A059] tracking-wider block">Payment</span>
                        <p className="font-bold text-lg text-foreground mt-0.5">{formatINR(order.totalAmount)}</p>
                        <span className="text-[11px] text-[#A8E6CF] font-medium block mt-1">{order.paymentMethod}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ════════════ 4. INQUIRIES TAB ════════════ */}
          {activeTab === 'inquiries' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
                  Concierge Messages & Consultations ({inquiriesList.length})
                </h2>
                <p className="text-xs text-muted-foreground">
                  Incoming private consultations submitted through the website Contact portal.
                </p>
              </div>

              <div className="space-y-4">
                {inquiriesList.map((inq) => (
                  <div
                    key={inq.id}
                    className="p-6 rounded-3xl bg-card border border-[#C5A059]/25 shadow-xl space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.06]">
                      <div className="flex items-center gap-3">
                        <span className="font-display text-lg font-bold text-foreground">{inq.name}</span>
                        <span className="text-xs text-[#7A746B]">{inq.date}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <select
                          value={inq.status}
                          onChange={(e) => handleUpdateInquiryStatus(inq.id, e.target.value as CustomerInquiry['status'])}
                          className={`px-3 py-1 rounded-xl text-xs font-bold uppercase tracking-wider focus:outline-none cursor-pointer ${
                            inq.status === 'Resolved'
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              : inq.status === 'In Progress'
                              ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                              : 'bg-red-500/15 text-red-400 border border-red-500/30'
                          }`}
                        >
                          <option value="New" className="bg-card">New Inquiry</option>
                          <option value="In Progress" className="bg-card">In Progress</option>
                          <option value="Resolved" className="bg-card">Resolved</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex flex-wrap gap-4 text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-[#C5A059]" /> {inq.phone}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#C5A059]" /> {inq.email}
                        </span>
                        <span className="text-[#C5A059] font-bold uppercase">
                          Topic: {inq.topic}
                        </span>
                      </div>

                      <div className="p-4 rounded-2xl bg-foreground/[0.03] border border-white/[0.08] text-foreground leading-relaxed mt-2">
                        &ldquo;{inq.message}&rdquo;
                      </div>

                      <div className="flex items-center gap-3 pt-2">
                        <a
                          href={`https://wa.me/${inq.phone.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-1.5 rounded-full bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 border border-emerald-500/40 text-xs font-bold flex items-center gap-1.5"
                        >
                          <span>Reply on WhatsApp</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <a
                          href={`mailto:${inq.email}`}
                          className="px-4 py-1.5 rounded-full bg-foreground/[0.05] hover:bg-white/[0.1] text-foreground border border-white/[0.1] text-xs font-bold flex items-center gap-1.5"
                        >
                          <span>Send Email</span>
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ════════════ 5. CATEGORIES & NOTES TAB ════════════ */}
          {(activeTab === 'categories' || activeTab === 'notes') && (
            <div className="p-8 rounded-3xl bg-card border border-[#C5A059]/25 shadow-xl space-y-6">
              <h2 className="font-display text-2xl font-bold text-foreground">
                {activeTab === 'categories' ? 'Fragrance Collections & Categories' : 'Raw Material Olfactory Notes'}
              </h2>
              <p className="text-xs text-muted-foreground">
                Live categories and raw ingredient cards are synchronized with the storefront Bento Grid and Notes Carousel.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-5 rounded-2xl bg-[#16161D] border border-white/[0.08] space-y-1">
                  <span className="text-[10px] text-[#C5A059] uppercase font-extrabold">Active Status</span>
                  <h4 className="font-bold text-foreground">Bento Architecture Enabled</h4>
                  <p className="text-xs text-muted-foreground">Middle Eastern Oud, French Niche, Extraits, Gourmand, Fresh Citrus</p>
                </div>
                <div className="p-5 rounded-2xl bg-[#16161D] border border-white/[0.08] space-y-1">
                  <span className="text-[10px] text-[#C5A059] uppercase font-extrabold">Raw Material Showcase</span>
                  <h4 className="font-bold text-foreground">10 Verified Unsplash Notes</h4>
                  <p className="text-xs text-muted-foreground">Cambodian Oud, Bourbon Vanilla, Saffron, Taif Rose, Bergamot, etc.</p>
                </div>
              </div>
            </div>
          )}

          {/* ════════════ 6. STORE SETTINGS TAB ════════════ */}
          {activeTab === 'settings' && (
            <div className="p-8 rounded-3xl bg-card border border-[#C5A059]/25 shadow-xl space-y-6">
              <h2 className="font-display text-2xl font-bold text-foreground">
                Store Configuration & Concierge Broadcasts
              </h2>

              <div className="space-y-4 max-w-xl text-xs">
                <div className="space-y-1.5">
                  <label className="text-[11px] uppercase font-bold text-[#C5A059] tracking-wider block">
                    Concierge Hotline
                  </label>
                  <input
                    type="text"
                    defaultValue="+91 8858984994"
                    className="w-full bg-[#16161D] border border-white/[0.1] rounded-xl px-4 py-2.5 text-xs text-foreground"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] uppercase font-bold text-[#C5A059] tracking-wider block">
                    Top Announcement Bar Text
                  </label>
                  <input
                    type="text"
                    defaultValue="Zero decants · Zero clones · Sealed collector edition bottles only"
                    className="w-full bg-[#16161D] border border-white/[0.1] rounded-xl px-4 py-2.5 text-xs text-foreground"
                  />
                </div>

                <div className="pt-4">
                  <button
                    onClick={() => alert('Store settings saved successfully!')}
                    className="gold-button px-6 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* ════════════ ADD / EDIT PRODUCT MODAL ════════════ */}
      {(isAddModalOpen || editingProduct) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => {
            setIsAddModalOpen(false)
            setEditingProduct(null)
          }}
        >
          <div
            className="bg-card rounded-3xl p-6 sm:p-8 max-w-2xl w-full border border-[#C5A059]/40 relative shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => {
                setIsAddModalOpen(false)
                setEditingProduct(null)
              }}
              className="absolute top-5 right-5 p-2 rounded-full bg-white/[0.06] text-foreground hover:text-[#C5A059] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-display text-2xl font-bold text-foreground mb-6">
              {editingProduct ? `Edit ${editingProduct.name}` : 'Add New Fragrance Masterpiece'}
            </h3>

            <form onSubmit={handleSaveNewProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#C5A059] uppercase">Fragrance Name *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct ? editingProduct.name : newProd.name}
                    onChange={(e) => {
                      if (editingProduct) setEditingProduct({ ...editingProduct, name: e.target.value })
                      else setNewProd({ ...newProd, name: e.target.value })
                    }}
                    placeholder="e.g. Royal Crown Oud"
                    className="w-full bg-foreground/[0.04] border border-white/[0.1] focus:border-[#C5A059] rounded-xl px-4 py-2.5 text-foreground focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#C5A059] uppercase">Maison / House *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct ? editingProduct.house : newProd.house}
                    onChange={(e) => {
                      if (editingProduct) setEditingProduct({ ...editingProduct, house: e.target.value })
                      else setNewProd({ ...newProd, house: e.target.value })
                    }}
                    placeholder="e.g. Parfums de Marly"
                    className="w-full bg-foreground/[0.04] border border-white/[0.1] focus:border-[#C5A059] rounded-xl px-4 py-2.5 text-foreground focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#C5A059] uppercase">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={editingProduct ? editingProduct.price : newProd.price}
                    onChange={(e) => {
                      if (editingProduct) setEditingProduct({ ...editingProduct, price: Number(e.target.value) })
                      else setNewProd({ ...newProd, price: Number(e.target.value) })
                    }}
                    className="w-full bg-foreground/[0.04] border border-white/[0.1] focus:border-[#C5A059] rounded-xl px-4 py-2.5 text-foreground focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#C5A059] uppercase">Original Price (₹)</label>
                  <input
                    type="number"
                    value={editingProduct ? editingProduct.originalPrice : newProd.originalPrice}
                    onChange={(e) => {
                      if (editingProduct) setEditingProduct({ ...editingProduct, originalPrice: Number(e.target.value) })
                      else setNewProd({ ...newProd, originalPrice: Number(e.target.value) })
                    }}
                    className="w-full bg-foreground/[0.04] border border-white/[0.1] focus:border-[#C5A059] rounded-xl px-4 py-2.5 text-foreground focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#C5A059] uppercase">Bottle Size & Concentration</label>
                  <input
                    type="text"
                    value={editingProduct ? editingProduct.size : newProd.size}
                    onChange={(e) => {
                      if (editingProduct) setEditingProduct({ ...editingProduct, size: e.target.value })
                      else setNewProd({ ...newProd, size: e.target.value })
                    }}
                    placeholder="100ML Extrait"
                    className="w-full bg-foreground/[0.04] border border-white/[0.1] focus:border-[#C5A059] rounded-xl px-4 py-2.5 text-foreground focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#C5A059] uppercase">Category</label>
                  <select
                    value={editingProduct ? editingProduct.category : newProd.category}
                    onChange={(e) => {
                      const val = e.target.value as 'middle-eastern' | 'french-niche'
                      if (editingProduct) setEditingProduct({ ...editingProduct, category: val })
                      else setNewProd({ ...newProd, category: val })
                    }}
                    className="w-full bg-[#16161D] border border-white/[0.1] rounded-xl px-4 py-2.5 text-foreground"
                  >
                    <option value="middle-eastern">Middle Eastern</option>
                    <option value="french-niche">French Niche</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#C5A059] uppercase">Badge</label>
                  <input
                    type="text"
                    value={editingProduct ? editingProduct.badge : newProd.badge}
                    onChange={(e) => {
                      if (editingProduct) setEditingProduct({ ...editingProduct, badge: e.target.value })
                      else setNewProd({ ...newProd, badge: e.target.value })
                    }}
                    placeholder="e.g. Royal Niche / Bestseller"
                    className="w-full bg-foreground/[0.04] border border-white/[0.1] rounded-xl px-4 py-2.5 text-foreground"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#C5A059] uppercase">Description</label>
                <textarea
                  rows={3}
                  value={editingProduct ? editingProduct.description : newProd.description}
                  onChange={(e) => {
                    if (editingProduct) setEditingProduct({ ...editingProduct, description: e.target.value })
                    else setNewProd({ ...newProd, description: e.target.value })
                  }}
                  className="w-full bg-foreground/[0.04] border border-white/[0.1] rounded-xl px-4 py-2.5 text-foreground"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false)
                    setEditingProduct(null)
                  }}
                  className="px-5 py-2.5 rounded-xl bg-foreground/[0.05] text-foreground text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="gold-button px-6 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider cursor-pointer"
                >
                  {editingProduct ? 'Save Updates' : 'Add to Vault'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
