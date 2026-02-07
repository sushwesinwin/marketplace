'use client' // This is a Client Component (runs in browser)

import { useState } from 'react'
import { ShoppingCart, Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/lib/store'
import type { Product, SellerProfile } from '@prisma/client'

// Props type - what data this component receives
interface AddToCartButtonProps {
  product: Product & {
    seller: SellerProfile
  }
}

export function AddToCartButton({ product }: AddToCartButtonProps) {
  // Get cart functions from Zustand store
  const addItem = useCartStore((state) => state.addItem)

  // Local state for quantity selector
  const [quantity, setQuantity] = useState(1)
  const [isAdding, setIsAdding] = useState(false)

  // Handle add to cart button click
  const handleAddToCart = () => {
    // Quick feedback - disable button briefly
    setIsAdding(true)

    // Add item to cart (quantity times)
    for (let i = 0; i < quantity; i++) {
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

    // Re-enable button after brief delay
    setTimeout(() => {
      setIsAdding(false)
      // Reset quantity to 1 after adding
      setQuantity(1)
    }, 500)
  }

  // Decrease quantity (minimum 1)
  const decreaseQuantity = () => {
    setQuantity((prev) => Math.max(1, prev - 1))
  }

  // Increase quantity (maximum stock)
  const increaseQuantity = () => {
    setQuantity((prev) => Math.min(product.stock, prev + 1))
  }

  // If product out of stock, show disabled button
  if (product.stock === 0) {
    return (
      <Button size="lg" className="w-full" disabled>
        Out of Stock
      </Button>
    )
  }

  return (
    <div className="space-y-4">
      {/* Quantity selector */}
      <div>
        <label className="mb-2 block text-sm font-medium">Quantity</label>
        <div className="flex items-center gap-3">
          {/* Decrease button */}
          <Button
            variant="outline"
            size="sm"
            onClick={decreaseQuantity}
            disabled={quantity <= 1} // Disable if already at minimum
          >
            <Minus className="h-4 w-4" />
          </Button>

          {/* Quantity display */}
          <span className="w-12 text-center text-lg font-semibold">
            {quantity}
          </span>

          {/* Increase button */}
          <Button
            variant="outline"
            size="sm"
            onClick={increaseQuantity}
            disabled={quantity >= product.stock} // Disable if at maximum
          >
            <Plus className="h-4 w-4" />
          </Button>

          <span className="text-sm text-gray-500">
            {product.stock} available
          </span>
        </div>
      </div>

      {/* Add to cart button */}
      <Button
        size="lg"
        className="w-full"
        onClick={handleAddToCart}
        disabled={isAdding} // Disable while adding
      >
        <ShoppingCart className="mr-2 h-5 w-5" />
        {isAdding ? 'Adding...' : 'Add to Cart'}
      </Button>
    </div>
  )
}
