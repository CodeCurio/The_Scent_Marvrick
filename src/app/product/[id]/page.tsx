import type { Metadata } from 'next'
import { PRODUCTS } from '@/data/fragrances'
import ShopAuthWrapper from '@/components/ShopAuthWrapper'
import Footer from '@/components/Footer'
import CartDrawer from '@/components/CartDrawer'
import ProductDetailClient from '@/components/ProductDetailClient'

export async function generateStaticParams() {
  return PRODUCTS.map((product) => ({
    id: product.id,
  }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const product = PRODUCTS.find((p) => p.id === id)

  if (!product) {
    return {
      title: 'Collector Bottle | The Scent Maverick',
      description:
        'Explore 100% full-size Middle Eastern Oud & French Niche collector bottles at The Scent Maverick.',
    }
  }

  return {
    title: `${product.name} by ${product.house} | The Scent Maverick`,
    description: product.description,
    openGraph: {
      title: `${product.name} — ${product.size} ${product.concentration}`,
      description: product.description,
      images: product.image.startsWith('/') ? [product.image] : undefined,
    },
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const product = PRODUCTS.find((p) => p.id === id)

  return (
    <main className="min-h-screen bg-background text-foreground selection:bg-[#C8AD77]/30">
      <ShopAuthWrapper />
      <ProductDetailClient productId={id} initialProduct={product} />
      <CartDrawer />
      <Footer />
    </main>
  )
}
