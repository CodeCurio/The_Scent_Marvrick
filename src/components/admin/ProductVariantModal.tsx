'use client'

import React, { useState, useRef } from 'react'
import {
  X,
  Plus,
  Trash2,
  Layers,
  AlertCircle,
  Upload,
  Image as ImageIcon,
  Star,
  ArrowUp,
  ArrowDown,
  Video,
  Box,
} from 'lucide-react'
import { Product, ProductGalleryImage } from '@/data/fragrances'
import {
  ProductVariant,
  InventoryLedgerEntry,
  saveStoredProduct,
  addStoredLedgerEntry,
} from '@/lib/services/storeService'
import { uploadAdminMedia } from '@/lib/services/mediaUploadService'

interface ProductVariantModalProps {
  product: Product | null
  onClose: () => void
  onSaved: (updatedList: Product[]) => void
  onLedgerUpdated?: (ledger: InventoryLedgerEntry[]) => void
}

export default function ProductVariantModal({
  product,
  onClose,
  onSaved,
  onLedgerUpdated,
}: ProductVariantModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // Form state
  const [name, setName] = useState(product?.name || '')
  const [house, setHouse] = useState(product?.house || '')
  const [subtitle, setSubtitle] = useState(product?.subtitle || 'Extrait de Parfum')
  const [category, setCategory] = useState<'middle-eastern' | 'french-niche' | 'designer' | 'extraits' | 'all'>(
    product?.category || 'middle-eastern'
  )
  const [classification, setClassification] = useState(
    product?.category === 'french-niche'
      ? 'French Niche'
      : product?.category === 'designer'
      ? 'Designer Haute'
      : product?.category === 'extraits'
      ? 'Beast-Mode Extraits'
      : 'Middle Eastern'
  )
  const [gender, setGender] = useState<'men' | 'women' | 'unisex'>(product?.gender || 'unisex')
  const [season, setSeason] = useState<'winter' | 'summer' | 'spring' | 'autumn'>(
    product?.season || 'winter'
  )
  const [occasions, setOccasions] = useState(product?.occasion || 'VIP Events, Date Night')
  const [badge, setBadge] = useState(product?.badge || 'Exclusive')
  const [longevity, setLongevity] = useState(product?.longevity || '16+ Hours (Extreme Beast)')
  const [sillage, setSillage] = useState(product?.sillage || 'Room-Filling 6ft Trail')
  const [complimentScore, setComplimentScore] = useState(product?.complimentScore || '9.8 / 10')
  const [origin, setOrigin] = useState(product?.origin || 'Dubai / Paris Direct Import')
  const [description, setDescription] = useState(product?.description || '')

  // Real Media Uploader, Multi-Image Photo Gallery & 3D/Video Links
  const initialGallery: ProductGalleryImage[] =
    product?.gallery && product.gallery.length > 0
      ? product.gallery
      : product?.image
      ? [{ url: product.image, alt: product.name || 'Perfume bottle', isCover: true }]
      : [{ url: '/images/products/nocturno.webp', alt: 'Fragrance cover bottle', isCover: true }]

  const [gallery, setGallery] = useState<ProductGalleryImage[]>(initialGallery)
  const [urlInput, setUrlInput] = useState('')
  const [altInput, setAltInput] = useState('')
  const [videoUrl, setVideoUrl] = useState(product?.videoUrl || '')
  const [model3dUrl, setModel3dUrl] = useState(product?.model3dUrl || '')
  const [mediaError, setMediaError] = useState<string | null>(null)
  const [mediaNotice, setMediaNotice] = useState<string | null>(null)
  const [isUploadingMedia, setIsUploadingMedia] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  // Separated Notes
  const [topNotes, setTopNotes] = useState((product?.topNotes || ['Bergamot', 'Cardamom']).join(', '))
  const [heartNotes, setHeartNotes] = useState((product?.heartNotes || ['Lavender', 'Pepper']).join(', '))
  const [baseNotes, setBaseNotes] = useState((product?.baseNotes || ['Amber', 'Vanilla', 'Oud']).join(', '))

  // Independent Variants Matrix
  const [variants, setVariants] = useState<ProductVariant[]>(
    product?.variants && product.variants.length > 0
      ? product.variants
      : [
          {
            id: 'v-100',
            sku: product ? `TSM-${product.id.substring(0, 3).toUpperCase()}-100` : 'TSM-NEW-100',
            volume_ml: 100,
            concentration: product?.concentration || '30% Extrait de Parfum',
            mrp: product?.originalPrice || 4800,
            price: product?.price || 4200,
            landed_cost: Math.round((product?.price || 4200) * 0.45),
            stock_on_hand: 25,
            stock_reserved: 0,
            stock_available: 25,
            weight_grams: 450,
            low_stock_threshold: 5,
            is_active: true,
          },
          {
            id: 'v-50',
            sku: product ? `TSM-${product.id.substring(0, 3).toUpperCase()}-50` : 'TSM-NEW-50',
            volume_ml: 50,
            concentration: product?.concentration || '30% Extrait de Parfum',
            mrp: Math.round((product?.originalPrice || 4800) * 0.65),
            price: Math.round((product?.price || 4200) * 0.65),
            landed_cost: Math.round((product?.price || 4200) * 0.3),
            stock_on_hand: 15,
            stock_reserved: 0,
            stock_available: 15,
            weight_grams: 280,
            low_stock_threshold: 5,
            is_active: true,
          },
        ]
  )

  const [rating, setRating] = useState<number>(product?.rating ?? 0)
  const [reviewsCount, setReviewsCount] = useState<number>(product?.reviewsCount ?? 0)

  // Sourcing & Batch records
  const [batchCode, setBatchCode] = useState(product?.batchCode || 'LOT-2026-DXB-04')
  const [importerName, setImporterName] = useState(
    product?.importerName || 'Luxsiva Scentura LLP (Direct Paris/Dubai Vault)'
  )
  const [purchaseDate, setPurchaseDate] = useState(product?.purchaseDate || '2026-06-15')
  const [stockReason, setStockReason] =
    useState<InventoryLedgerEntry['reason']>('SUPPLIER_RECEIPT')

  const initialStockMap = useRef<Record<string, number>>(
    Object.fromEntries((product?.variants || []).map((v) => [v.id, v.stock_on_hand]))
  )

  const [activeTab, setActiveTab] = useState<'info' | 'media' | 'variants' | 'notes' | 'sourcing'>('info')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const coverImage = gallery.find((g) => g.isCover)?.url || gallery[0]?.url || '/images/products/nocturno.webp'

  // Upload selected image files cleanly to Supabase Cloud Storage (with compressed WebP fallback)
  const processImageFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setMediaError(null)
    setMediaNotice(null)
    setIsUploadingMedia(true)

    let cloudCount = 0
    let fallbackCount = 0

    for (const file of Array.from(files)) {
      try {
        const res = await uploadAdminMedia(file, 'products')
        if (res.storage === 'supabase-storage') cloudCount += 1
        else fallbackCount += 1

        setGallery((prev) => [
          ...prev,
          {
            url: res.url,
            alt: altInput.trim() || file.name.replace(/\.[^/.]+$/, ''),
            isCover: prev.length === 0,
          },
        ])
      } catch (err: any) {
        setMediaError(err?.message || `Failed to upload "${file.name}".`)
      }
    }

    if (cloudCount > 0) {
      setMediaNotice(`${cloudCount} image(s) uploaded to Supabase Cloud Storage!`)
    } else if (fallbackCount > 0) {
      setMediaNotice(`${fallbackCount} image(s) optimized as WebP & added to gallery.`)
    }
    setIsUploadingMedia(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleAddGalleryUrl = () => {
    if (!urlInput.trim()) return
    setMediaError(null)
    setGallery((prev) => [
      ...prev,
      {
        url: urlInput.trim(),
        alt: altInput.trim() || `${name || 'Perfume'} angle ${prev.length + 1}`,
        isCover: prev.length === 0,
      },
    ])
    setUrlInput('')
    setAltInput('')
  }

  const handleSetCover = (idx: number) => {
    setGallery((prev) => prev.map((img, i) => ({ ...img, isCover: i === idx })))
  }

  const handleMoveImage = (idx: number, direction: -1 | 1) => {
    const target = idx + direction
    if (target < 0 || target >= gallery.length) return
    const next = [...gallery]
    const [moved] = next.splice(idx, 1)
    next.splice(target, 0, moved)
    setGallery(next)
  }

  const handleRemoveImage = (idx: number) => {
    setGallery((prev) => {
      const next = prev.filter((_, i) => i !== idx)
      if (next.length > 0 && !next.some((g) => g.isCover)) {
        next[0] = { ...next[0], isCover: true }
      }
      return next
    })
  }

  const handleUpdateAlt = (idx: number, alt: string) => {
    setGallery((prev) => prev.map((g, i) => (i === idx ? { ...g, alt } : g)))
  }

  const handleAddVariant = () => {
    const newVariant: ProductVariant = {
      id: `v-${Date.now()}`,
      sku: `TSM-${name.substring(0, 3).toUpperCase() || 'NEW'}-${Date.now().toString().slice(-3)}`,
      volume_ml: 10,
      concentration: 'Travel Atomizer',
      mrp: 1200,
      price: 950,
      landed_cost: 380,
      stock_on_hand: 30,
      stock_reserved: 0,
      stock_available: 30,
      weight_grams: 120,
      low_stock_threshold: 5,
      is_active: true,
    }
    setVariants([...variants, newVariant])
  }

  const handleUpdateVariant = (index: number, field: keyof ProductVariant, value: any) => {
    const updated = [...variants]
    updated[index] = { ...updated[index], [field]: value }
    if (field === 'stock_on_hand') {
      updated[index].stock_available = Math.max(0, Number(value) - updated[index].stock_reserved)
    }
    setVariants(updated)
  }

  const handleRemoveVariant = (index: number) => {
    if (variants.length <= 1) {
      alert('At least one product variant is required.')
      return
    }
    setVariants(variants.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (!name.trim()) {
      setErrorMsg('Product name is required.')
      setActiveTab('info')
      return
    }
    if (!house.trim()) {
      setErrorMsg('Brand / House is required.')
      setActiveTab('info')
      return
    }

    // Check duplicate SKUs within variants
    const skus = variants.map((v) => v.sku.trim().toUpperCase())
    if (new Set(skus).size !== skus.length) {
      setErrorMsg('Duplicate variant SKUs detected. Every bottle size requires a unique SKU.')
      setActiveTab('variants')
      return
    }

    setIsSubmitting(true)
    const primaryVariant = variants[0]

    const updatedProduct: Product = {
      id: product?.id || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      name: name.trim(),
      house: house.trim(),
      subtitle,
      category,
      gender,
      season,
      price: Number(primaryVariant.price) || 0,
      originalPrice: Number(primaryVariant.mrp) || undefined,
      size: `${primaryVariant.volume_ml}ML ${primaryVariant.concentration}`,
      notes: [...topNotes.split(',').slice(0, 2), ...baseNotes.split(',').slice(0, 1)]
        .map((s) => s.trim())
        .filter(Boolean),
      topNotes: topNotes.split(',').map((s) => s.trim()).filter(Boolean),
      heartNotes: heartNotes.split(',').map((s) => s.trim()).filter(Boolean),
      baseNotes: baseNotes.split(',').map((s) => s.trim()).filter(Boolean),
      longevity: longevity.trim() || '16+ Hours (Extreme Beast)',
      sillage: sillage.trim() || 'Room-Filling 6ft Trail',
      complimentScore: complimentScore.trim() || '9.8 / 10',
      occasion: occasions,
      concentration: primaryVariant.concentration,
      origin: origin.trim() || 'Dubai / Paris Direct Import',
      image: coverImage,
      gallery,
      videoUrl: videoUrl.trim() || undefined,
      model3dUrl: model3dUrl.trim() || undefined,
      variants,
      batchCode,
      importerName,
      purchaseDate,
      badge: badge || 'Exclusive',
      rating: Number.isFinite(Number(rating)) ? Math.min(5, Math.max(0, Number(rating))) : 0,
      reviewsCount: Number.isFinite(Number(reviewsCount)) ? Math.max(0, Math.round(Number(reviewsCount))) : 0,
      inStock: variants.some((v) => v.stock_available > 0 && v.is_active),
      description:
        description || `Handcrafted luxury perfume from ${house}. 100% full-size sealed bottle.`,
      reviews: product?.reviews || [],
    }

    const saved = await saveStoredProduct(updatedProduct)

    // Write immutable Stock Ledger rows for any variant stock changes
    const nowLabel =
      new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Kolkata',
      }) + ' IST'

    let latestLedger: InventoryLedgerEntry[] | null = null
    for (const v of variants) {
      const prevQty = initialStockMap.current[v.id] ?? (product ? v.stock_on_hand : 0)
      const delta = Number(v.stock_on_hand) - Number(prevQty)
      if (delta !== 0) {
        latestLedger = await addStoredLedgerEntry({
          id: `ldg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          variantSku: v.sku,
          productName: `${updatedProduct.name} (${v.volume_ml}ml)`,
          changeQty: delta,
          resultingBalance: Number(v.stock_on_hand),
          reason: stockReason,
          actor: 'Admin Catalog Edit',
          timestamp: nowLabel,
        })
      }
    }
    if (latestLedger && onLedgerUpdated) {
      onLedgerUpdated(latestLedger)
    }

    onSaved(saved)
    setIsSubmitting(false)
    onClose()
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
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#0E3231]">
              Catalog, Media Gallery & Inventory Matrix
            </span>
            <h3 className="text-lg font-bold text-slate-900">
              {product ? `Edit Fragrance: ${product.name}` : 'Add New Multi-Variant Fragrance'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex overflow-x-auto border-b border-slate-200 px-6 gap-2 bg-slate-50/40 text-xs font-bold shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('info')}
            className={`py-3 px-3 border-b-2 whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'info'
                ? 'border-[#0E3231] text-[#0E3231]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Basic Info & Taxonomy
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('media')}
            className={`py-3 px-3 border-b-2 whitespace-nowrap cursor-pointer transition-colors flex items-center gap-1.5 ${
              activeTab === 'media'
                ? 'border-[#0E3231] text-[#0E3231]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Media &amp; Gallery ({gallery.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('variants')}
            className={`py-3 px-3 border-b-2 whitespace-nowrap cursor-pointer transition-colors flex items-center gap-1.5 ${
              activeTab === 'variants'
                ? 'border-[#0E3231] text-[#0E3231]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Variant Matrix ({variants.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('notes')}
            className={`py-3 px-3 border-b-2 whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'notes'
                ? 'border-[#0E3231] text-[#0E3231]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Pyramid Notes
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sourcing')}
            className={`py-3 px-3 border-b-2 whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'sourcing'
                ? 'border-[#0E3231] text-[#0E3231]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Batch &amp; Sourcing
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* TAB 1: BASIC INFO */}
          {activeTab === 'info' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fragrance Title *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Nocturno Pour Homme Elixir"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">House / Brand *</label>
                  <input
                    type="text"
                    required
                    value={house}
                    onChange={(e) => setHouse(e.target.value)}
                    placeholder="e.g. Rayhaan, Lattafa, Parfums de Marly"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
                  />
                </div>
              </div>

              {/* Taxonomy */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Classification Taxonomy</label>
                  <select
                    value={classification}
                    onChange={(e) => {
                      const val = e.target.value
                      setClassification(val)
                      if (val === 'French Niche') setCategory('french-niche')
                      else if (val === 'Middle Eastern') setCategory('middle-eastern')
                      else if (val === 'Designer Haute') setCategory('designer')
                      else if (val === 'Beast-Mode Extraits') setCategory('extraits')
                      else setCategory('all')
                    }}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  >
                    <option value="Middle Eastern">Middle Eastern Oud & Extrait</option>
                    <option value="French Niche">French Niche & Parisian</option>
                    <option value="Designer Haute">Designer Haute Parfumerie</option>
                    <option value="Beast-Mode Extraits">Beast-Mode Extraits (30%+)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Gender Target</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  >
                    <option value="unisex">Unisex (Gender Neutral)</option>
                    <option value="men">Men / Pour Homme</option>
                    <option value="women">Women / Pour Femme</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Primary Season</label>
                  <select
                    value={season}
                    onChange={(e) => setSeason(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  >
                    <option value="winter">Winter / Cold Weather</option>
                    <option value="summer">Summer / High Heat</option>
                    <option value="spring">Spring / Fresh</option>
                    <option value="autumn">Autumn / Woody Spice</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Subtitle / Concentration Label</label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="Nocturnal Beast Elixir"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Occasion Recommendation</label>
                  <input
                    type="text"
                    value={occasions}
                    onChange={(e) => setOccasions(e.target.value)}
                    placeholder="Everyday, Work & Meetings, Date Night"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Merchandising Badge</label>
                  <input
                    type="text"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    placeholder="Bestseller, High Heat, Vault Drop"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
              </div>

              {/* Performance & Compliment Metrics (Synced Live to Storefront Cards & Product Detail) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-3.5 rounded-2xl bg-amber-50/40 border border-amber-200/80">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Longevity Rating</label>
                  <input
                    type="text"
                    value={longevity}
                    onChange={(e) => setLongevity(e.target.value)}
                    placeholder="e.g. 16+ Hours"
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Projection / Sillage</label>
                  <input
                    type="text"
                    value={sillage}
                    onChange={(e) => setSillage(e.target.value)}
                    placeholder="e.g. Room-Filling 6ft Trail"
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Compliment Score</label>
                  <input
                    type="text"
                    value={complimentScore}
                    onChange={(e) => setComplimentScore(e.target.value)}
                    placeholder="e.g. 9.8 / 10"
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Maison Origin</label>
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="e.g. Dubai, UAE"
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
                  />
                </div>
              </div>

              {/* Cover Quick Preview Strip */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={coverImage}
                    alt="Active Cover"
                    className="w-12 h-12 rounded-xl object-cover border border-slate-300 bg-white"
                  />
                  <div>
                    <span className="font-bold text-slate-900 block">
                      Active Cover &amp; {gallery.length} Gallery Asset{gallery.length !== 1 ? 's' : ''}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Upload photos, reorder angles, and attach 3D/Video showcase links in Media tab.
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('media')}
                  className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-[#0E3231] text-slate-800 font-bold cursor-pointer shrink-0"
                >
                  Open Media Uploader →
                </button>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Editorial Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Compelling sensory copy describing olfactory performance and note trail..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-900 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Initial / Displayed Rating (0–5)</label>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    step={0.1}
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
                  />
                  <span className="text-[10px] text-slate-400">
                    Defaults to 0 on new products until customer reviews are submitted.
                  </span>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Verified Reviews Count</label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={reviewsCount}
                    onChange={(e) => setReviewsCount(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: REAL MEDIA UPLOADER, MULTI-IMAGE GALLERY & 3D/VIDEO LINKS */}
          {activeTab === 'media' && (
            <div className="space-y-5">
              {mediaError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{mediaError}</span>
                </div>
              )}

              {mediaNotice && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{mediaNotice}</span>
                </div>
              )}

              {/* Drag & Drop File Uploader */}
              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setIsDragging(false)
                  processImageFiles(e.dataTransfer.files)
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`p-6 rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center text-center gap-2 ${
                  isDragging
                    ? 'border-[#0E3231] bg-emerald-50/60'
                    : 'border-slate-300 bg-slate-50 hover:border-slate-400 hover:bg-slate-100/60'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => processImageFiles(e.target.files)}
                  className="hidden"
                />
                <div className="w-11 h-11 rounded-full bg-white border border-slate-200 shadow-xs flex items-center justify-center text-[#0E3231]">
                  <Upload className={`w-5 h-5 ${isUploadingMedia ? 'animate-bounce' : ''}`} />
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-xs">
                    {isUploadingMedia
                      ? 'Optimizing & uploading images to cloud storage...'
                      : 'Click to upload images or drag & drop here'}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Supports multi-select JPEG, PNG, WebP (Max 6MB per image) · Stored in Supabase Cloud Storage
                  </p>
                </div>
              </div>

              {/* Or Add External Image URL + Alt Text */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                <div className="sm:col-span-6">
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                    Or Paste Image URL / Path
                  </label>
                  <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://... or /images/products/..."
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                    Alt Text (SEO)
                  </label>
                  <input
                    type="text"
                    value={altInput}
                    onChange={(e) => setAltInput(e.target.value)}
                    placeholder="Bottle front view with box"
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="button"
                    onClick={handleAddGalleryUrl}
                    className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer"
                  >
                    + Add URL
                  </button>
                </div>
              </div>

              {/* Multi-Image Photo Gallery Ordering & Cover Controls */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900">
                    Multi-Image Photo Gallery ({gallery.length})
                  </h4>
                  <span className="text-[11px] text-slate-500">
                    Reorder gallery angles, edit alt text, or mark primary cover photo
                  </span>
                </div>

                {gallery.length === 0 ? (
                  <div className="p-6 rounded-2xl border border-slate-200 text-center text-slate-400">
                    No gallery images yet. Upload or add an image above.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {gallery.map((item, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-2xl border flex items-center gap-3 ${
                          item.isCover
                            ? 'bg-amber-50/50 border-amber-300'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <img
                          src={item.url}
                          alt={item.alt || 'Gallery item'}
                          className="w-16 h-16 rounded-xl object-cover border border-slate-200 bg-slate-100 shrink-0"
                        />
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold text-slate-400">#{idx + 1}</span>
                            {item.isCover && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[9px] font-black uppercase">
                                Cover Image
                              </span>
                            )}
                          </div>
                          <input
                            type="text"
                            value={item.alt || ''}
                            onChange={(e) => handleUpdateAlt(idx, e.target.value)}
                            placeholder="Image alt text..."
                            className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] text-slate-800 outline-none"
                          />
                        </div>
                        <div className="flex flex-col gap-1 shrink-0">
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => handleMoveImage(idx, -1)}
                              disabled={idx === 0}
                              title="Move Up"
                              className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveImage(idx, 1)}
                              disabled={idx === gallery.length - 1}
                              title="Move Down"
                              className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => handleSetCover(idx)}
                              title="Set as Cover Image"
                              className={`p-1 rounded-md cursor-pointer ${
                                item.isCover
                                  ? 'bg-amber-200 text-amber-900'
                                  : 'bg-slate-100 hover:bg-amber-100 text-slate-500 hover:text-amber-800'
                              }`}
                            >
                              <Star className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(idx)}
                              title="Remove Image"
                              className="p-1 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Optional 3D Model & Video Showcase Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                <div>
                  <label className="font-bold text-slate-700 flex items-center gap-1.5 mb-1">
                    <Video className="w-3.5 h-3.5 text-[#0E3231]" />
                    <span>Product Showcase Video URL (Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="/videos/reel-seduction.mp4 or https://..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 flex items-center gap-1.5 mb-1">
                    <Box className="w-3.5 h-3.5 text-[#0E3231]" />
                    <span>Interactive 3D Bottle / GLB Link (Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={model3dUrl}
                    onChange={(e) => setModel3dUrl(e.target.value)}
                    placeholder="https://cdn.thescentmaverick.com/3d/bottle.glb"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: MULTI-VARIANT MATRIX */}
          {activeTab === 'variants' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="font-bold text-slate-900">Independent Bottle Size Variants</h4>
                  <p className="text-[11px] text-slate-500">
                    Each size possesses its own SKU, Selling Price, Landed Cost, Weight, and Audited Stock.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={stockReason}
                    onChange={(e) => setStockReason(e.target.value as InventoryLedgerEntry['reason'])}
                    title="Reason logged to Stock Ledger when quantities change"
                    className="bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-[11px] font-bold text-slate-700 outline-none"
                  >
                    <option value="SUPPLIER_RECEIPT">Log as: Restock</option>
                    <option value="MANUAL_SALE">Log as: Manual Sale</option>
                    <option value="DAMAGE_WRITEOFF">Log as: Damaged</option>
                    <option value="RETURN_RESTOCK">Log as: Returned</option>
                    <option value="MANUAL_ADJUSTMENT">Log as: Manual Audit</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleAddVariant}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Size Variant</span>
                  </button>
                </div>
              </div>

              <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
                {variants.map((v, i) => (
                  <div key={v.id} className="p-4 bg-slate-50/50 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 text-xs flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[10px]">
                          {i + 1}
                        </span>
                        Variant: {v.volume_ml}ML ({v.concentration})
                      </span>
                      {variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveVariant(i)}
                          className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-0.5">SKU (Unique)</label>
                        <input
                          type="text"
                          value={v.sku}
                          onChange={(e) => handleUpdateVariant(i, 'sku', e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-slate-800 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Volume (ML)</label>
                        <input
                          type="number"
                          value={v.volume_ml}
                          onChange={(e) => handleUpdateVariant(i, 'volume_ml', Number(e.target.value))}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Selling Price (₹)</label>
                        <input
                          type="number"
                          value={v.price}
                          onChange={(e) => handleUpdateVariant(i, 'price', Number(e.target.value))}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-0.5">MRP (₹)</label>
                        <input
                          type="number"
                          value={v.mrp}
                          onChange={(e) => handleUpdateVariant(i, 'mrp', Number(e.target.value))}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Landed Cost (₹)</label>
                        <input
                          type="number"
                          value={v.landed_cost}
                          onChange={(e) => handleUpdateVariant(i, 'landed_cost', Number(e.target.value))}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-0.5">On-Hand Stock</label>
                        <input
                          type="number"
                          value={v.stock_on_hand}
                          onChange={(e) => handleUpdateVariant(i, 'stock_on_hand', Number(e.target.value))}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-black text-slate-900 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Weight (g)</label>
                        <input
                          type="number"
                          value={v.weight_grams}
                          onChange={(e) => handleUpdateVariant(i, 'weight_grams', Number(e.target.value))}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Low-Stock Alert</label>
                        <input
                          type="number"
                          value={v.low_stock_threshold}
                          onChange={(e) => handleUpdateVariant(i, 'low_stock_threshold', Number(e.target.value))}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: OLFACTORY PYRAMID NOTES */}
          {activeTab === 'notes' && (
            <div className="space-y-4">
              <p className="text-[11px] text-slate-500">
                Configure separated top, heart and base accords for the olfactory radar and search filters.
              </p>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Top Accords (First 15-30 Minutes)
                </label>
                <input
                  type="text"
                  value={topNotes}
                  onChange={(e) => setTopNotes(e.target.value)}
                  placeholder="Calabrian Bergamot, Cardamom, French Lavender"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Heart / Middle Accords (Hours 1 - 4)
                </label>
                <input
                  type="text"
                  value={heartNotes}
                  onChange={(e) => setHeartNotes(e.target.value)}
                  placeholder="Black Pepper, Smoky Birch, Caramelized Woods"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Base Accords (Drydown, Hours 4 - 18+)
                </label>
                <input
                  type="text"
                  value={baseNotes}
                  onChange={(e) => setBaseNotes(e.target.value)}
                  placeholder="Rich Amber Resins, Madagascar Vanilla, Aged Patchouli"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                />
              </div>
            </div>
          )}

          {/* TAB 5: SOURCING & BATCH RECORDS */}
          {activeTab === 'sourcing' && (
            <div className="space-y-4">
              <p className="text-[11px] text-slate-500">
                Private procurement records visible strictly to verified admin staff.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Batch Code / Lot #</label>
                  <input
                    type="text"
                    value={batchCode}
                    onChange={(e) => setBatchCode(e.target.value)}
                    placeholder="LOT-2026-DXB-04"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Purchase / Receipt Date</label>
                  <input
                    type="date"
                    value={purchaseDate}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Authorized Importer / Distributor</label>
                <input
                  type="text"
                  value={importerName}
                  onChange={(e) => setImporterName(e.target.value)}
                  placeholder="Luxsiva Scentura LLP (Direct Paris/Dubai Vault)"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                />
              </div>
            </div>
          )}

          {/* Footer Submit */}
          <div className="pt-4 border-t border-slate-200 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 rounded-xl bg-[#0E3231] hover:bg-[#185553] text-[#F0E2C8] font-black cursor-pointer shadow-sm transition-colors"
            >
              {isSubmitting ? 'Saving Catalog...' : 'Save Product & Variants'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
