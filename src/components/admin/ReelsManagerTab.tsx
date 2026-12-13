'use client'

import React, { useRef, useState } from 'react'
import {
  Video,
  Plus,
  Trash2,
  Edit2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Upload,
  Link2,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
} from 'lucide-react'
import { Product, PRODUCTS, formatINR } from '@/data/fragrances'
import {
  StorefrontReel,
  saveStoredReel,
  deleteStoredReel,
} from '@/lib/services/storeService'
import { uploadAdminVideo } from '@/lib/services/mediaUploadService'
import ImageDropzoneField from '@/components/admin/ImageDropzoneField'

interface ReelsManagerTabProps {
  reels: StorefrontReel[]
  products?: Product[]
  onReelsUpdated: (updated: StorefrontReel[]) => void
}

export default function ReelsManagerTab({
  reels,
  products = PRODUCTS,
  onReelsUpdated,
}: ReelsManagerTabProps) {
  const videoInputRef = useRef<HTMLInputElement | null>(null)
  const [editingReel, setEditingReel] = useState<StorefrontReel | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [isUploadingVideo, setIsUploadingVideo] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const [form, setForm] = useState<Partial<StorefrontReel>>({
    caption: '',
    handle: '@thescentmaverick',
    views: '42.5k',
    videoUrl: '',
    embedUrl: '',
    thumbnailUrl: '/images/products/nocturno.webp',
    linkedProductId: products[0]?.id || 'nocturno-elixir',
    linkedSku: products[0]?.variants?.[0]?.sku || 'TSM-NOC-100',
    displayOrder: reels.length + 1,
    active: true,
  })

  const notify = (msg: string) => {
    setNotice(msg)
    setTimeout(() => setNotice(null), 3500)
  }

  const openCreateForm = () => {
    setEditingReel(null)
    setErrorMsg(null)
    setForm({
      caption: '',
      handle: '@thescentmaverick',
      views: '10.0k',
      videoUrl: '',
      embedUrl: '',
      thumbnailUrl: products[0]?.image || '/images/products/nocturno.webp',
      linkedProductId: products[0]?.id || '',
      linkedSku: products[0]?.variants?.[0]?.sku || '',
      displayOrder: reels.length + 1,
      active: true,
    })
    setShowForm(true)
  }

  const openEditForm = (reel: StorefrontReel) => {
    setEditingReel(reel)
    setErrorMsg(null)
    setForm({ ...reel })
    setShowForm(true)
  }

  const handleVideoFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setErrorMsg(null)
    setIsUploadingVideo(true)
    try {
      const res = await uploadAdminVideo(files[0])
      setForm((prev) => ({ ...prev, videoUrl: res.url, embedUrl: '' }))
      notify(
        res.storage === 'supabase-storage'
          ? 'Video uploaded to Supabase Cloud Storage!'
          : 'Video optimized & ready!'
      )
    } catch (err: any) {
      setErrorMsg(err?.message || 'Video upload failed.')
    } finally {
      setIsUploadingVideo(false)
      if (videoInputRef.current) videoInputRef.current.value = ''
    }
  }

  const handleSelectLinkedProduct = (prodId: string) => {
    const prod = products.find((p) => p.id === prodId)
    setForm((prev) => ({
      ...prev,
      linkedProductId: prodId,
      linkedSku:
        prod?.variants?.[0]?.sku ||
        (prod ? `TSM-${prod.id.slice(0, 6).toUpperCase()}-100` : prev.linkedSku),
      thumbnailUrl: prev.thumbnailUrl || prod?.image || '/images/products/nocturno.webp',
    }))
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    if (!form.caption?.trim()) {
      setErrorMsg('Title / Caption is required.')
      return
    }
    if (!form.videoUrl?.trim() && !form.embedUrl?.trim()) {
      setErrorMsg('Upload an MP4/WebM video OR paste an Instagram/YouTube Reel embed URL.')
      return
    }

    const reelObj: StorefrontReel = {
      id: editingReel ? editingReel.id : `reel-${Date.now()}`,
      caption: form.caption.trim(),
      handle: form.handle?.trim() || '@thescentmaverick',
      views: form.views?.trim() || '12.4k',
      videoUrl: form.videoUrl?.trim() || '',
      embedUrl: form.embedUrl?.trim() || undefined,
      thumbnailUrl: form.thumbnailUrl?.trim() || '/images/products/nocturno.webp',
      linkedProductId: form.linkedProductId || undefined,
      linkedSku: form.linkedSku?.trim() || undefined,
      displayOrder: Number(form.displayOrder) || reels.length + 1,
      active: form.active !== false,
    }

    const updated = await saveStoredReel(reelObj)
    onReelsUpdated(updated)
    setShowForm(false)
    setEditingReel(null)
    notify(editingReel ? `Updated "${reelObj.caption}".` : 'Added new showcase reel to storefront!')
  }

  const handleToggleActive = async (reel: StorefrontReel) => {
    const updated = await saveStoredReel({ ...reel, active: !reel.active })
    onReelsUpdated(updated)
    notify(`Reel marked as ${!reel.active ? 'Active' : 'Hidden'}.`)
  }

  const handleChangeOrder = async (reel: StorefrontReel, delta: -1 | 1) => {
    const updated = await saveStoredReel({
      ...reel,
      displayOrder: Math.max(1, (reel.displayOrder || 1) + delta),
    })
    onReelsUpdated(updated)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Delete this Reel from the Wear-Tests section?')) {
      const updated = await deleteStoredReel(id)
      onReelsUpdated(updated)
      notify('Reel removed.')
    }
  }

  const sortedReels = [...reels].sort((a, b) => (a.displayOrder || 99) - (b.displayOrder || 99))

  return (
    <div className="space-y-6 text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Video className="w-5 h-5 text-[#0E3231]" />
            <span>Reels &amp; Video Manager ({reels.length})</span>
          </h2>
          <p className="text-xs text-slate-500">
            Upload MP4/WebM clips or embed Instagram/YouTube Reels, link product SKUs for 1-click checkout, set thumbnails, and control display order.
          </p>
        </div>

        <button
          type="button"
          onClick={showForm ? () => setShowForm(false) : openCreateForm}
          className="px-4 py-2 rounded-xl bg-[#0E3231] hover:bg-[#174E4C] text-[#F0E2C8] font-bold flex items-center gap-1.5 cursor-pointer shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? 'Close Editor' : 'Add Reel / Video'}</span>
        </button>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Add / Edit Reel Form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              {editingReel ? `Edit Reel: ${editingReel.caption}` : 'Create Storefront Video / Reel'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Title/Caption, Handle, Views, Display Order & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-2">
              <label className="font-bold text-slate-700 block mb-1">Title / Caption *</label>
              <input
                type="text"
                required
                value={form.caption || ''}
                onChange={(e) => setForm({ ...form, caption: e.target.value })}
                placeholder="e.g. 24-Hour High-Heat Dubai Oud Wear Test"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Display Order</label>
              <input
                type="number"
                min={1}
                value={form.displayOrder ?? 1}
                onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-900 outline-none"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Visibility</label>
              <button
                type="button"
                onClick={() => setForm({ ...form, active: form.active === false })}
                className={`w-full py-2 px-3 rounded-xl font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                  form.active !== false
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : 'bg-slate-100 border-slate-300 text-slate-600'
                }`}
              >
                {form.active !== false ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                <span>{form.active !== false ? 'Active (Visible)' : 'Hidden'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Reviewer Handle</label>
              <input
                type="text"
                value={form.handle || ''}
                onChange={(e) => setForm({ ...form, handle: e.target.value })}
                placeholder="@thescentmaverick"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Views Display</label>
              <input
                type="text"
                value={form.views || ''}
                onChange={(e) => setForm({ ...form, views: e.target.value })}
                placeholder="142.8k"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Linked Product (Buy Direct)
              </label>
              <select
                value={form.linkedProductId || ''}
                onChange={(e) => handleSelectLinkedProduct(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-semibold outline-none"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatINR(p.price)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Linked Product SKU</label>
              <input
                type="text"
                value={form.linkedSku || ''}
                onChange={(e) => setForm({ ...form, linkedSku: e.target.value })}
                placeholder="TSM-NOC-100"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-slate-900 outline-none"
              />
            </div>
          </div>

          {/* Video Upload (MP4/WebM) + Embed URL + Thumbnail Image */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2 border-t border-slate-100">
            <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <label className="font-bold text-slate-900 flex items-center gap-1.5">
                <Upload className="w-4 h-4 text-[#0E3231]" />
                <span>Video Upload (MP4 / WebM) or Reel Embed URL</span>
              </label>

              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/webm"
                onChange={(e) => handleVideoFileSelect(e.target.files)}
                className="hidden"
              />
              <button
                type="button"
                disabled={isUploadingVideo}
                onClick={() => videoInputRef.current?.click()}
                className="w-full py-2.5 px-3 rounded-xl bg-white border-2 border-dashed border-slate-300 hover:border-[#0E3231] text-slate-800 font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload className={`w-4 h-4 ${isUploadingVideo ? 'animate-bounce' : ''}`} />
                <span>
                  {isUploadingVideo
                    ? 'Uploading video to Supabase Storage...'
                    : 'Upload MP4 / WebM Video Clip (Max 30MB)'}
                </span>
              </button>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">
                  Direct MP4 / Cloud Video URL
                </label>
                <input
                  type="text"
                  value={form.videoUrl || ''}
                  onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                  placeholder="/videos/reel-seduction.mp4 or https://..."
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono text-[11px] outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase flex items-center gap-1 mb-1">
                  <Link2 className="w-3 h-3" />
                  <span>Or Instagram / YouTube Reel Embed URL</span>
                </label>
                <input
                  type="text"
                  value={form.embedUrl || ''}
                  onChange={(e) => setForm({ ...form, embedUrl: e.target.value })}
                  placeholder="https://www.instagram.com/reel/... or https://youtube.com/shorts/..."
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono text-[11px] outline-none"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
              <ImageDropzoneField
                label="Reel Poster / Thumbnail Image *"
                folder="reels"
                value={form.thumbnailUrl || ''}
                onChange={(url) => setForm({ ...form, thumbnailUrl: url })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-xl bg-[#0E3231] hover:bg-[#174E4C] text-[#F0E2C8] font-bold cursor-pointer shadow-xs"
            >
              {editingReel ? 'Save Reel Changes' : 'Publish Reel to Storefront'}
            </button>
          </div>
        </form>
      )}

      {/* Reels Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedReels.map((reel) => {
          const matchedProd = products.find(
            (p) =>
              p.id === reel.linkedProductId ||
              p.variants?.some((v) => v.sku === reel.linkedSku)
          )
          return (
            <div
              key={reel.id}
              className={`p-4 rounded-2xl bg-white border shadow-xs flex flex-col justify-between gap-3 ${
                reel.active ? 'border-slate-200' : 'border-slate-200 opacity-65 bg-slate-50'
              }`}
            >
              <div className="flex items-start gap-3">
                <img
                  src={reel.thumbnailUrl || '/images/products/nocturno.webp'}
                  alt={reel.caption}
                  className="w-16 h-20 rounded-xl object-cover border border-slate-200 bg-slate-100 shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-black text-slate-500 uppercase">
                      Order #{reel.displayOrder} · {reel.handle}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(reel)}
                      className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase cursor-pointer border ${
                        reel.active
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-slate-200 text-slate-600 border-slate-300'
                      }`}
                    >
                      {reel.active ? 'Active' : 'Hidden'}
                    </button>
                  </div>
                  <h4 className="font-bold text-slate-900 line-clamp-2 leading-snug">
                    {reel.caption}
                  </h4>
                  <p className="text-[10px] text-slate-500 font-mono truncate">
                    {reel.embedUrl ? `Embed: ${reel.embedUrl}` : reel.videoUrl}
                  </p>
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0 text-[11px] font-semibold text-[#0E3231]">
                  <ShoppingBag className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                  <span className="truncate">
                    {matchedProd ? matchedProd.name : 'Storefront Link'}
                  </span>
                  {reel.linkedSku && (
                    <span className="font-mono text-[10px] text-slate-400 shrink-0">
                      ({reel.linkedSku})
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleChangeOrder(reel, -1)}
                    title="Move Earlier"
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChangeOrder(reel, 1)}
                    title="Move Later"
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditForm(reel)}
                    title="Edit Reel"
                    className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(reel.id)}
                    title="Delete Reel"
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
