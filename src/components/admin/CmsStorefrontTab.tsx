'use client'

import React, { useState, useRef } from 'react'
import Link from 'next/link'
import {
  Sparkles,
  Upload,
  RotateCcw,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  ExternalLink,
  Crown,
  FileText,
  BookOpen,
  Image as ImageIcon,
  LayoutTemplate,
} from 'lucide-react'
import { Product, PRODUCTS, formatINR } from '@/data/fragrances'
import {
  HeroBannerConfig,
  BrandPartner,
  PolicyPageConfig,
  BlogArticle,
  StoreSettings,
  HomepageSectionsConfig,
  INITIAL_HOMEPAGE_SECTIONS,
  DEFAULT_STORE_SETTINGS,
  saveStoredHeroConfig,
  saveStoredPolicy,
  saveStoredArticle,
  deleteStoredArticle,
  saveStoredSettings,
} from '@/lib/services/storeService'
import { uploadAdminMedia } from '@/lib/services/mediaUploadService'
import BrandsTab from '@/components/admin/BrandsTab'
import HomepageSectionsEditor from '@/components/admin/HomepageSectionsEditor'
import ImageDropzoneField from '@/components/admin/ImageDropzoneField'

interface CmsStorefrontTabProps {
  heroConfig: HeroBannerConfig
  onHeroUpdated: (cfg: HeroBannerConfig) => void
  brands: BrandPartner[]
  onBrandsUpdated: (list: BrandPartner[]) => void
  policies: PolicyPageConfig[]
  onPoliciesUpdated: (list: PolicyPageConfig[]) => void
  articles: BlogArticle[]
  onArticlesUpdated: (list: BlogArticle[]) => void
  storeSettings: StoreSettings
  onSettingsUpdated: (settings: StoreSettings) => void
  products?: Product[]
  homepageSections?: HomepageSectionsConfig
  onHomepageSectionsUpdated?: (cfg: HomepageSectionsConfig) => void
}

