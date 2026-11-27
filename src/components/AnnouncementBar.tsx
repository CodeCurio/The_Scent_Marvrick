'use client'

import React, { useState, useEffect } from 'react'
import { Sparkles, ShieldCheck, Truck } from 'lucide-react'
import { getStoredSettings, DEFAULT_STORE_SETTINGS, StoreSettings } from '@/lib/services/storeService'

export default function AnnouncementBar() {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS)

  useEffect(() => {
    getStoredSettings().then(setSettings)

    const handleUpdate = (e: CustomEvent<StoreSettings>) => {
      if (e.detail) setSettings(e.detail)
    }

    window.addEventListener('tsm-settings-updated' as any, handleUpdate)
    return () => window.removeEventListener('tsm-settings-updated' as any, handleUpdate)
  }, [])

  return (
    <div className="bg-secondary border-b border-[#C8AD77]/20 text-xs font-medium py-1 sm:py-1.5 text-muted-foreground">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-6 flex flex-wrap items-center justify-between gap-2.5 text-center sm:text-left">
        <div className="flex items-center gap-2.5 mx-auto sm:mx-0 whitespace-nowrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-widest bg-[#C8AD77]/15 text-foreground border border-[#C8AD77]/40 shrink-0">
            <Sparkles className="w-2.5 h-2.5 text-[#C8AD77]" /> 100% Full-Size Only
          </span>
          <span className="hidden sm:inline text-muted-foreground text-[11px] whitespace-nowrap">
            {settings.announcementBarText || DEFAULT_STORE_SETTINGS.announcementBarText}
          </span>
        </div>
        
        <div className="hidden md:flex items-center gap-6 text-[11px] text-muted-foreground whitespace-nowrap">
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <Truck className="w-3.5 h-3.5 text-[#C8AD77]" /> Free Express Air Shipping Across India
          </span>
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C8AD77]" /> Direct Maison Authenticity
          </span>
        </div>
      </div>
    </div>
  )
}
