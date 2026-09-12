'use client'

import React from 'react'
import { Sparkles, ShieldCheck, Truck } from 'lucide-react'

export default function AnnouncementBar() {
  return (
    <div className="bg-secondary border-b border-[#C5A059]/20 text-xs font-medium py-2 text-muted-foreground">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-6 flex flex-wrap items-center justify-between gap-3 text-center sm:text-left">
        <div className="flex items-center gap-2.5 mx-auto sm:mx-0 whitespace-nowrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-widest bg-[#C5A059]/15 text-foreground border border-[#C5A059]/40 shrink-0">
            <Sparkles className="w-2.5 h-2.5 text-[#C5A059]" /> 100% Full-Size Only
          </span>
          <span className="hidden sm:inline text-muted-foreground text-[11px] whitespace-nowrap">
            Zero decants · Zero clones · Sealed collector edition bottles only
          </span>
        </div>
        
        <div className="hidden md:flex items-center gap-6 text-[11px] text-muted-foreground whitespace-nowrap">
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <Truck className="w-3.5 h-3.5 text-[#C5A059]" /> Free Express Air Shipping Across India
          </span>
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" /> Direct Maison Authenticity
          </span>
        </div>
      </div>
    </div>
  )
}
