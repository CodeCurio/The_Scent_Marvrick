import React, { Suspense } from 'react'
import type { Metadata } from 'next'
import AuthPageContent from '@/components/AuthPageContent'

export const metadata: Metadata = {
  title: 'Sign In — The Scent Maverick VIP Society',
  description:
    'Sign in to your VIP collector account on The Scent Maverick for priority fragrance allocations, tracking, and concierge recommendations.',
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#C8AD77] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <AuthPageContent initialMode="signin" />
    </Suspense>
  )
}
