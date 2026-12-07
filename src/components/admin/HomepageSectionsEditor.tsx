'use client'

import React, { useState } from 'react'
import { RotateCcw, Plus, Trash2, CheckCircle2, Sparkles } from 'lucide-react'
import {
  HomepageSectionsConfig,
  INITIAL_HOMEPAGE_SECTIONS,
  saveStoredHomepageSections,
} from '@/lib/services/storeService'
import ImageDropzoneField from '@/components/admin/ImageDropzoneField'

interface HomepageSectionsEditorProps {
  config: HomepageSectionsConfig
  onUpdated: (cfg: HomepageSectionsConfig) => void
}

const ROUTE_PRESETS = [
  { label: 'Men Fragrances', href: '/shop?gender=men' },
  { label: 'Women Fragrances', href: '/shop?gender=women' },
  { label: 'Unisex Blends', href: '/shop?gender=unisex' },
  { label: 'Middle Eastern Oud', href: '/shop?category=middle-eastern' },
  { label: 'French Niche', href: '/shop?category=french-niche' },
  { label: 'Designer Haute', href: '/shop?category=designer' },
  { label: 'Beast-Mode Extraits', href: '/shop?category=extraits' },
  { label: 'Fresh / Citrus', href: '/shop?q=fresh' },
  { label: 'Gourmand / Vanilla', href: '/shop?q=vanilla' },
]

