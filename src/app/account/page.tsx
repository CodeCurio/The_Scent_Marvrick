import React, { Suspense } from 'react'
import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import CartDrawer from '@/components/CartDrawer'
import AccountPortal from '@/components/AccountPortal'

export const metadata: Metadata = {
  title: 'My Account & Orders — The Scent Maverick',
  description:
    'Manage your collector profile, view Supabase-synced order history, track dispatches, and manage saved delivery addresses on The Scent Maverick.',
}

export default function AccountPage() {
  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col">
      <Navbar />
      <main className="flex-1 pt-20 sm:pt-24 pb-10">
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-[#C9A96B] border-t-transparent rounded-full animate-spin" />
            </div>
          }
        >
          <AccountPortal />
        </Suspense>
      </main>
      <Footer />
      <CartDrawer />
    </div>
  )
}