export default function CmsStorefrontTab({
  heroConfig,
  onHeroUpdated,
  brands,
  onBrandsUpdated,
  policies,
  onPoliciesUpdated,
  articles,
  onArticlesUpdated,
  storeSettings,
  onSettingsUpdated,
  products = PRODUCTS,
  homepageSections = INITIAL_HOMEPAGE_SECTIONS,
  onHomepageSectionsUpdated,
}: CmsStorefrontTabProps) {
  const [subTab, setSubTab] = useState<'hero' | 'sections' | 'logo' | 'brands' | 'policies' | 'blog'>('hero')
  const [savedNotice, setSavedNotice] = useState<string | null>(null)

  // Hero state
  const [heroForm, setHeroForm] = useState<HeroBannerConfig>(heroConfig)
  const desktopImgInputRef = useRef<HTMLInputElement | null>(null)
  const mobileImgInputRef = useRef<HTMLInputElement | null>(null)

  // Logo state
  const lightLogoInputRef = useRef<HTMLInputElement | null>(null)
  const darkLogoInputRef = useRef<HTMLInputElement | null>(null)

  // Brand Manager state removed in favor of reusable <BrandsTab />

  // Policy Editor state
  const [selectedSlug, setSelectedSlug] = useState<PolicyPageConfig['slug']>('privacy')
  const activePolicy = policies.find((p) => p.slug === selectedSlug) || policies[0]
  const [policyDraft, setPolicyDraft] = useState<PolicyPageConfig>(activePolicy)

  // Blog / Article CMS state
  const [editingArticle, setEditingArticle] = useState<BlogArticle | null>(null)
  const [isArticleFormOpen, setIsArticleFormOpen] = useState(false)
  const [articleForm, setArticleForm] = useState<Partial<BlogArticle>>({
    title: '',
    slug: '',
    tag: 'Layering',
    author: 'The Maverick Desk',
    read: '5 min',
    date: 'Sep 2026',
    status: 'published',
    scheduledDate: '',
    excerpt: '',
    body: '',
  })

  const notify = (msg: string) => {
    setSavedNotice(msg)
    setTimeout(() => setSavedNotice(null), 3000)
  }

  const readFileAsDataUrl = async (file: File | undefined, cb: (url: string) => void) => {
    if (!file) return
    try {
      const res = await uploadAdminMedia(file, 'cms')
      cb(res.url)
    } catch {
      if (file.size > 4 * 1024 * 1024) {
        alert('File exceeds 4MB limit.')
        return
      }
      const reader = new FileReader()
      reader.onload = () => cb(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  // Handlers
  const handleSaveHero = async (e: React.FormEvent) => {
    e.preventDefault()
    const saved = await saveStoredHeroConfig(heroForm)
    onHeroUpdated(saved)
    notify('Homepage Hero banner published to storefront!')
  }

  const handleSaveLogo = async (mode: 'light' | 'dark', dataUrl: string) => {
    const patch = mode === 'light' ? { logoLightUrl: dataUrl } : { logoDarkUrl: dataUrl }
    const updated = await saveStoredSettings(patch)
    onSettingsUpdated(updated)
    notify(`${mode === 'light' ? 'Light Mode' : 'Dark Mode'} Logo updated across Navbar & Footer!`)
  }

  const handleSelectPolicy = (slug: PolicyPageConfig['slug']) => {
    setSelectedSlug(slug)
    const found = policies.find((p) => p.slug === slug)
    if (found) setPolicyDraft(found)
  }

  const handleSavePolicy = async (e: React.FormEvent) => {
    e.preventDefault()
    const updated = await saveStoredPolicy(policyDraft)
    onPoliciesUpdated(updated)
    notify(`${policyDraft.title} updated cleanly!`)
  }

  const openArticleEditor = (art?: BlogArticle) => {
    if (art) {
      setEditingArticle(art)
      setArticleForm(art)
    } else {
      setEditingArticle(null)
      setArticleForm({
        title: '',
        slug: '',
        tag: 'Layering',
        author: 'The Maverick Desk',
        read: '5 min',
        date: 'Sep 2026',
        status: 'published',
        scheduledDate: '',
        excerpt: '',
        body: '',
      })
    }
    setIsArticleFormOpen(true)
  }

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!articleForm.title?.trim()) return
    const autoSlug =
      articleForm.slug?.trim() ||
      articleForm.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')

    const obj: BlogArticle = {
      id: editingArticle ? editingArticle.id : `art-${Date.now()}`,
      slug: autoSlug,
      tag: articleForm.tag || 'Guide',
      title: articleForm.title.trim(),
      author: articleForm.author || 'The Maverick Desk',
      read: articleForm.read || '5 min',
      date: articleForm.date || 'Sep 2026',
      status: (articleForm.status as BlogArticle['status']) || 'published',
      scheduledDate: articleForm.scheduledDate,
      excerpt: articleForm.excerpt || '',
      body: articleForm.body || articleForm.excerpt || '',
    }

    const updated = await saveStoredArticle(obj)
    onArticlesUpdated(updated)
    setIsArticleFormOpen(false)
    notify(`Article "${obj.title}" saved (${obj.status}).`)
  }

  const handleDeleteArticle = async (id: string) => {
    if (confirm('Delete this editorial article?')) {
      const updated = await deleteStoredArticle(id)
      onArticlesUpdated(updated)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">CMS &amp; Storefront Merchandising</h2>
          <p className="text-xs text-slate-500">
            Manage Hero banner copy &amp; media, Brand Logos, Hero/Header Brand Showcase, Legal Policy Pages, and Journal Articles.
          </p>
        </div>
        <Link
          href="/"
          target="_blank"
          className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#0E3231] text-xs font-bold text-slate-700 flex items-center gap-1.5 shadow-xs self-start sm:self-auto"
        >
          <span>Preview Live Storefront</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {savedNotice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 text-xs font-bold">
        <button
          onClick={() => setSubTab('hero')}
          className={`px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors ${
            subTab === 'hero' ? 'bg-[#0E3231] text-[#F0E2C8]' : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
          }`}
        >
          <LayoutTemplate className="w-3.5 h-3.5" />
          <span>Hero &amp; Product Spotlight</span>
        </button>
        <button
          onClick={() => setSubTab('sections')}
          className={`px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors ${
            subTab === 'sections' ? 'bg-[#0E3231] text-[#F0E2C8]' : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Homepage Sections Editor</span>
        </button>
        <button
          onClick={() => setSubTab('logo')}
          className={`px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors ${
            subTab === 'logo' ? 'bg-[#0E3231] text-[#F0E2C8]' : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>Logo Uploader</span>
        </button>
        <button
          onClick={() => setSubTab('brands')}
          className={`px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors ${
            subTab === 'brands' ? 'bg-[#0E3231] text-[#F0E2C8]' : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
          }`}
        >
          <Crown className="w-3.5 h-3.5" />
          <span>Brand Manager ({brands.length})</span>
        </button>
        <button
          onClick={() => setSubTab('policies')}
          className={`px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors ${
            subTab === 'policies' ? 'bg-[#0E3231] text-[#F0E2C8]' : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Policy Pages</span>
        </button>
        <button
          onClick={() => setSubTab('blog')}
          className={`px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors ${
            subTab === 'blog' ? 'bg-[#0E3231] text-[#F0E2C8]' : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Blog &amp; Article CMS ({articles.length})</span>
        </button>
      </div>

      {/* ════ 1. HERO BANNER EDITOR ════ */}
      {subTab === 'hero' && (
        <form onSubmit={handleSaveHero} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Homepage Hero Copy, CTAs &amp; Vitrine Media</h3>
              <p className="text-[11px] text-slate-500">Changes sync directly to the homepage Hero section in Light &amp; Dark modes.</p>
            </div>
            <Sparkles className="w-5 h-5 text-amber-600" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Top Launch Badge Text</label>
              <input
                type="text"
                value={heroForm.badgeText}
                onChange={(e) => setHeroForm({ ...heroForm, badgeText: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Hero Vitrine Bottom Featured Brands Strip</label>
              <input
                type="text"
                value={heroForm.featuredBrandsText}
                onChange={(e) => setHeroForm({ ...heroForm, featuredBrandsText: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Headline Line 1</label>
              <input
                type="text"
                value={heroForm.headlinePrefix}
                onChange={(e) => setHeroForm({ ...heroForm, headlinePrefix: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-bold outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Gold Italic Highlight</label>
              <input
                type="text"
                value={heroForm.headlineHighlight}
                onChange={(e) => setHeroForm({ ...heroForm, headlineHighlight: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-amber-800 font-bold outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Headline Suffix</label>
              <input
                type="text"
                value={heroForm.headlineSuffix}
                onChange={(e) => setHeroForm({ ...heroForm, headlineSuffix: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-bold outline-none"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Hero Editorial Subtitle</label>
            <textarea
              rows={2}
              value={heroForm.subtitle}
              onChange={(e) => setHeroForm({ ...heroForm, subtitle: e.target.value })}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-900 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Primary CTA Label</label>
              <input
                type="text"
                value={heroForm.primaryCtaText}
                onChange={(e) => setHeroForm({ ...heroForm, primaryCtaText: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Primary CTA Route</label>
              <input
                type="text"
                value={heroForm.primaryCtaLink}
                onChange={(e) => setHeroForm({ ...heroForm, primaryCtaLink: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Secondary CTA Label</label>
              <input
                type="text"
                value={heroForm.secondaryCtaText}
                onChange={(e) => setHeroForm({ ...heroForm, secondaryCtaText: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Secondary CTA Route</label>
              <input
                type="text"
                value={heroForm.secondaryCtaLink}
                onChange={(e) => setHeroForm({ ...heroForm, secondaryCtaLink: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
              />
            </div>
          </div>

          {/* Hero Featured Product Spotlight Selector */}
          <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-800 block mb-1">
                Featured Product Spotlight (Hero Showcase Card)
              </label>
              <select
                value={heroForm.featuredProductId || ''}
                onChange={(e) => setHeroForm({ ...heroForm, featuredProductId: e.target.value || undefined })}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-semibold outline-none"
              >
                <option value="">Default (Show Live Vault Status Strip)</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.house} ({formatINR(p.price)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-800 block mb-1">
                Spotlight Tagline Label
              </label>
              <input
                type="text"
                value={heroForm.spotlightLabel || ''}
                onChange={(e) => setHeroForm({ ...heroForm, spotlightLabel: e.target.value })}
                placeholder="Featured Collector Spotlight"
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
              />
            </div>
          </div>

          {/* Hero Video & Optional Desktop/Mobile Poster Image Uploads */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Hero Vitrine Video URL</label>
              <input
                type="text"
                value={heroForm.videoUrl}
                onChange={(e) => setHeroForm({ ...heroForm, videoUrl: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Desktop Banner Image (Optional)</label>
              <input
                ref={desktopImgInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) =>
                  readFileAsDataUrl(e.target.files?.[0], (url) => setHeroForm({ ...heroForm, desktopPosterUrl: url }))
                }
                className="hidden"
              />
              <button
                type="button"
                onClick={() => desktopImgInputRef.current?.click()}
                className="w-full py-2 px-3 rounded-xl bg-slate-50 border border-dashed border-slate-300 hover:border-[#0E3231] text-slate-700 font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{heroForm.desktopPosterUrl ? 'Change Desktop Image' : 'Upload Desktop Poster'}</span>
              </button>
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Mobile Banner Image (Optional)</label>
              <input
                ref={mobileImgInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) =>
                  readFileAsDataUrl(e.target.files?.[0], (url) => setHeroForm({ ...heroForm, mobilePosterUrl: url }))
                }
                className="hidden"
              />
              <button
                type="button"
                onClick={() => mobileImgInputRef.current?.click()}
                className="w-full py-2 px-3 rounded-xl bg-slate-50 border border-dashed border-slate-300 hover:border-[#0E3231] text-slate-700 font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{heroForm.mobilePosterUrl ? 'Change Mobile Image' : 'Upload Mobile Poster'}</span>
              </button>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#0E3231] hover:bg-[#174E4C] text-[#F0E2C8] font-black cursor-pointer shadow-sm"
            >
              Publish Hero Banner Changes
            </button>
          </div>
        </form>
      )}

      {/* ════ 2. LOGO UPLOADER ════ */}
      {subTab === 'logo' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          {/* Light Mode Logo */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Light Mode Header Logo</h3>
                <p className="text-[11px] text-slate-500">Shown on warm ivory navbar &amp; light theme backgrounds.</p>
              </div>
              <button
                type="button"
                onClick={() => handleSaveLogo('light', DEFAULT_STORE_SETTINGS.logoLightUrl || '/images/logo.png')}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            <div className="h-32 rounded-2xl bg-[#FAF8F5] border border-[#E5DFD3] flex items-center justify-center p-4">
              <img
                src={storeSettings.logoLightUrl || '/images/logo.png'}
                alt="Light Mode Logo"
                className="max-h-20 w-auto object-contain"
              />
            </div>

            <ImageDropzoneField
              label="Drag, Upload or Paste Light Logo URL"
              value={storeSettings.logoLightUrl || '/images/logo.png'}
              onChange={(url) => handleSaveLogo('light', url)}
              folder="cms"
              placeholder="/images/logo.png or https://..."
            />

            <input
              ref={lightLogoInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={(e) =>
                readFileAsDataUrl(e.target.files?.[0], (url) => handleSaveLogo('light', url))
              }
              className="hidden"
            />
            <button
              type="button"
              onClick={() => lightLogoInputRef.current?.click()}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Light Mode Logo (PNG/SVG/WebP)</span>
            </button>
          </div>

          {/* Dark Mode Logo */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Dark Mode &amp; Footer Logo</h3>
                <p className="text-[11px] text-slate-500">Shown in dark mode header and on the deep teal footer.</p>
              </div>
              <button
                type="button"
                onClick={() => handleSaveLogo('dark', DEFAULT_STORE_SETTINGS.logoDarkUrl || '/images/logo-dark.png')}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            <div className="h-32 rounded-2xl bg-[#103D3C] border border-[#38605A] flex items-center justify-center p-4">
              <img
                src={storeSettings.logoDarkUrl || '/images/logo-dark.png'}
                alt="Dark Mode Logo"
                className="max-h-20 w-auto object-contain"
              />
            </div>

            <ImageDropzoneField
              label="Drag, Upload or Paste Dark / Footer Logo URL"
              value={storeSettings.logoDarkUrl || '/images/logo-dark.png'}
              onChange={(url) => handleSaveLogo('dark', url)}
              folder="cms"
              placeholder="/images/logo-dark.png or https://..."
            />

            <input
              ref={darkLogoInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={(e) =>
                readFileAsDataUrl(e.target.files?.[0], (url) => handleSaveLogo('dark', url))
              }
              className="hidden"
            />
            <button
              type="button"
              onClick={() => darkLogoInputRef.current?.click()}
              className="w-full py-2.5 rounded-xl bg-[#0E3231] hover:bg-[#174E4C] text-[#F0E2C8] font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Dark / Footer Logo (PNG/SVG/WebP)</span>
            </button>
          </div>
        </div>
      )}

      {/* ════ HOMEPAGE DISCOVERY SECTIONS EDITOR ════ */}
      {subTab === 'sections' && (
        <HomepageSectionsEditor
          config={homepageSections}
          onUpdated={(cfg) => {
            onHomepageSectionsUpdated?.(cfg)
          }}
        />
      )}

      {/* ════ 3. BRAND MANAGER ("ADD BRANDS TO HERO/HEADER") ════ */}
      {subTab === 'brands' && (
        <BrandsTab brands={brands} onBrandsUpdated={onBrandsUpdated} />
      )}

      {/* ════ 4. POLICY PAGE EDITOR ════ */}
      {subTab === 'policies' && (
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex flex-wrap gap-2">
              {policies.map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => handleSelectPolicy(p.slug)}
                  className={`px-3.5 py-1.5 rounded-xl font-bold capitalize cursor-pointer ${
                    selectedSlug === p.slug
                      ? 'bg-[#0E3231] text-[#F0E2C8]'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {p.title}
                </button>
              ))}
            </div>
            <Link
              href={`/policies/${policyDraft.slug}`}
              target="_blank"
              className="text-[#0E3231] font-bold flex items-center gap-1 hover:underline"
            >
              <span>Open Live /policies/{policyDraft.slug}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <form onSubmit={handleSavePolicy} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Policy Title</label>
                <input
                  type="text"
                  value={policyDraft.title}
                  onChange={(e) => setPolicyDraft({ ...policyDraft, title: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-bold outline-none"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Subtitle</label>
                <input
                  type="text"
                  value={policyDraft.subtitle}
                  onChange={(e) => setPolicyDraft({ ...policyDraft, subtitle: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Last Updated Date</label>
                <input
                  type="text"
                  value={policyDraft.lastUpdated}
                  onChange={(e) => setPolicyDraft({ ...policyDraft, lastUpdated: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Policy Document Content</label>
              <textarea
                rows={9}
                value={policyDraft.content}
                onChange={(e) => setPolicyDraft({ ...policyDraft, content: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3.5 text-slate-900 font-sans leading-relaxed outline-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer"
              >
                Save &amp; Publish {policyDraft.title}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ════ 5. BLOG & ARTICLE CMS ════ */}
      {subTab === 'blog' && (
        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Editorial Journal &amp; Fragrance Guides ({articles.length})
            </h3>
            <button
              type="button"
              onClick={() => openArticleEditor()}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Draft New Article</span>
            </button>
          </div>

          {isArticleFormOpen && (
            <form onSubmit={handleSaveArticle} className="p-5 rounded-2xl bg-white border border-slate-300 shadow-md space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h4 className="font-bold text-sm text-slate-900">
                  {editingArticle ? `Edit Article: ${editingArticle.title}` : 'Create Journal Article'}
                </h4>
                <button
                  type="button"
                  onClick={() => setIsArticleFormOpen(false)}
                  className="text-slate-400 hover:text-slate-700 font-bold cursor-pointer"
                >
                  Close ✕
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Article Headline *</label>
                  <input
                    type="text"
                    required
                    value={articleForm.title}
                    onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-bold outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Publish Status</label>
                  <select
                    value={articleForm.status}
                    onChange={(e) => setArticleForm({ ...articleForm, status: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-bold outline-none"
                  >
                    <option value="published">Published (Live)</option>
                    <option value="draft">Draft (Hidden)</option>
                    <option value="scheduled">Scheduled</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category Tag</label>
                  <input
                    type="text"
                    value={articleForm.tag}
                    onChange={(e) => setArticleForm({ ...articleForm, tag: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Author</label>
                  <input
                    type="text"
                    value={articleForm.author}
                    onChange={(e) => setArticleForm({ ...articleForm, author: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Read Time</label>
                  <input
                    type="text"
                    value={articleForm.read}
                    onChange={(e) => setArticleForm({ ...articleForm, read: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Publish Date Label</label>
                  <input
                    type="text"
                    value={articleForm.date}
                    onChange={(e) => setArticleForm({ ...articleForm, date: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Card Summary Excerpt</label>
                <textarea
                  rows={2}
                  value={articleForm.excerpt}
                  onChange={(e) => setArticleForm({ ...articleForm, excerpt: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-900 outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Full Essay Content</label>
                <textarea
                  rows={4}
                  value={articleForm.body}
                  onChange={(e) => setArticleForm({ ...articleForm, body: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-900 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsArticleFormOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0E3231] text-[#F0E2C8] font-bold cursor-pointer"
                >
                  Save Article
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {articles.map((art) => (
              <div key={art.id} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                        {art.tag}
                      </span>
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                          art.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800'
                            : art.status === 'scheduled'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {art.status}
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-900 mt-1.5">{art.title}</h4>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openArticleEditor(art)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteArticle(art.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-[11px] text-slate-600 line-clamp-2">{art.excerpt}</p>
                <p className="text-[10px] text-slate-400">
                  By {art.author} · {art.read} · {art.date}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
