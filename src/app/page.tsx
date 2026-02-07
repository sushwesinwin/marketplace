import Link from 'next/link'
import { ArrowRight, ShoppingBag, Store, Truck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProductCard } from '@/components/product/product-card'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

async function getFeaturedProducts() {
  try {
    const response = await fetch(`${API_URL}/products/featured?limit=8`, {
      next: { revalidate: 60 }, // Cache for 60 seconds
    })
    if (!response.ok) return []
    return response.json()
  } catch (error) {
    console.error('Error fetching featured products:', error)
    return []
  }
}

async function getCategories() {
  try {
    const response = await fetch(`${API_URL}/categories`, {
      next: { revalidate: 300 }, // Cache for 5 minutes
    })
    if (!response.ok) return []
    const categories = await response.json()
    return categories.slice(0, 6) // Take first 6
  } catch (error) {
    console.error('Error fetching categories:', error)
    return []
  }
}

export default async function HomePage() {
  const [products, categories] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
  ])

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 py-20 text-white">
        <div className="container">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-bold md:text-5xl">
              Buy & Sell Products with Confidence
            </h1>
            <p className="mt-4 text-lg text-primary-100">
              Join thousands of sellers and buyers on our trusted marketplace.
              Find quality products or start selling today.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/products">
                <Button size="lg" className="bg-white text-primary-600 hover:bg-gray-100">
                  Shop Now
                </Button>
              </Link>
              <Link href="/become-seller">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                  Start Selling
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-b py-12">
        <div className="container">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="flex items-center gap-4">
              <div className="rounded-full bg-primary-100 p-3">
                <ShoppingBag className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <h3 className="font-semibold">Wide Selection</h3>
                <p className="text-sm text-gray-600">Thousands of products from trusted sellers</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="rounded-full bg-primary-100 p-3">
                <Truck className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <h3 className="font-semibold">Fast Delivery</h3>
                <p className="text-sm text-gray-600">Quick and reliable shipping options</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="rounded-full bg-primary-100 p-3">
                <Store className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <h3 className="font-semibold">Become a Seller</h3>
                <p className="text-sm text-gray-600">Start your business with us today</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="py-12">
          <div className="container">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Shop by Category</h2>
              <Link href="/categories" className="flex items-center gap-1 text-primary-600 hover:underline">
                View All <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {categories.map((category: any) => (
                <Link
                  key={category.id}
                  href={`/products?categoryId=${category.id}`}
                  className="group rounded-lg border p-4 text-center transition-shadow hover:shadow-md"
                >
                  <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 group-hover:bg-primary-100">
                    <ShoppingBag className="h-8 w-8 text-gray-600 group-hover:text-primary-600" />
                  </div>
                  <h3 className="font-medium">{category.name}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="bg-gray-50 py-12">
        <div className="container">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Featured Products</h2>
            <Link href="/products" className="flex items-center gap-1 text-primary-600 hover:underline">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {products.length > 0 ? (
            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {products.map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-lg border bg-white p-12 text-center">
              <ShoppingBag className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-lg font-medium">No products yet</h3>
              <p className="mt-2 text-gray-600">Be the first to list your products!</p>
              <Link href="/become-seller" className="mt-4 inline-block">
                <Button>Become a Seller</Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="container">
          <div className="rounded-2xl bg-gradient-to-r from-primary-600 to-primary-800 p-8 text-center text-white md:p-12">
            <h2 className="text-3xl font-bold">Ready to Start Selling?</h2>
            <p className="mx-auto mt-4 max-w-xl text-primary-100">
              Join our marketplace and reach thousands of potential customers.
              Easy setup, low fees, and dedicated support.
            </p>
            <Link href="/become-seller" className="mt-8 inline-block">
              <Button size="lg" className="bg-white text-primary-600 hover:bg-gray-100">
                Start Selling Today
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
