'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ShoppingCart } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { useCartStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import type { Product, SellerProfile, Category } from '@prisma/client'

interface ProductCardProps {
  product: Product & {
    seller: SellerProfile
    category: Category | null
  }
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    if (product.stock > 0) {
      addItem({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0] || '/placeholder.png',
        sellerId: product.sellerId,
        sellerName: product.seller.shopName,
        stock: product.stock,
      })
    }
  }

  return (
    <Link href={`/product/${product.slug}`} className="group">
      <div className="overflow-hidden rounded-lg border bg-white transition-shadow hover:shadow-md">
        <div className="relative aspect-square bg-gray-100">
          {product.images[0] ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              className="object-cover transition-transform group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-gray-400">
              No Image
            </div>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <span className="rounded bg-white px-3 py-1 font-medium text-red-600">
                Out of Stock
              </span>
            </div>
          )}
          {product.comparePrice && product.comparePrice > product.price && (
            <div className="absolute left-2 top-2 rounded bg-red-500 px-2 py-1 text-xs font-medium text-white">
              {Math.round((1 - product.price / product.comparePrice) * 100)}% OFF
            </div>
          )}
        </div>
        <div className="p-4">
          <p className="text-xs text-gray-500">{product.seller.shopName}</p>
          <h3 className="mt-1 line-clamp-2 font-medium">{product.name}</h3>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-lg font-bold text-primary-600">
              {formatPrice(product.price)}
            </span>
            {product.comparePrice && product.comparePrice > product.price && (
              <span className="text-sm text-gray-400 line-through">
                {formatPrice(product.comparePrice)}
              </span>
            )}
          </div>
          <Button
            onClick={handleAddToCart}
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            disabled={product.stock === 0}
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add to Cart
          </Button>
        </div>
      </div>
    </Link>
  )
}
