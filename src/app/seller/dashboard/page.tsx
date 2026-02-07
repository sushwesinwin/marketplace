import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import Link from 'next/link'
import { Package, Plus, DollarSign, ShoppingBag, TrendingUp } from 'lucide-react'
import { authOptions } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { formatPrice } from '@/lib/utils'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

// Fetch seller's profile and dashboard data from NestJS API
async function getSellerData(accessToken: string) {
  try {
    // Fetch seller dashboard stats
    const response = await fetch(`${API_URL}/sellers/dashboard`, {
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
    console.error('Error fetching seller data:', error)
    return null
  }
}

// Seller dashboard page
export default async function SellerDashboardPage() {
  // Check authentication
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login?callbackUrl=/seller/dashboard')
  }

  // Check if user is a seller
  if (session.user.role !== 'SELLER') {
    redirect('/become-seller')
  }

  // Fetch seller data from NestJS API
  const sellerData = await getSellerData(session.user.accessToken || '')

  if (!sellerData) {
    redirect('/become-seller')
  }

  const { profile, stats, products } = sellerData

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b bg-white">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Seller Dashboard</h1>
              <p className="mt-1 text-gray-600">{profile.shopName}</p>
            </div>
            <Link href="/seller/products/new">
              <Button size="lg">
                <Plus className="mr-2 h-5 w-5" />
                Add Product
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="container py-8">
        {/* Stats cards */}
        <div className="mb-8 grid gap-6 md:grid-cols-3">
          {/* Total revenue */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-full bg-green-100 p-3">
                  <DollarSign className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Revenue</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatPrice(stats.totalRevenue)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Total orders */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-full bg-blue-100 p-3">
                  <ShoppingBag className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Orders</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {stats.totalOrders}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Total products */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-full bg-purple-100 p-3">
                  <Package className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Products</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {stats.totalProducts}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Products section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">My Products</h2>
              <Link href="/seller/products/new">
                <Button variant="outline">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Product
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {products && products.length > 0 ? (
              <div className="space-y-4">
                {products.map((product: any) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold">{product.name}</h3>
                      <div className="mt-1 flex gap-4 text-sm text-gray-600">
                        <span>Price: {formatPrice(product.price)}</span>
                        <span>Stock: {product.stock}</span>
                        <span>
                          Status:{' '}
                          <span
                            className={
                              product.isActive ? 'text-green-600' : 'text-red-600'
                            }
                          >
                            {product.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/product/${product.slug}`}>
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </Link>
                      <Link href={`/seller/products/${product.id}/edit`}>
                        <Button variant="outline" size="sm">
                          Edit
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              // Empty state
              <div className="py-12 text-center">
                <Package className="mx-auto h-16 w-16 text-gray-400" />
                <h3 className="mt-4 text-lg font-semibold">No products yet</h3>
                <p className="mt-2 text-gray-600">
                  Start by adding your first product
                </p>
                <Link href="/seller/products/new" className="mt-6 inline-block">
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Your First Product
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick actions */}
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <h3 className="font-semibold">Quick Actions</h3>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Link href="/seller/products/new" className="block">
                  <Button variant="outline" className="w-full justify-start">
                    <Plus className="mr-2 h-4 w-4" />
                    Add New Product
                  </Button>
                </Link>
                <Link href="/seller/orders" className="block">
                  <Button variant="outline" className="w-full justify-start">
                    <ShoppingBag className="mr-2 h-4 w-4" />
                    View Orders
                  </Button>
                </Link>
                <Link href="/seller/settings" className="block">
                  <Button variant="outline" className="w-full justify-start">
                    <TrendingUp className="mr-2 h-4 w-4" />
                    Shop Settings
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h3 className="font-semibold">Shop Information</h3>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-gray-600">Shop Name:</span>
                  <p className="font-semibold">{profile.shopName}</p>
                </div>
                {profile.description && (
                  <div>
                    <span className="text-gray-600">Description:</span>
                    <p className="mt-1">{profile.description}</p>
                  </div>
                )}
                <div>
                  <span className="text-gray-600">Commission Rate:</span>
                  <p className="font-semibold">{profile.commissionRate}%</p>
                </div>
                <div>
                  <span className="text-gray-600">Status:</span>
                  <p className="font-semibold text-green-600">
                    {profile.isActive ? 'Active' : 'Inactive'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

// Metadata
export const metadata = {
  title: 'Seller Dashboard | Marketplace',
  description: 'Manage your products and view sales',
}
