'use client' // Client component - handles form interactions

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { useCartStore } from '@/lib/store'
import { formatPrice, calculateCommission } from '@/lib/utils'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

interface Address {
  id: string
  name: string
  phone: string
  address: string
  city: string
  township?: string
  isDefault: boolean
}

interface CheckoutFormProps {
  addresses: Address[]
  userId: string
  accessToken: string
}

export function CheckoutForm({ addresses, userId, accessToken }: CheckoutFormProps) {
  const router = useRouter()

  // Get cart data
  const { items, getTotalPrice, clearCart } = useCartStore((state) => ({
    items: state.items,
    getTotalPrice: state.getTotalPrice,
    clearCart: state.clearCart,
  }))

  // Component state
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    addresses.find((a) => a.isDefault)?.id || addresses[0]?.id || ''
  )
  const [paymentMethod, setPaymentMethod] = useState<'KPAY' | 'WAVE' | 'COD'>('COD')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  // If cart is empty, redirect back to cart
  if (items.length === 0) {
    router.push('/cart')
    return null
  }

  // Handle order submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Validate address is selected
    if (!selectedAddressId) {
      setError('Please select a delivery address')
      return
    }

    setIsSubmitting(true)

    try {
      // Create order via NestJS API
      const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          addressId: selectedAddressId,
          paymentMethod,
          items: items,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to create order')
      }

      const order = await response.json()

      // Clear cart after successful order
      clearCart()

      // Redirect to order confirmation page
      router.push(`/orders/${order.id}`)
    } catch (err: any) {
      setError(err.message)
      setIsSubmitting(false)
    }
  }

  const totalAmount = getTotalPrice()
  const platformCommission = calculateCommission(totalAmount, 10).platformCommission

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
      {/* Left column: Checkout details */}
      <div className="space-y-6 lg:col-span-2">
        {/* Shipping Address Section */}
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold">Shipping Address</h2>
          </CardHeader>
          <CardContent>
            {addresses.length > 0 ? (
              <div className="space-y-3">
                {addresses.map((address) => (
                  <label
                    key={address.id}
                    className={`block cursor-pointer rounded-lg border p-4 transition-colors ${
                      selectedAddressId === address.id
                        ? 'border-primary-600 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Radio button */}
                      <input
                        type="radio"
                        name="address"
                        value={address.id}
                        checked={selectedAddressId === address.id}
                        onChange={(e) => setSelectedAddressId(e.target.value)}
                        className="mt-1"
                      />

                      {/* Address details */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{address.name}</span>
                          {address.isDefault && (
                            <span className="rounded bg-primary-600 px-2 py-0.5 text-xs text-white">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-gray-600">
                          {address.phone}
                        </p>
                        <p className="mt-1 text-sm text-gray-600">
                          {address.address}
                          {address.township && `, ${address.township}`}
                          {`, ${address.city}`}
                        </p>
                      </div>
                    </div>
                  </label>
                ))}

                {/* Add new address link */}
                <button
                  type="button"
                  className="text-sm text-primary-600 hover:underline"
                  onClick={() => {
                    // TODO: Implement add address modal
                    alert('Add address functionality coming soon!')
                  }}
                >
                  + Add new address
                </button>
              </div>
            ) : (
              <div className="text-center text-gray-600">
                <p>No saved addresses found</p>
                <button
                  type="button"
                  className="mt-2 text-primary-600 hover:underline"
                  onClick={() => {
                    alert('Add address functionality coming soon!')
                  }}
                >
                  Add your first address
                </button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Payment Method Section */}
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold">Payment Method</h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {/* KPay option */}
              <label
                className={`block cursor-pointer rounded-lg border p-4 transition-colors ${
                  paymentMethod === 'KPAY'
                    ? 'border-primary-600 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    value="KPAY"
                    checked={paymentMethod === 'KPAY'}
                    onChange={(e) => setPaymentMethod('KPAY')}
                  />
                  <div>
                    <span className="font-semibold">KBZ Pay</span>
                    <p className="text-sm text-gray-600">
                      Pay with KBZ Pay mobile wallet
                    </p>
                  </div>
                </div>
              </label>

              {/* Wave option */}
              <label
                className={`block cursor-pointer rounded-lg border p-4 transition-colors ${
                  paymentMethod === 'WAVE'
                    ? 'border-primary-600 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    value="WAVE"
                    checked={paymentMethod === 'WAVE'}
                    onChange={(e) => setPaymentMethod('WAVE')}
                  />
                  <div>
                    <span className="font-semibold">Wave Money</span>
                    <p className="text-sm text-gray-600">
                      Pay with Wave Money mobile wallet
                    </p>
                  </div>
                </div>
              </label>

              {/* COD option */}
              <label
                className={`block cursor-pointer rounded-lg border p-4 transition-colors ${
                  paymentMethod === 'COD'
                    ? 'border-primary-600 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    value="COD"
                    checked={paymentMethod === 'COD'}
                    onChange={(e) => setPaymentMethod('COD')}
                  />
                  <div>
                    <span className="font-semibold">Cash on Delivery</span>
                    <p className="text-sm text-gray-600">
                      Pay when you receive the product
                    </p>
                  </div>
                </div>
              </label>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right column: Order summary */}
      <div className="lg:col-span-1">
        <Card className="sticky top-4">
          <CardHeader>
            <h2 className="text-xl font-semibold">Order Summary</h2>
          </CardHeader>
          <CardContent>
            {/* Cart items */}
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.productId} className="flex gap-3">
                  <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded bg-gray-100">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-gray-600">
                      Qty: {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>
                  <div className="text-sm font-semibold">
                    {formatPrice(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            {/* Price breakdown */}
            <div className="mt-6 space-y-2 border-t pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span>{formatPrice(totalAmount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Shipping</span>
                <span className="text-green-600">Free</span>
              </div>
              <div className="flex justify-between border-t pt-2 text-lg font-bold">
                <span>Total</span>
                <span className="text-primary-600">{formatPrice(totalAmount)}</span>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div className="mt-4 rounded bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* Place order button */}
            <Button
              type="submit"
              size="lg"
              className="mt-6 w-full"
              disabled={isSubmitting || !selectedAddressId}
            >
              {isSubmitting ? 'Processing...' : 'Place Order'}
            </Button>

            {/* Security note */}
            <p className="mt-4 text-center text-xs text-gray-500">
              Your payment information is secure and encrypted
            </p>
          </CardContent>
        </Card>
      </div>
    </form>
  )
}
