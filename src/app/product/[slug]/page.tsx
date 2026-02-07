import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ShoppingCart, Store, ArrowLeft } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { AddToCartButton } from '@/components/product/add-to-cart-button'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

// Fetch product from NestJS backend API
async function getProduct(slug: string) {
  try {
    const response = await fetch(`${API_URL}/products/${slug}`, {
      next: { revalidate: 60 }, // Cache for 60 seconds
    })

    if (!response.ok) {
      return null
    }

    return response.json()
  } catch (error) {
    console.error('Error fetching product:', error)
    return null
  }
}

// Page component - receives slug from URL
// URL: /product/nike-shoes → params.slug = "nike-shoes"
export default async function ProductPage({
  params,
}: {
  params: { slug: string }
}) {
  // Fetch product from database
  const product = await getProduct(params.slug)

  // If product doesn't exist, show 404 page
  if (!product || !product.isActive) {
    notFound()
  }

  // Calculate discount percentage if compare price exists
  const discountPercentage =
    product.comparePrice && product.comparePrice > product.price
      ? Math.round((1 - product.price / product.comparePrice) * 100)
      : null

  return (
    <div className="container py-8">
      {/* Back button */}
      <Link
        href="/products"
        className="mb-6 inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Products
      </Link>

      {/* Product detail grid */}
      <div className="grid gap-8 md:grid-cols-2">
        {/* Left column: Image gallery */}
        <div className="space-y-4">
          {/* Main product image */}
          <div className="relative aspect-square overflow-hidden rounded-lg border bg-gray-100">
            {product.images[0] ? (
              <Image
                src={product.images[0]}
                alt={product.name}
                fill
                className="object-cover"
                priority // Load this image immediately (it's above the fold)
              />
            ) : (
              <div className="flex h-full items-center justify-center text-gray-400">
                <ShoppingCart className="h-24 w-24" />
              </div>
            )}

            {/* Discount badge */}
            {discountPercentage && (
              <div className="absolute left-4 top-4 rounded-lg bg-red-500 px-3 py-1.5 text-sm font-bold text-white shadow-md">
                {discountPercentage}% OFF
              </div>
            )}

            {/* Out of stock overlay */}
            {product.stock === 0 && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                <div className="rounded-lg bg-white px-6 py-3 text-lg font-bold text-red-600">
                  Out of Stock
                </div>
              </div>
            )}
          </div>

          {/* Thumbnail gallery (if multiple images) */}
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.slice(1, 5).map((image, index) => (
                <div
                  key={index}
                  className="relative aspect-square overflow-hidden rounded border bg-gray-100"
                >
                  <Image
                    src={image}
                    alt={`${product.name} ${index + 2}`}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right column: Product details */}
        <div className="space-y-6">
          {/* Category badge */}
          {product.category && (
            <div>
              <Link
                href={`/category/${product.category.slug}`}
                className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700 hover:bg-gray-200"
              >
                {product.category.name}
              </Link>
            </div>
          )}

          {/* Product name */}
          <h1 className="text-3xl font-bold">{product.name}</h1>

          {/* Price section */}
          <div className="flex items-center gap-3">
            <span className="text-4xl font-bold text-primary-600">
              {formatPrice(product.price)}
            </span>
            {product.comparePrice && product.comparePrice > product.price && (
              <span className="text-xl text-gray-400 line-through">
                {formatPrice(product.comparePrice)}
              </span>
            )}
          </div>

          {/* Stock status */}
          <div>
            {product.stock > 0 ? (
              <p className="text-green-600">
                <span className="font-semibold">In Stock</span>
                <span className="text-gray-600"> ({product.stock} available)</span>
              </p>
            ) : (
              <p className="font-semibold text-red-600">Out of Stock</p>
            )}
          </div>

          {/* Seller information */}
          <div className="rounded-lg border bg-gray-50 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-primary-100 p-2">
                <Store className="h-5 w-5 text-primary-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Sold by</p>
                <p className="font-semibold">{product.seller.shopName}</p>
              </div>
            </div>
          </div>

          {/* Add to cart button - client component */}
          <AddToCartButton product={product} />

          {/* Product description */}
          {product.description && (
            <div className="border-t pt-6">
              <h2 className="mb-3 text-lg font-semibold">Product Description</h2>
              <p className="whitespace-pre-line text-gray-600">
                {product.description}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Generate metadata for SEO (shows in browser tab and search results)
export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}) {
  const product = await getProduct(params.slug)

  if (!product) {
    return {
      title: 'Product Not Found',
    }
  }

  return {
    title: `${product.name} | Marketplace`,
    description: product.description || `Buy ${product.name} on our marketplace`,
  }
}