export default function HomepageSectionsEditor({
  config,
  onUpdated,
}: HomepageSectionsEditorProps) {
  const [draft, setDraft] = useState<HomepageSectionsConfig>(config)
  const [sectionTab, setSectionTab] = useState<'avatars' | 'kindOfDay' | 'lifeStages' | 'occasions'>(
    'avatars'
  )
  const [saving, setSaving] = useState(false)
  const [savedMsg, setSavedMsg] = useState<string | null>(null)

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    setSaving(true)
    const saved = await saveStoredHomepageSections(draft)
    onUpdated(saved)
    setSaving(false)
    setSavedMsg('Homepage discovery sections synced to storefront & database!')
    setTimeout(() => setSavedMsg(null), 3500)
  }

  const handleReset = async () => {
    if (!confirm('Reset all homepage discovery sections to default configuration?')) return
    setDraft(INITIAL_HOMEPAGE_SECTIONS)
    const saved = await saveStoredHomepageSections(INITIAL_HOMEPAGE_SECTIONS)
    onUpdated(saved)
    setSavedMsg('Homepage discovery sections restored to defaults.')
    setTimeout(() => setSavedMsg(null), 3500)
  }

  return (
    <form
      onSubmit={handleSave}
      className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5 text-xs"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Homepage Discovery Sections &amp; Collection Links</span>
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Customize circular category icons, Kind-of-Day panels, Life Stage tiles, and Occasion cards with live uploads &amp; product filter links.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-1.5 rounded-xl bg-[#0E3231] hover:bg-[#174E4C] text-[#F0E2C8] font-bold cursor-pointer shadow-xs"
          >
            {saving ? 'Publishing...' : 'Publish Sections'}
          </button>
        </div>
      </div>

      {savedMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'avatars', label: `Circular Categories (${draft.avatarCategories.length})` },
            { id: 'kindOfDay', label: 'Fragrance For Your Kind of Day' },
            { id: 'lifeStages', label: `Shop by Life Stage (${draft.lifeStages.length})` },
            { id: 'occasions', label: `Occasion Cards (${draft.occasions.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSectionTab(tab.id)}
            className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer border transition-colors ${
              sectionTab === tab.id
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 1. CIRCULAR AVATAR CATEGORIES */}
      {sectionTab === 'avatars' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] text-slate-500">
              Men, Women, Unisex, New Arrival, Special Sale circular icons linking directly to Vault collections.
            </p>
            <button
              type="button"
              onClick={() =>
                setDraft({
                  ...draft,
                  avatarCategories: [
                    ...draft.avatarCategories,
                    {
                      id: `avatar-${Date.now()}`,
                      label: 'New Collection',
                      href: '/shop',
                      image:
                        'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=400&q=85',
                    },
                  ],
                })
              }
              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Avatar</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {draft.avatarCategories.map((item, idx) => (
              <div key={item.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">#{idx + 1} · {item.label}</span>
                  {draft.avatarCategories.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          avatarCategories: draft.avatarCategories.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1 rounded text-rose-500 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Label</label>
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => {
                        const next = [...draft.avatarCategories]
                        next[idx] = { ...item, label: e.target.value }
                        setDraft({ ...draft, avatarCategories: next })
                      }}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Badge (Optional)</label>
                    <input
                      type="text"
                      value={item.badge || ''}
                      onChange={(e) => {
                        const next = [...draft.avatarCategories]
                        next[idx] = { ...item, badge: e.target.value }
                        setDraft({ ...draft, avatarCategories: next })
                      }}
                      placeholder="e.g. 2026 Drops"
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Collection Filter Preset</label>
                    <select
                      value={ROUTE_PRESETS.some((r) => r.href === item.href) ? item.href : ''}
                      onChange={(e) => {
                        if (!e.target.value) return
                        const next = [...draft.avatarCategories]
                        next[idx] = { ...item, href: e.target.value }
                        setDraft({ ...draft, avatarCategories: next })
                      }}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-slate-900"
                    >
                      <option value="">Custom Route...</option>
                      {ROUTE_PRESETS.map((r) => (
                        <option key={r.href} value={r.href}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Target Link</label>
                    <input
                      type="text"
                      value={item.href}
                      onChange={(e) => {
                        const next = [...draft.avatarCategories]
                        next[idx] = { ...item, href: e.target.value }
                        setDraft({ ...draft, avatarCategories: next })
                      }}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono text-[11px] text-slate-900"
                    />
                  </div>
                </div>

                <ImageDropzoneField
                  label="Circle Avatar Photo"
                  folder="cms"
                  value={item.image}
                  onChange={(url) => {
                    const next = [...draft.avatarCategories]
                    next[idx] = { ...item, image: url }
                    setDraft({ ...draft, avatarCategories: next })
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. FRAGRANCE FOR YOUR KIND OF DAY */}
      {sectionTab === 'kindOfDay' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Section Title</label>
              <input
                type="text"
                value={draft.kindOfDay.heading}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    kindOfDay: { ...draft.kindOfDay, heading: e.target.value },
                  })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Eyebrow Subtitle</label>
              <input
                type="text"
                value={draft.kindOfDay.subheading}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    kindOfDay: { ...draft.kindOfDay, subheading: e.target.value },
                  })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <ImageDropzoneField
                label="Left Panel Image (Day & Work)"
                folder="cms"
                value={draft.kindOfDay.dayImage}
                onChange={(url) =>
                  setDraft({
                    ...draft,
                    kindOfDay: { ...draft.kindOfDay, dayImage: url },
                  })
                }
              />
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <ImageDropzoneField
                label="Right Panel Image (Evening & Date Night)"
                folder="cms"
                value={draft.kindOfDay.nightImage}
                onChange={(url) =>
                  setDraft({
                    ...draft,
                    kindOfDay: { ...draft.kindOfDay, nightImage: url },
                  })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {draft.kindOfDay.chips.map((chip, idx) => (
              <div key={chip.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">
                    Chip #{idx + 1} ({chip.panel === 'day' ? 'Day Panel' : 'Night Panel'})
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={chip.title}
                    onChange={(e) => {
                      const next = [...draft.kindOfDay.chips]
                      next[idx] = { ...chip, title: e.target.value }
                      setDraft({ ...draft, kindOfDay: { ...draft.kindOfDay, chips: next } })
                    }}
                    placeholder="Title"
                    className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900"
                  />
                  <input
                    type="text"
                    value={chip.subtitle}
                    onChange={(e) => {
                      const next = [...draft.kindOfDay.chips]
                      next[idx] = { ...chip, subtitle: e.target.value }
                      setDraft({ ...draft, kindOfDay: { ...draft.kindOfDay, chips: next } })
                    }}
                    placeholder="Tagline"
                    className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900"
                  />
                </div>
                <input
                  type="text"
                  value={chip.href}
                  onChange={(e) => {
                    const next = [...draft.kindOfDay.chips]
                    next[idx] = { ...chip, href: e.target.value }
                    setDraft({ ...draft, kindOfDay: { ...draft.kindOfDay, chips: next } })
                  }}
                  placeholder="/shop?q=..."
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono text-[11px] text-slate-900"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. SHOP BY LIFE STAGE (TEENS, YOUNG PROS, GEN-Z, NEWLYWEDS) */}
      {sectionTab === 'lifeStages' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {draft.lifeStages.map((stage, idx) => (
            <div key={stage.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <span className="font-bold text-slate-900 block">#{idx + 1} · {stage.title}</span>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Title</label>
                  <input
                    type="text"
                    value={stage.title}
                    onChange={(e) => {
                      const next = [...draft.lifeStages]
                      next[idx] = { ...stage, title: e.target.value }
                      setDraft({ ...draft, lifeStages: next })
                    }}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Accord Notes Chip</label>
                  <input
                    type="text"
                    value={stage.vibe}
                    onChange={(e) => {
                      const next = [...draft.lifeStages]
                      next[idx] = { ...stage, vibe: e.target.value }
                      setDraft({ ...draft, lifeStages: next })
                    }}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Tagline</label>
                <input
                  type="text"
                  value={stage.tagline}
                  onChange={(e) => {
                    const next = [...draft.lifeStages]
                    next[idx] = { ...stage, tagline: e.target.value }
                    setDraft({ ...draft, lifeStages: next })
                  }}
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Collection Filter Route</label>
                <input
                  type="text"
                  value={stage.href}
                  onChange={(e) => {
                    const next = [...draft.lifeStages]
                    next[idx] = { ...stage, href: e.target.value }
                    setDraft({ ...draft, lifeStages: next })
                  }}
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono text-[11px] text-slate-900"
                />
              </div>
              <ImageDropzoneField
                label="Stage Card Photography"
                folder="cms"
                value={stage.image}
                onChange={(url) => {
                  const next = [...draft.lifeStages]
                  next[idx] = { ...stage, image: url }
                  setDraft({ ...draft, lifeStages: next })
                }}
              />
            </div>
          ))}
        </div>
      )}

      {/* 4. SHOP BY OCCASION CARDS */}
      {sectionTab === 'occasions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {draft.occasions.map((occ, idx) => (
            <div key={occ.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <span className="font-bold text-slate-900 block">#{idx + 1} · {occ.title}</span>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Card Title</label>
                  <input
                    type="text"
                    value={occ.title}
                    onChange={(e) => {
                      const next = [...draft.occasions]
                      next[idx] = { ...occ, title: e.target.value }
                      setDraft({ ...draft, occasions: next })
                    }}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Collection Filter Route</label>
                  <input
                    type="text"
                    value={occ.href}
                    onChange={(e) => {
                      const next = [...draft.occasions]
                      next[idx] = { ...occ, href: e.target.value }
                      setDraft({ ...draft, occasions: next })
                    }}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono text-[11px] text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Short Description</label>
                <input
                  type="text"
                  value={occ.desc}
                  onChange={(e) => {
                    const next = [...draft.occasions]
                    next[idx] = { ...occ, desc: e.target.value }
                    setDraft({ ...draft, occasions: next })
                  }}
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900"
                />
              </div>
              <ImageDropzoneField
                label="Occasion Artwork"
                folder="cms"
                value={occ.image}
                onChange={(url) => {
                  const next = [...draft.occasions]
                  next[idx] = { ...occ, image: url }
                  setDraft({ ...draft, occasions: next })
                }}
              />
            </div>
          ))}
        </div>
      )}
    </form>
  )
}
