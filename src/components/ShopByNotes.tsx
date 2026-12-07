'use client'

import React, { useRef, useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Droplets,
} from 'lucide-react'

import { getStoredNotes, OlfactoryNote, INITIAL_NOTES } from '@/lib/services/storeService'

export default function ShopByNotes() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [notesList, setNotesList] = useState<OlfactoryNote[]>(INITIAL_NOTES)

  useEffect(() => {
    getStoredNotes().then(setNotesList)

    const handleUpdate = () => {
      getStoredNotes().then(setNotesList)
    }
    window.addEventListener('tsm-notes-updated', handleUpdate)
    return () => window.removeEventListener('tsm-notes-updated', handleUpdate)
  }, [])

  // Auto-scroll loop
  useEffect(() => {
    if (isPaused) return

    const timer = setInterval(() => {
      if (scrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current
        const maxScroll = scrollWidth - clientWidth - 10
        if (scrollLeft >= maxScroll) {
          scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' })
        } else {
          scrollRef.current.scrollBy({ left: 240, behavior: 'smooth' })
        }
      }
    }, 3200)

    return () => clearInterval(timer)
  }, [isPaused])

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 260
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      })
    }
  }

  return (
    <section id="notes" className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 scroll-mt-20 select-none">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#C8AD77]/15">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full gold-badge text-[9px] sm:text-[10px] uppercase font-bold tracking-[0.25em]">
            <Droplets className="w-3 h-3 text-[#C8AD77]" />
            <span>Raw Alchemy</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight">
            Shop by Olfactory Notes
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl font-normal leading-relaxed">
            Follow the pure raw ingredients. Explore notes that resonate with your skin chemistry.
          </p>
        </div>

        {/* Carousel Arrow Controls */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto shrink-0">
          <button
            onClick={() => handleScroll('left')}
            aria-label="Scroll Notes Left"
            className="p-2 sm:p-2.5 rounded-xl bg-secondary text-foreground hover:text-[#C8AD77] border border-[#C8AD77]/30 hover:border-[#C8AD77] transition-all cursor-pointer shadow-md hover:scale-105 active:scale-95"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleScroll('right')}
            aria-label="Scroll Notes Right"
            className="p-2 sm:p-2.5 rounded-xl bg-secondary text-foreground hover:text-[#C8AD77] border border-[#C8AD77]/30 hover:border-[#C8AD77] transition-all cursor-pointer shadow-md hover:scale-105 active:scale-95"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── Compact Multi-Card Mobile & Desktop Carousel (Shows 2-3 Cards in Frame on Mobile) ── */}
      <div
        ref={scrollRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className="mt-6 flex items-stretch gap-3 sm:gap-5 overflow-x-auto pb-4 pt-1 scroll-smooth snap-x snap-mandatory no-scrollbar"
      >
        {notesList.map((note) => (
          <Link
            key={note.id}
            href="/#catalog"
            className="group relative w-[140px] xs:w-[155px] sm:w-[210px] md:w-[250px] h-[210px] xs:h-[230px] sm:h-[300px] md:h-[340px] shrink-0 snap-start rounded-2xl sm:rounded-3xl overflow-hidden border border-[#C8AD77]/25 hover:border-[#C8AD77] shadow-lg hover:shadow-[0_15px_40px_rgba(0,0,0,0.85),0_0_25px_rgba(200, 173, 119,0.2)] transition-all duration-300 flex flex-col justify-between p-3 sm:p-5 cursor-pointer"
          >
            {/* Background Photography */}
            <Image
              src={note.image}
              alt={note.name}
              fill
              unoptimized={!note.image.startsWith('/') || note.image.startsWith('//')}
              className="object-cover transition-transform duration-700 group-hover:scale-110"
              sizes="(max-width: 640px) 160px, 250px"
            />

            {/* Dark Vignette Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#103D3C] via-[#103D3C]/65 to-[#0E3231]/30 group-hover:via-[#103D3C]/50 transition-colors duration-300" />

            {/* Top Family Pill & Arrow */}
            <div className="relative z-10 flex items-center justify-between gap-1">
              <span className="text-[8px] sm:text-[10px] font-extrabold uppercase tracking-wider bg-[#103D3C]/85 border border-[#C8AD77]/50 text-[#F0E2C8] px-2 sm:px-2.5 py-0.5 rounded-full backdrop-blur-md truncate">
                {note.family}
              </span>

              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#185553]/65 backdrop-blur-md border border-white/20 text-white group-hover:bg-[#C8AD77] group-hover:text-[#103D3C] flex items-center justify-center transition-all shrink-0">
                <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </div>
            </div>

            {/* Bottom Content */}
            <div className="relative z-10 space-y-1 sm:space-y-1.5">
              <h3 className="font-display text-xs xs:text-sm sm:text-lg md:text-xl font-bold text-white group-hover:text-[#DFCDA4] transition-colors leading-tight line-clamp-1">
                {note.name}
              </h3>

              <p className="text-[9px] sm:text-[11px] text-[#D4CBBF] font-normal leading-tight line-clamp-2 hidden xs:block">
                {note.vibe}
              </p>

              {/* Perfumes Tag */}
              <div className="pt-0.5 sm:pt-1">
                <span className="text-[8px] sm:text-[9px] text-[#C8AD77] font-bold uppercase tracking-wider block truncate">
                  {note.perfumes}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
