'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'

export default function SmoothScroll() {
  useEffect(() => {
    // Detect touch-only mobile devices to preserve native 120Hz OS momentum scroll
    const isTouchOnly =
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: none) and (pointer: coarse)').matches

    // Initialize Lenis smooth scroll for desktop smooth-wheel while giving mobile native 120fps touch
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: isTouchOnly ? 0 : 1.0, // Let mobile touch scroll naturally at native 120Hz without JS lag
      infinite: false,
    })

    let rafId: number

    function raf(time: number) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }

    rafId = requestAnimationFrame(raf)

    // Smooth scroll for anchor hash links
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      const anchor = target?.closest('a')
      if (anchor && anchor.hash && anchor.pathname === window.location.pathname) {
        const targetElement = document.querySelector(anchor.hash) as HTMLElement | null
        if (targetElement) {
          e.preventDefault()
          lenis.scrollTo(targetElement, { offset: -70, duration: 1.1 })
        }
      }
    }

    document.addEventListener('click', handleAnchorClick)

    return () => {
      cancelAnimationFrame(rafId)
      document.removeEventListener('click', handleAnchorClick)
      lenis.destroy()
    }
  }, [])

  return null
}
