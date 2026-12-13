'use client'

import React, { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { Sparkles, ShieldCheck, Truck, AlertTriangle } from 'lucide-react'
import { getStoredSettings, DEFAULT_STORE_SETTINGS, StoreSettings } from '@/lib/services/storeService'

export default function AnnouncementBar() {
  const pathname = usePathname()
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS)

  useEffect(() => {
    getStoredSettings().then(setSettings)

    const handleUpdate = (e: CustomEvent<StoreSettings>) => {
      if (e.detail) setSettings(e.detail)
    }

    window.addEventListener('tsm-settings-updated' as any, handleUpdate)
    return () => window.removeEventListener('tsm-settings-updated' as any, handleUpdate)
  }, [])

  const isBackofficeRoute =
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/login') ||
    pathname?.startsWith('/signup')

  return (
    <>
      {settings.maintenanceMode && !isBackofficeRoute && (
        <div className="bg-amber-600 text-white px-4 py-2 text-center text-xs font-bold flex items-center justify-center gap-2 shadow-sm z-50">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            {settings.maintenanceMessage || DEFAULT_STORE_SETTINGS.maintenanceMessage}
          </span>
        </div>
      )}

      <div className="bg-[#1A120C] border-b border-white/10 text-xs font-medium py-1 sm:py-1.5 text-[#DFD5C5]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 flex flex-wrap items-center justify-between gap-2.5 text-center sm:text-left">
          <div className="flex items-center gap-2.5 mx-auto sm:mx-0 whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm text-[9px] uppercase font-bold tracking-[0.2em] bg-[#C8AD77]/15 text-[#E7D4AE] border border-[#C8AD77]/35 shrink-0">
              <Sparkles className="w-2.5 h-2.5 text-[#C8AD77]" /> 100% Full-Size Only
            </span>
            <span className="hidden sm:inline text-[#D5C9B6] text-[11px] whitespace-nowrap">
              {settings.announcementBarText || DEFAULT_STORE_SETTINGS.announcementBarText}
            </span>
          </div>

          <div className="hidden md:flex items-center gap-6 text-[11px] text-[#D5C9B6] whitespace-nowrap">
            <span className="flex items-center gap-1.5 whitespace-nowrap">
              <Truck className="w-3.5 h-3.5 text-[#C8AD77]" />{' '}
              {settings.freeShippingThreshold > 0
                ? `Free Shipping Above ₹${settings.freeShippingThreshold.toLocaleString('en-IN')}`
                : 'Free Express Air Shipping Across India'}
            </span>
            <span className="flex items-center gap-1.5 whitespace-nowrap">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C8AD77]" /> Direct Maison Authenticity
            </span>
          </div>
        </div>
      </div>
    </>
  )
}
