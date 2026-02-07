'use client' // Client component - needs to access cart state

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/lib/store'
import { formatPrice } from '@/lib/utils'

export default function CartPage() {
  // Get cart data and functions from Zustand store
  const { items, removeItem, updateQuantity, getTotalPrice } = useCartStore(
    (state) => ({
      items: state.items,
      removeItem: state.removeItem,
      updateQuantity: state.updateQuantity,
      getTotalPrice: state.getTotalPrice,
    })
  )

  // Handle quantity change from input
  const handleQuantityChange = (productId: string, newQuantity: number) => {
    // Parse to number and validate
    const quantity = Math.max(1, parseInt(String(newQuantity)) || 1)
    updateQuantity(productId, quantity)
  }

  // Empty cart state
  if (items.length === 0) {
    return (
      <div className="container py-16">
        <div className="mx-auto max-w-md text-center">
          <ShoppingBag className="mx-auto h-24 w-24 text-gray-400" />
          <h1 className="mt-6 text-2xl font-bold">Your cart is empty</h1>
          <p className="mt-2 text-gray-600">
            Add some products to your cart to see them here
          </p>
          <Link href="/products" className="mt-6 inline-block">
            <Button size="lg">
              Continue Shopping
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container py-8">
      <h1 className="mb-8 text-3xl font-bold">Shopping Cart</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left column: Cart items */}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex gap-4 rounded-lg border bg-white p-4"
              >
                {/* Product image */}
                <Link
                  href={`/product/${item.productId}`}
                  className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded bg-gray-100"
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                </Link>

                {/* Product details */}
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    {/* Product name */}
                    <Link
                      href={`/product/${item.productId}`}
                      className="font-semibold hover:text-primary-600"
                    >
                      {item.name}
                    </Link>

                    {/* Seller name */}
                    <p className="mt-1 text-sm text-gray-600">
                      Sold by {item.sellerName}
                    </p>

                    {/* Price */}
                    <p className="mt-2 font-semibold text-primary-600">
                      {formatPrice(item.price)}
                    </p>
                  </div>

                  {/* Quantity and remove */}
                  <div className="flex items-center justify-between">
                    {/* Quantity selector */}
                    <div className="flex items-center gap-2">
                      <label className="text-sm text-gray-600">Quantity:</label>
                      <input
                        type="number"
                        min="1"
                        max={item.stock}
                        value={item.quantity}
                        onChange={(e) =>
                          handleQuantityChange(item.productId, +e.target.value)
                        }
                        className="w-16 rounded border px-2 py-1 text-center"
                      />
                      <span className="text-sm text-gray-500">
                        (Max: {item.stock})
                      </span>
                    </div>

                    {/* Remove button */}
                    <button
                      onClick={() => removeItem(item.productId)}
                      className="text-red-600 hover:text-red-700"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Item subtotal */}
                <div className="text-right">
                  <p className="font-semibold">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right column: Order summary */}
        <div className="lg:col-span-1">
          <div className="rounded-lg border bg-white p-6 sticky top-4">
            <h2 className="text-xl font-bold">Order Summary</h2>

            <div className="mt-6 space-y-3">
              {/* Subtotal */}
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(getTotalPrice())}</span>
              </div>

              {/* Shipping note */}
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="text-sm">Calculated at checkout</span>
              </div>

              {/* Total */}
              <div className="border-t pt-3">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-primary-600">
                    {formatPrice(getTotalPrice())}
                  </span>
                </div>
              </div>
            </div>

            {/* Checkout button */}
            <Link href="/checkout" className="mt-6 block">
              <Button size="lg" className="w-full">
                Proceed to Checkout
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>

            {/* Continue shopping link */}
            <Link
              href="/products"
              className="mt-4 block text-center text-sm text-primary-600 hover:underline"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

// Metadata for SEO
export const metadata = {
  title: 'Shopping Cart | Marketplace',
  description: 'View and manage your shopping cart',
}
