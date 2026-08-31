'use client'

import React, { useRef, useEffect } from 'react'

export default function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    // Don't initialize on touch-only devices without pointer
    if (window.matchMedia('(pointer: coarse)').matches) return

    let animId = 0
    let mouseX = -100
    let mouseY = -100
    let ringX = -100
    let ringY = -100

    let isOverImage = false
    let isOverClickable = false
    let isVisible = false

    const checkHoverType = (target: HTMLElement | null) => {
      if (!target) return { overImage: false, overClickable: false }

      // Check if target or any parent is an image or visual card
      const imageEl = target.closest(
        'img, video, picture, [data-image], .aspect-\\[3\\/4\\], .aspect-\\[9\\/16\\], .aspect-square, [role="img"]'
      )
      const clickableEl = target.closest('a, button, input, select, [role="button"], label')

      return {
        overImage: Boolean(imageEl),
        overClickable: Boolean(clickableEl) && !imageEl,
      }
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY

      if (!isVisible) {
        isVisible = true
        if (containerRef.current) containerRef.current.style.opacity = '1'
      }

      // Fast dot follows immediately
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`
      }

      // Detect hover target
      const target = e.target as HTMLElement | null
      const { overImage, overClickable } = checkHoverType(target)

      if (overImage !== isOverImage || overClickable !== isOverClickable) {
        isOverImage = overImage
        isOverClickable = overClickable

        if (ringRef.current) {
          const style = ringRef.current.style as CSSStyleDeclaration & {
            webkitBackdropFilter?: string
          }

          if (isOverImage) {
            // Expanded luxury lens with vibrant saturation & subtle magnification
            style.width = '96px'
            style.height = '96px'
            style.borderColor = 'rgba(245, 232, 199, 0.85)'
            style.borderWidth = '1.5px'
            style.boxShadow =
              'inset 0 0 20px rgba(197, 160, 89, 0.25), 0 0 30px rgba(197, 160, 89, 0.45)'
            style.backdropFilter =
              'saturate(160%) contrast(110%) brightness(105%)'
            style.webkitBackdropFilter =
              'saturate(160%) contrast(110%) brightness(105%)'
            if (dotRef.current) dotRef.current.style.opacity = '0'
          } else if (isOverClickable) {
            // Interactive button hover circle
            style.width = '52px'
            style.height = '52px'
            style.borderColor = 'rgba(197, 160, 89, 0.9)'
            style.borderWidth = '1.5px'
            style.boxShadow =
              '0 0 20px rgba(197, 160, 89, 0.35)'
            style.backdropFilter = 'none'
            style.webkitBackdropFilter = 'none'
            if (dotRef.current) dotRef.current.style.opacity = '0.5'
          } else {
            // Default resting state
            style.width = '32px'
            style.height = '32px'
            style.borderColor = 'rgba(197, 160, 89, 0.55)'
            style.borderWidth = '1px'
            style.boxShadow =
              '0 0 15px rgba(197, 160, 89, 0.2)'
            style.backdropFilter = 'none'
            style.webkitBackdropFilter = 'none'
            if (dotRef.current) dotRef.current.style.opacity = '1'
          }
        }
      }
    }

    const handleMouseLeave = () => {
      isVisible = false
      if (containerRef.current) containerRef.current.style.opacity = '0'
    }

    const handleMouseEnter = () => {
      isVisible = true
      if (containerRef.current) containerRef.current.style.opacity = '1'
    }

    // Physics Lerp Loop for smooth trailing ring
    const render = () => {
      ringX += (mouseX - ringX) * 0.18
      ringY += (mouseY - ringY) * 0.18

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`
      }

      animId = requestAnimationFrame(render)
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    document.addEventListener('mouseleave', handleMouseLeave)
    document.addEventListener('mouseenter', handleMouseEnter)
    animId = requestAnimationFrame(render)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseleave', handleMouseLeave)
      document.removeEventListener('mouseenter', handleMouseEnter)
      cancelAnimationFrame(animId)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-[9999] hidden md:block overflow-hidden transition-opacity duration-300 opacity-0"
    >
      {/* 1. Precise Fast Center Dot */}
      <div
        ref={dotRef}
        className="absolute left-0 top-0 w-1.5 h-1.5 rounded-full bg-[#C5A059] shadow-[0_0_8px_#C5A059] pointer-events-none will-change-transform transition-opacity duration-200"
      />

      {/* 2. Lerped Smooth Gold Ring / Saturation Lens */}
      <div
        ref={ringRef}
        className="absolute left-0 top-0 w-8 h-8 rounded-full border border-[#C5A059]/55 pointer-events-none will-change-transform transition-[width,height,border-color,box-shadow,background-color] duration-300 ease-out"
        style={{
          boxShadow: '0 0 15px rgba(197, 160, 89, 0.2)',
        }}
      />
    </div>
  )
}
