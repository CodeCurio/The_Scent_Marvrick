'use client'

import React, { useRef, useEffect } from 'react'

export default function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) return

    let animId = 0
    let mouseX = -100
    let mouseY = -100
    let ringX = -100
    let ringY = -100

    let isOverImage = false
    let isOverClickable = false
    let hasMoved = false

    const checkHoverType = (target: HTMLElement | null) => {
      if (!target) return { overImage: false, overClickable: false }

      const imageEl = target.closest(
        'img, video, picture, [data-image], .aspect-\\[3\\/4\\], .aspect-\\[9\\/16\\], .aspect-square, [role="img"]'
      )
      const clickableEl = target.closest('a, button, input, select, [role="button"], label, .cursor-pointer')

      return {
        overImage: Boolean(imageEl),
        overClickable: Boolean(clickableEl) && !imageEl,
      }
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY

      if (!hasMoved) {
        hasMoved = true
        if (containerRef.current) {
          containerRef.current.style.opacity = '1'
          containerRef.current.style.display = 'block'
        }
      }

      // Fast center dot
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`
      }

      // Check what is under the cursor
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
            // Expanded luxury lens with vibrant saturation & rich contrast
            style.width = '96px'
            style.height = '96px'
            style.borderColor = 'rgba(245, 232, 199, 0.85)'
            style.borderWidth = '1.5px'
            style.boxShadow =
              'inset 0 0 20px rgba(200, 173, 119, 0.25), 0 0 35px rgba(200, 173, 119, 0.45)'
            style.backdropFilter =
              'saturate(160%) contrast(110%) brightness(105%)'
            style.webkitBackdropFilter =
              'saturate(160%) contrast(110%) brightness(105%)'
            if (dotRef.current) dotRef.current.style.opacity = '0'
          } else if (isOverClickable) {
            // Interactive button hover circle
            style.width = '52px'
            style.height = '52px'
            style.borderColor = 'rgba(200, 173, 119, 0.9)'
            style.borderWidth = '1.5px'
            style.boxShadow =
              '0 0 22px rgba(200, 173, 119, 0.35)'
            style.backdropFilter = 'none'
            style.webkitBackdropFilter = 'none'
            if (dotRef.current) dotRef.current.style.opacity = '0.5'
          } else {
            // Default resting circle
            style.width = '32px'
            style.height = '32px'
            style.borderColor = 'rgba(200, 173, 119, 0.6)'
            style.borderWidth = '1px'
            style.boxShadow =
              '0 0 15px rgba(200, 173, 119, 0.25)'
            style.backdropFilter = 'none'
            style.webkitBackdropFilter = 'none'
            if (dotRef.current) dotRef.current.style.opacity = '1'
          }
        }
      }
    }

    const handleMouseLeave = () => {
      if (containerRef.current) containerRef.current.style.opacity = '0'
    }

    const handleMouseEnter = () => {
      if (containerRef.current) containerRef.current.style.opacity = '1'
    }

    // Smooth Lerping Trail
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
      className="pointer-events-none fixed inset-0 z-[99999] overflow-hidden transition-opacity duration-300 opacity-0"
    >
      {/* 1. Precise Center Dot */}
      <div
        ref={dotRef}
        className="absolute left-0 top-0 w-2 h-2 rounded-full bg-[#C8AD77] shadow-[0_0_8px_#C8AD77] pointer-events-none will-change-transform transition-opacity duration-200"
      />

      {/* 2. Lerped Smooth Gold Ring / Saturation Lens */}
      <div
        ref={ringRef}
        className="absolute left-0 top-0 w-8 h-8 rounded-full border border-[#C8AD77]/60 pointer-events-none will-change-transform transition-[width,height,border-color,box-shadow] duration-300 ease-out"
        style={{
          boxShadow: '0 0 15px rgba(200, 173, 119, 0.25)',
        }}
      />
    </div>
  )
}
