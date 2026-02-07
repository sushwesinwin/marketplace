import { notFound, redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Package, MapPin, CreditCard } from 'lucide-react'
import { authOptions } from '@/lib/auth'
import { formatPrice } from '@/lib/utils'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

// Fetch order by ID from NestJS API
async function getOrder(orderId: string, accessToken: string) {
  try {
    const response = await fetch(`${API_URL}/orders/${orderId}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      next: { revalidate: 30 },
    })

    if (!response.ok) {
      return null
    }

    return response.json()
  } catch (error) {
    console.error('Error fetching order:', error)
    return null
  }
}

// Order detail page
export default async function OrderDetailPage({
  params,
}: {
  params: { id: string }
}) {
  // Check authentication
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login?callbackUrl=/orders')
  }

  // Fetch order from NestJS API
  const order = await getOrder(params.id, session.user.accessToken || '')

  // If order not found or unauthorized, show 404
  if (!order) {
    notFound()
  }

  // Helper function for status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DELIVERED':
        return 'bg-green-100 text-green-800'
      case 'SHIPPED':
        return 'bg-blue-100 text-blue-800'
      case 'PROCESSING':
        return 'bg-yellow-100 text-yellow-800'
      case 'CANCELLED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="container py-8">
      {/* Back button */}
      <Link
        href="/orders"
        className="mb-6 inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Orders
      </Link>

      {/* Order header */}
      <div className="mb-6 rounded-lg border bg-white p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold">Order #{order.orderNumber}</h1>
            <p className="mt-1 text-gray-600">
              Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
          <span
            className={`rounded-full px-4 py-2 text-sm font-semibold ${getStatusColor(
              order.orderStatus
            )}`}
          >
            {order.orderStatus}
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left column: Order items */}
        <div className="space-y-6 lg:col-span-2">
          {/* Order items */}
          <div className="rounded-lg border bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold">Order Items</h2>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-4 border-b pb-4 last:border-0">
                  {/* Product image */}
                  <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded bg-gray-100">
                    {item.productImage ? (
                      <Image
                        src={item.productImage}
                        alt={item.productName}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <Package className="h-full w-full p-4 text-gray-400" />
                    )}
                  </div>

                  {/* Product details */}
                  <div className="flex-1">
                    <h3 className="font-semibold">{item.productName}</h3>
                    <p className="mt-1 text-sm text-gray-600">
                      Quantity: {item.quantity}
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      Price: {formatPrice(item.price)} each
                    </p>
                  </div>

                  {/* Item subtotal */}
                  <div className="text-right">
                    <p className="font-semibold">{formatPrice(item.subtotal)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping address */}
          <div className="rounded-lg border bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-gray-600" />
              <h2 className="text-lg font-semibold">Shipping Address</h2>
            </div>
            <div className="text-gray-700">
              <p className="font-semibold">{order.address.name}</p>
              <p className="mt-1">{order.address.phone}</p>
              <p className="mt-2">
                {order.address.address}
                {order.address.township && `, ${order.address.township}`}
              </p>
              <p>{order.address.city}</p>
            </div>
          </div>

          {/* Payment method */}
          <div className="rounded-lg border bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-gray-600" />
              <h2 className="text-lg font-semibold">Payment Information</h2>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Payment Method:</span>
                <span className="font-semibold">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Payment Status:</span>
                <span
                  className={`font-semibold ${
                    order.paymentStatus === 'VERIFIED'
                      ? 'text-green-600'
                      : order.paymentStatus === 'FAILED'
                      ? 'text-red-600'
                      : 'text-orange-600'
                  }`}
                >
                  {order.paymentStatus}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Order summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-4 rounded-lg border bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold">Order Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(order.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="text-green-600">Free</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Platform Fee</span>
                <span>{formatPrice(order.commissionAmount)}</span>
              </div>
              <div className="border-t pt-3">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-primary-600">
                    {formatPrice(order.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Order notes */}
            {order.notes && (
              <div className="mt-6 border-t pt-4">
                <h3 className="mb-2 font-semibold">Order Notes</h3>
                <p className="text-sm text-gray-600">{order.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Generate metadata
export async function generateMetadata({ params }: { params: { id: string } }) {
  return {
    title: `Order Details | Marketplace`,
    description: 'View your order details',
  }
}
