'use client'

import React, { useState } from 'react'
import { Crown, Plus, Trash2, Edit2, Star, CheckCircle2 } from 'lucide-react'
import {
  BrandPartner,
  saveStoredBrand,
  deleteStoredBrand,
} from '@/lib/services/storeService'
import ImageDropzoneField from '@/components/admin/ImageDropzoneField'

interface BrandsTabProps {
  brands: BrandPartner[]
  onBrandsUpdated: (list: BrandPartner[]) => void
}

export default function BrandsTab({ brands, onBrandsUpdated }: BrandsTabProps) {
  const [editingBrand, setEditingBrand] = useState<BrandPartner | null>(null)
  const [form, setForm] = useState<Partial<BrandPartner>>({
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
  })
  const [notice, setNotice] = useState<string | null>(null)

  const notify = (msg: string) => {
    setNotice(msg)
    setTimeout(() => setNotice(null), 3500)
  }

  const resetForm = () => {
    setEditingBrand(null)
    setForm({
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
    })
  }

  const handleEditClick = (brand: BrandPartner) => {
    setEditingBrand(brand)
    setForm({ ...brand })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name?.trim()) return
    const slugQuery = form.name.trim().toLowerCase().replace(/\s+/g, '+')
    const brandObj: BrandPartner = {
      id: editingBrand ? editingBrand.id : `br-${Date.now()}`,
      name: form.name.trim(),
      origin: form.origin?.trim() || 'Dubai · UAE',
      specialty: form.specialty?.trim() || 'Authentic Full-Size Luxury Extrait',
      link: form.link?.trim() || `/shop?q=${slugQuery}`,
      tier: (form.tier as BrandPartner['tier']) || 'Middle Eastern',
      logoUrl: form.logoUrl?.trim() || undefined,
      featured: !!form.featured,
      showInHeader: form.showInHeader !== false,
      showInHero: !!form.showInHero,
      active: form.active !== false,
    }
    const updated = await saveStoredBrand(brandObj)
    onBrandsUpdated(updated)
    notify(editingBrand ? `Updated "${brandObj.name}".` : `Added "${brandObj.name}" to storefront & header.`)
    resetForm()
  }

  const handleToggleFlag = async (
    brand: BrandPartner,
    field: 'featured' | 'showInHeader' | 'showInHero' | 'active'
  ) => {
    const updated = await saveStoredBrand({ ...brand, [field]: !brand[field] })
    onBrandsUpdated(updated)
    notify(`Updated "${brand.name}".`)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Remove this fragrance brand from header dropdown & Browse Brands?')) {
      const updated = await deleteStoredBrand(id)
      onBrandsUpdated(updated)
      if (editingBrand?.id === id) resetForm()
    }
  }

  return (
    <div className="space-y-6 text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Crown className="w-5 h-5 text-amber-600" />
            <span>Fragrance Houses &amp; Brands Manager ({brands.length})</span>
          </h2>
          <p className="text-xs text-slate-500">
            Upload brand logos, set origin country &amp; classification, toggle Featured status, and assign directly to the Header dropdown, Hero strip, and Browse Brands grid.
          </p>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Add / Edit Brand Card */}
      <form
        onSubmit={handleSubmit}
        className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            {editingBrand ? `Edit Brand: ${editingBrand.name}` : 'Add New Fragrance House / Brand'}
          </h3>
          {editingBrand && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Brand / House Name *</label>
            <input
              type="text"
              required
              value={form.name || ''}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Initio Parfums Prives"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Origin / Country *</label>
            <input
              type="text"
              value={form.origin || ''}
              onChange={(e) => setForm({ ...form, origin: e.target.value })}
              placeholder="Dubai · UAE or Paris · France"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Classification</label>
            <select
              value={form.tier || 'Middle Eastern'}
              onChange={(e) => setForm({ ...form, tier: e.target.value as BrandPartner['tier'] })}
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
              value={form.link || ''}
              onChange={(e) => setForm({ ...form, link: e.target.value })}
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
                value={form.specialty || ''}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                placeholder="Rare Aged Cambodian Agarwood & Royal Amber"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="rounded text-amber-600"
                />
                <span>Featured Brand Highlight</span>
              </label>
              <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showInHeader !== false}
                  onChange={(e) => setForm({ ...form, showInHeader: e.target.checked })}
                  className="rounded text-[#0E3231]"
                />
                <span>Show in Header Nav Dropdown</span>
              </label>
              <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!form.showInHero}
                  onChange={(e) => setForm({ ...form, showInHero: e.target.checked })}
                  className="rounded text-[#0E3231]"
                />
                <span>Show in Hero Strip</span>
              </label>
            </div>
          </div>

          <ImageDropzoneField
            label="Brand Crest / Logo (Optional)"
            folder="cms"
            value={form.logoUrl || ''}
            onChange={(url) => setForm({ ...form, logoUrl: url })}
            placeholder="https://... or upload logo PNG/WebP"
          />
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#0E3231] hover:bg-[#174E4C] text-[#F0E2C8] font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4 text-[#C8AD77]" />
            <span>{editingBrand ? 'Save Brand Changes' : 'Add Brand to Storefront'}</span>
          </button>
        </div>
      </form>

      {/* Brands Registry Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-700 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Brand &amp; Logo</th>
                <th className="py-3 px-4">Origin / Classification</th>
                <th className="py-3 px-4">Featured</th>
                <th className="py-3 px-4">Header Nav</th>
                <th className="py-3 px-4">Hero Strip</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {brands.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      {b.logoUrl ? (
                        <img
                          src={b.logoUrl}
                          alt={b.name}
                          className="w-9 h-9 rounded-lg object-contain border border-slate-200 bg-slate-50 p-1 shrink-0"
                        />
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
                      onClick={() => handleToggleFlag(b, 'showInHero')}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase cursor-pointer border ${
                        b.showInHero
                          ? 'bg-blue-100 text-blue-800 border-blue-300'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {b.showInHero ? 'In Hero ✓' : 'Hidden'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEditClick(b)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                        title="Edit Brand"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(b.id)}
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
    </div>
  )
}
