import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import Link from 'next/link'
import { Package, ArrowRight } from 'lucide-react'
import { authOptions } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { formatPrice } from '@/lib/utils'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

// Fetch user's orders from NestJS API
async function getUserOrders(accessToken: string) {
  try {
    const response = await fetch(`${API_URL}/orders`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      next: { revalidate: 30 },
    })

    if (!response.ok) {
      return []
    }

    return response.json()
  } catch (error) {
    console.error('Error fetching orders:', error)
    return []
  }
}

// Server component
export default async function OrdersPage() {
  // Check if user is logged in
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login?callbackUrl=/orders')
  }

  // Fetch user's orders from NestJS API
  const orders = await getUserOrders(session.user.accessToken || '')

  return (
    <div className="container py-8">
      <h1 className="mb-8 text-3xl font-bold">My Orders</h1>

      {orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="block rounded-lg border bg-white p-6 transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {/* Order number and date */}
                  <div className="flex items-center gap-4">
                    <h3 className="font-semibold">
                      Order #{order.orderNumber}
                    </h3>
                    <span className="rounded bg-gray-100 px-2 py-1 text-sm">
                      {order.orderStatus}
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-gray-600">
                    Placed on {new Date(order.createdAt).toLocaleDateString()}
                  </p>

                  {/* Order items count */}
                  <p className="mt-2 text-sm text-gray-600">
                    {order.items.length} item(s)
                  </p>

                  {/* Payment info */}
                  <div className="mt-3 flex gap-4 text-sm">
                    <span>
                      Payment: <span className="font-medium">{order.paymentMethod}</span>
                    </span>
                    <span>
                      Status:{' '}
                      <span
                        className={`font-medium ${
                          order.paymentStatus === 'VERIFIED'
                            ? 'text-green-600'
                            : order.paymentStatus === 'FAILED'
                            ? 'text-red-600'
                            : 'text-orange-600'
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Total amount */}
                <div className="text-right">
                  <p className="text-sm text-gray-600">Total</p>
                  <p className="text-xl font-bold text-primary-600">
                    {formatPrice(order.totalAmount)}
                  </p>
                  <ArrowRight className="ml-auto mt-2 h-5 w-5 text-gray-400" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        // Empty state
        <div className="rounded-lg border bg-white p-12 text-center">
          <Package className="mx-auto h-16 w-16 text-gray-400" />
          <h2 className="mt-4 text-xl font-semibold">No orders yet</h2>
          <p className="mt-2 text-gray-600">
            Start shopping to see your orders here
          </p>
          <Link href="/products" className="mt-6 inline-block">
            <Button>Start Shopping</Button>
          </Link>
        </div>
      )}
    </div>
  )
}

// Metadata
export const metadata = {
  title: 'My Orders | Marketplace',
  description: 'View your order history',
}
