import React, { Suspense } from 'react'
import type { Metadata } from 'next'
import AuthPageContent from '@/components/AuthPageContent'

export const metadata: Metadata = {
  title: 'Join The Scent Society — The Scent Maverick',
  description:
    'Create your VIP account on The Scent Maverick to access private allocations of authentic Middle Eastern oud and French niche perfumes with express air shipping across India.',
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#C5A059] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <AuthPageContent initialMode="signup" />
    </Suspense>
  )
}
