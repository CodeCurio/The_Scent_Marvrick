'use client'

import React, { useState } from 'react'
import { X, Plus, Trash2, Layers, AlertCircle, Sparkles, Image as ImageIcon } from 'lucide-react'
import { Product, formatINR } from '@/data/fragrances'
import { ProductVariant, saveStoredProduct } from '@/lib/services/storeService'

interface ProductVariantModalProps {
  product: Product | null
  onClose: () => void
  onSaved: (updatedList: Product[]) => void
}

export default function ProductVariantModal({
  product,
  onClose,
  onSaved,
}: ProductVariantModalProps) {
  // Form state
  const [name, setName] = useState(product?.name || '')
  const [house, setHouse] = useState(product?.house || '')
  const [subtitle, setSubtitle] = useState(product?.subtitle || 'Extrait de Parfum')
  const [category, setCategory] = useState<'middle-eastern' | 'french-niche' | 'designer' | 'extraits' | 'all'>(
    product?.category || 'middle-eastern'
  )
  const [classification, setClassification] = useState(
    product?.category === 'french-niche' ? 'French Niche' : product?.category === 'designer' ? 'Designer Haute' : product?.category === 'extraits' ? 'Beast-Mode Extraits' : 'Middle Eastern'
  )
  const [gender, setGender] = useState<'men' | 'women' | 'unisex'>('unisex')
  const [season, setSeason] = useState<'winter' | 'summer' | 'spring' | 'autumn'>(
    product?.season || 'winter'
  )
  const [occasions, setOccasions] = useState(product?.occasion || 'VIP Events, Date Night')
  const [badge, setBadge] = useState(product?.badge || 'Exclusive')
  const [image, setImage] = useState(product?.image || '/images/products/nocturno.webp')
  const [description, setDescription] = useState(product?.description || '')

  // Separated Notes
  const [topNotes, setTopNotes] = useState((product?.topNotes || ['Bergamot', 'Cardamom']).join(', '))
  const [heartNotes, setHeartNotes] = useState((product?.heartNotes || ['Lavender', 'Pepper']).join(', '))
  const [baseNotes, setBaseNotes] = useState((product?.baseNotes || ['Amber', 'Vanilla', 'Oud']).join(', '))

  // Independent Variants Matrix
  const [variants, setVariants] = useState<ProductVariant[]>([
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
  ])

  // Sourcing & Batch records
  const [batchCode, setBatchCode] = useState('LOT-2026-DXB-04')
  const [importerName, setImporterName] = useState('Luxsiva Scentura LLP (Direct Paris/Dubai Vault)')
  const [purchaseDate, setPurchaseDate] = useState('2026-06-15')

  const [activeTab, setActiveTab] = useState<'info' | 'variants' | 'notes' | 'sourcing'>('info')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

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
      updated[index].stock_available = Number(value) - updated[index].stock_reserved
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
      return
    }
    if (!house.trim()) {
      setErrorMsg('Brand / House is required.')
      return
    }

    setIsSubmitting(true)

    // Primary variant drives default storefront card price
    const primaryVariant = variants[0]

    const updatedProduct: Product = {
      id: product?.id || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      name,
      house,
      subtitle,
      category,
      season,
      price: primaryVariant.price,
      originalPrice: primaryVariant.mrp,
      size: `${primaryVariant.volume_ml}ML ${primaryVariant.concentration}`,
      notes: [...topNotes.split(',').slice(0, 2), ...baseNotes.split(',').slice(0, 1)].map(s => s.trim()),
      topNotes: topNotes.split(',').map(s => s.trim()).filter(Boolean),
      heartNotes: heartNotes.split(',').map(s => s.trim()).filter(Boolean),
      baseNotes: baseNotes.split(',').map(s => s.trim()).filter(Boolean),
      longevity: product?.longevity || '14+ Hours (Beast Mode)',
      sillage: product?.sillage || 'Heavy 6ft Projection',
      occasion: occasions,
      concentration: primaryVariant.concentration,
      origin: product?.origin || 'Dubai / Paris Direct Import',
      image: image || '/images/products/nocturno.webp',
      badge: badge || 'Exclusive',
      rating: product?.rating || 4.9,
      reviewsCount: product?.reviewsCount || 128,
      inStock: variants.some(v => v.stock_available > 0),
      description: description || `Handcrafted luxury perfume from ${house}. 100% full-size sealed bottle.`,
      reviews: product?.reviews || [],
    }

    const saved = await saveStoredProduct(updatedProduct)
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
        className="bg-white rounded-3xl w-full max-w-3xl border border-slate-200 relative shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#0E3231]">
              Catalog & Inventory Matrix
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
        <div className="flex border-b border-slate-200 px-6 gap-2 bg-slate-50/40 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('info')}
            className={`py-3 px-3 border-b-2 cursor-pointer transition-colors ${
              activeTab === 'info'
                ? 'border-[#0E3231] text-[#0E3231]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Basic Info & Taxonomy
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('variants')}
            className={`py-3 px-3 border-b-2 cursor-pointer transition-colors flex items-center gap-1.5 ${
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
            className={`py-3 px-3 border-b-2 cursor-pointer transition-colors ${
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
            className={`py-3 px-3 border-b-2 cursor-pointer transition-colors ${
              activeTab === 'sourcing'
                ? 'border-[#0E3231] text-[#0E3231]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Batch & Sourcing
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

              {/* Real Taxonomy: Separate Middle Eastern, French Niche, Designer */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Classification Taxonomy</label>
                  <select
                    value={classification}
                    onChange={(e) => {
                      setClassification(e.target.value)
                      if (e.target.value === 'French Niche') setCategory('french-niche')
                      else if (e.target.value === 'Middle Eastern') setCategory('middle-eastern')
                      else setCategory('all')
                    }}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  >
                    <option value="Middle Eastern">Middle Eastern Oud & Extrait</option>
                    <option value="French Niche">French Niche & Parisian</option>
                    <option value="Designer Haute">Designer Haute Parfumerie</option>
                    <option value="Private Reserve">Private Vault Reserve</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Gender</label>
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                    placeholder="Bestseller, High Heat, Limited Vault Drop"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Cover Image URL / Path</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="/images/products/nocturno.webp or https://..."
                    className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                  {image && (
                    <img
                      src={image}
                      alt="Preview"
                      className="w-9 h-9 rounded-lg object-cover border border-slate-300"
                    />
                  )}
                </div>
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
            </div>
          )}

          {/* TAB 2: MULTI-VARIANT MATRIX */}
          {activeTab === 'variants' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900">Independent Bottle Size Variants</h4>
                  <p className="text-[11px] text-slate-500">
                    Each size possesses its own SKU, Selling Price, Landed Cost, and Stock Quantity.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddVariant}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Size Variant</span>
                </button>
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

          {/* TAB 3: OLFACTORY PYRAMID NOTES */}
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

          {/* TAB 4: SOURCING & BATCH RECORDS */}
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
