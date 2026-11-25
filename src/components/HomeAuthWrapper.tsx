'use client'

import React, { useState } from 'react'
import AuthModal from '@/components/AuthModal'
import Navbar from '@/components/Navbar'

export default function HomeAuthWrapper() {
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  return (
    <>
      <Navbar onOpenAuth={() => setIsAuthOpen(true)} />
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  )
}
