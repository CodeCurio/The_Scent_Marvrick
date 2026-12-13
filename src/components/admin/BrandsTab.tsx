'use client'

import React, { useState } from 'react'
import { Crown, Plus, Trash2, Edit2, Star, CheckCircle2, X, Search, AlertCircle, RefreshCw } from 'lucide-react'
import {
  BrandPartner,
  saveStoredBrand,
  deleteStoredBrand,
  resetStoredBrandsToOfficial,
  getDatabaseSyncReport,
} from '@/lib/services/storeService'
import ImageDropzoneField from '@/components/admin/ImageDropzoneField'

interface BrandsTabProps {
  brands: BrandPartner[]
  onBrandsUpdated: (list: BrandPartner[]) => void
}

const EMPTY_FORM: Partial<BrandPartner> = {
  name: '',
  origin: 'Dubai · UAE',
  specialty: '',
  link: '',
  tier: 'Middle Eastern',
  logoUrl: '',
  featured: false,
  showInHeader: true,
  showInHero: true,
  active: true,
}

export default function BrandsTab({ brands, onBrandsUpdated }: BrandsTabProps) {
  const [addForm, setAddForm] = useState<Partial<BrandPartner>>(EMPTY_FORM)
  const [editingBrand, setEditingBrand] = useState<BrandPartner | null>(null)
  const [editForm, setEditForm] = useState<Partial<BrandPartner>>(EMPTY_FORM)
  const [searchQuery, setSearchQuery] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [notice, setNotice] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null)

  const notify = (text: string, type: 'ok' | 'warn' = 'ok') => {
    setNotice({ type, text })
    setTimeout(() => setNotice(null), 4000)
  }

  const reportBrandSaveResult = (successMsg: string) => {
    const sync = getDatabaseSyncReport().find((s) => s.table === 'brand_partners')
    if (sync && !sync.ok && sync.error) {
      notify(`${successMsg} (Saved locally — Supabase warning: ${sync.error})`, 'warn')
    } else {
      notify(successMsg, 'ok')
    }
  }

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!addForm.name?.trim()) return
    setIsSaving(true)
    const slugQuery = addForm.name.trim().toLowerCase().replace(/\s+/g, '+')
    const brandObj: BrandPartner = {
      id: `br-${Date.now()}`,
      name: addForm.name.trim(),
      origin: addForm.origin?.trim() || 'Dubai · UAE',
      specialty: addForm.specialty?.trim() || 'Authentic Full-Size Luxury Extrait',
      link: addForm.link?.trim() || `/shop?q=${slugQuery}`,
      tier: (addForm.tier as BrandPartner['tier']) || 'Middle Eastern',
      logoUrl: addForm.logoUrl?.trim() || undefined,
      featured: !!addForm.featured,
      showInHeader: addForm.showInHeader !== false,
      showInHero: !!addForm.showInHero,
      active: addForm.active !== false,
    }
    const updated = await saveStoredBrand(brandObj)
    onBrandsUpdated(updated)
    setIsSaving(false)
    setAddForm(EMPTY_FORM)
    reportBrandSaveResult(`Added "${brandObj.name}" to storefront & header.`)
  }

  const handleOpenEdit = (brand: BrandPartner) => {
    setEditingBrand(brand)
    setEditForm({ ...brand })
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingBrand || !editForm.name?.trim()) return
    setIsSaving(true)
    const slugQuery = editForm.name.trim().toLowerCase().replace(/\s+/g, '+')
    const updatedBrand: BrandPartner = {
      id: editingBrand.id,
      name: editForm.name.trim(),
      origin: editForm.origin?.trim() || 'Dubai · UAE',
      specialty: editForm.specialty?.trim() || 'Authentic Full-Size Luxury Extrait',
      link: editForm.link?.trim() || `/shop?q=${slugQuery}`,
      tier: (editForm.tier as BrandPartner['tier']) || 'Middle Eastern',
      logoUrl: editForm.logoUrl?.trim() || undefined,
      featured: !!editForm.featured,
      showInHeader: editForm.showInHeader !== false,
      showInHero: !!editForm.showInHero,
      active: editForm.active !== false,
    }
    const updated = await saveStoredBrand(updatedBrand)
    onBrandsUpdated(updated)
    setIsSaving(false)
    setEditingBrand(null)
    reportBrandSaveResult(`Updated "${updatedBrand.name}" cleanly.`)
  }

  const handleToggleFlag = async (
    brand: BrandPartner,
    field: 'featured' | 'showInHeader' | 'active'
  ) => {
    const updated = await saveStoredBrand({ ...brand, [field]: !brand[field] })
    onBrandsUpdated(updated)
    reportBrandSaveResult(`Updated "${brand.name}".`)
  }

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Remove "${name}" from header dropdown & Browse Brands?`)) {
      const updated = await deleteStoredBrand(id)
      onBrandsUpdated(updated)
      if (editingBrand?.id === id) setEditingBrand(null)
      reportBrandSaveResult(`Removed "${name}".`)
    }
  }

  const handleSyncOfficialBrands = async () => {
    if (
      !confirm(
        'Replace existing brand partners with the 10 curated Official Houses & verified logos (Ahmed Al Maghribi, Afnan, Rayhaan, Armaf, Lattafa, Rasasi, Parfums de Marly, Christian Dior, Giorgio Armani, Paco Rabanne)?'
      )
    ) {
      return
    }
    setIsSaving(true)
    const updated = await resetStoredBrandsToOfficial()
    onBrandsUpdated(updated)
    setIsSaving(false)
    setEditingBrand(null)
    reportBrandSaveResult('Replaced brands with Official 10 Fragrance Houses & verified logos.')
  }

  const filteredBrands = brands.filter((b) => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return true
    return (
      b.name.toLowerCase().includes(q) ||
      b.origin.toLowerCase().includes(q) ||
      b.tier.toLowerCase().includes(q) ||
      b.specialty.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-6 text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Crown className="w-5 h-5 text-amber-600" />
            <span>Fragrance Houses &amp; Brands Manager ({brands.length})</span>
          </h2>
          <p className="text-xs text-slate-500">
            Upload brand logos, edit existing houses, toggle Featured status, Header dropdown visibility, and Active storefront listing.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSyncOfficialBrands}
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300/80 text-amber-950 font-bold text-xs transition-colors shrink-0 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSaving ? 'animate-spin' : ''}`} />
          <span>Sync Official Houses &amp; Logos</span>
        </button>
      </div>

      {notice && (
        <div
          className={`p-3 rounded-xl border font-semibold flex items-center gap-2 ${
            notice.type === 'warn'
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {notice.type === 'warn' ? (
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Add New Brand Card */}
      <form
        onSubmit={handleCreateSubmit}
        className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4"
      >
        <h3 className="text-sm font-bold text-slate-900">Add New Fragrance House / Brand</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Brand / House Name *</label>
            <input
              type="text"
              required
              value={addForm.name || ''}
              onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
              placeholder="e.g. Initio Parfums Prives"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Origin / Country *</label>
            <input
              type="text"
              value={addForm.origin || ''}
              onChange={(e) => setAddForm({ ...addForm, origin: e.target.value })}
              placeholder="Dubai · UAE or Paris · France"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Classification</label>
            <select
              value={addForm.tier || 'Middle Eastern'}
              onChange={(e) => setAddForm({ ...addForm, tier: e.target.value as BrandPartner['tier'] })}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
            >
              <option value="Middle Eastern">Middle Eastern</option>
              <option value="French">French</option>
              <option value="Niche">Niche</option>
              <option value="Designer">Designer</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Storefront Route Link</label>
            <input
              type="text"
              value={addForm.link || ''}
              onChange={(e) => setAddForm({ ...addForm, link: e.target.value })}
              placeholder="/shop?q=lattafa (auto if blank)"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <div className="space-y-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Signature Specialty / Blurb</label>
              <input
                type="text"
                value={addForm.specialty || ''}
                onChange={(e) => setAddForm({ ...addForm, specialty: e.target.value })}
                placeholder="Rare Aged Cambodian Agarwood & Royal Amber"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!addForm.featured}
                  onChange={(e) => setAddForm({ ...addForm, featured: e.target.checked })}
                  className="rounded text-amber-600"
                />
                <span>Featured Brand Highlight</span>
              </label>
              <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={addForm.showInHeader !== false}
                  onChange={(e) => setAddForm({ ...addForm, showInHeader: e.target.checked })}
                  className="rounded text-[#0E3231]"
                />
                <span>Show in Header Nav Dropdown</span>
              </label>
              <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={addForm.active !== false}
                  onChange={(e) => setAddForm({ ...addForm, active: e.target.checked })}
                  className="rounded text-emerald-700"
                />
                <span>Active on Storefront</span>
              </label>
            </div>
          </div>

          <ImageDropzoneField
            label="Brand Crest / Logo (Optional)"
            folder="cms"
            value={addForm.logoUrl || ''}
            onChange={(url) => setAddForm({ ...addForm, logoUrl: url })}
            placeholder="https://... or upload logo PNG/WebP"
          />
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2.5 rounded-xl bg-[#0E3231] hover:bg-[#174E4C] text-[#F0E2C8] font-bold flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
          >
            <Plus className="w-4 h-4 text-[#C8AD77]" />
            <span>{isSaving ? 'Saving...' : 'Add Brand to Storefront'}</span>
          </button>
        </div>
      </form>

      {/* Brands Registry Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
          <span className="font-bold text-slate-800 text-xs">
            Existing Fragrance Houses ({filteredBrands.length})
          </span>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter brands..."
              className="w-full bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-900 outline-none focus:border-[#0E3231]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-700 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Brand &amp; Logo</th>
                <th className="py-3 px-4">Origin / Classification</th>
                <th className="py-3 px-4">Featured</th>
                <th className="py-3 px-4">Header Nav</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBrands.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      {b.logoUrl ? (
                        <div className="w-14 h-9 rounded-lg border border-slate-200 bg-[#FAF8F4] px-1.5 py-1 flex items-center justify-center shrink-0">
                          <img
                            src={b.logoUrl}
                            alt={b.name}
                            className="max-h-full max-w-full object-contain mix-blend-multiply"
                          />
                        </div>
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-[#0E3231] text-[#F0E2C8] font-bold flex items-center justify-center shrink-0">
                          {b.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <span className="font-bold text-slate-900 block">{b.name}</span>
                        <span className="text-[10px] text-slate-500 line-clamp-1">
                          {b.specialty}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono block">
                          {b.link}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-slate-800 block">{b.origin}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px] inline-block mt-0.5">
                      {b.tier}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => handleToggleFlag(b, 'featured')}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase cursor-pointer border inline-flex items-center gap-1 ${
                        b.featured
                          ? 'bg-amber-100 text-amber-900 border-amber-300'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      <Star className={`w-3 h-3 ${b.featured ? 'fill-current' : ''}`} />
                      {b.featured ? 'Featured' : 'Standard'}
                    </button>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => handleToggleFlag(b, 'showInHeader')}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase cursor-pointer border ${
                        b.showInHeader
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {b.showInHeader ? 'In Header ✓' : 'Hidden'}
                    </button>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => handleToggleFlag(b, 'active')}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase cursor-pointer border ${
                        b.active !== false
                          ? 'bg-slate-900 text-[#F0E2C8] border-slate-900'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {b.active !== false ? 'Active ✓' : 'Paused'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(b)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer transition-colors"
                        title="Edit Brand"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(b.id, b.name)}
                        className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                        title="Delete Brand"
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

      {/* Focused Edit Brand Modal (opens immediately in center viewport) */}
      {editingBrand && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setEditingBrand(null)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-700">
                  Update Existing Brand Partner
                </span>
                <h3 className="text-base font-bold text-slate-900">
                  Edit Brand: {editingBrand.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingBrand(null)}
                className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Brand / House Name *</label>
                  <input
                    type="text"
                    required
                    value={editForm.name || ''}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Origin / Country *</label>
                  <input
                    type="text"
                    required
                    value={editForm.origin || ''}
                    onChange={(e) => setEditForm({ ...editForm, origin: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Classification</label>
                  <select
                    value={editForm.tier || 'Middle Eastern'}
                    onChange={(e) =>
                      setEditForm({ ...editForm, tier: e.target.value as BrandPartner['tier'] })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  >
                    <option value="Middle Eastern">Middle Eastern</option>
                    <option value="French">French</option>
                    <option value="Niche">Niche</option>
                    <option value="Designer">Designer</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Storefront Route Link</label>
                  <input
                    type="text"
                    value={editForm.link || ''}
                    onChange={(e) => setEditForm({ ...editForm, link: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Signature Specialty / Blurb</label>
                <input
                  type="text"
                  value={editForm.specialty || ''}
                  onChange={(e) => setEditForm({ ...editForm, specialty: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
                />
              </div>

              <ImageDropzoneField
                label="Brand Crest / Logo (Optional)"
                folder="cms"
                value={editForm.logoUrl || ''}
                onChange={(url) => setEditForm({ ...editForm, logoUrl: url })}
                placeholder="https://... or upload logo PNG/WebP"
              />

              <div className="flex flex-wrap items-center gap-5 pt-2 border-t border-slate-100">
                <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!editForm.featured}
                    onChange={(e) => setEditForm({ ...editForm, featured: e.target.checked })}
                    className="rounded text-amber-600"
                  />
                  <span>Featured Highlight</span>
                </label>
                <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.showInHeader !== false}
                    onChange={(e) => setEditForm({ ...editForm, showInHeader: e.target.checked })}
                    className="rounded text-[#0E3231]"
                  />
                  <span>Show in Header Nav</span>
                </label>
                <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.active !== false}
                    onChange={(e) => setEditForm({ ...editForm, active: e.target.checked })}
                    className="rounded text-emerald-700"
                  />
                  <span>Active on Storefront</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingBrand(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-[#0E3231] hover:bg-[#174E4C] text-[#F0E2C8] font-bold cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {isSaving ? 'Saving Changes...' : 'Save Brand Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
