import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { authOptions } from '@/lib/auth'
import { ProductForm } from '@/components/seller/product-form'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

// Fetch categories from NestJS API
async function getCategories() {
  try {
    const response = await fetch(`${API_URL}/categories`, {
      next: { revalidate: 300 },
    })
    if (!response.ok) return []
    return response.json()
  } catch (error) {
    console.error('Error fetching categories:', error)
    return []
  }
}

// Fetch seller profile from NestJS API
async function getSellerProfile(accessToken: string) {
  try {
    const response = await fetch(`${API_URL}/sellers/profile`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      next: { revalidate: 60 },
    })
    if (!response.ok) return null
    return response.json()
  } catch (error) {
    console.error('Error fetching seller profile:', error)
    return null
  }
}

// Add product page - Server Component
export default async function AddProductPage() {
  // Check authentication
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login?callbackUrl=/seller/products/new')
  }

  // Check if user is a seller
  if (session.user.role !== 'SELLER') {
    redirect('/become-seller')
  }

  // Fetch seller profile from NestJS API
  const sellerProfile = await getSellerProfile(session.user.accessToken || '')

  if (!sellerProfile) {
    redirect('/become-seller')
  }

  // Fetch categories for dropdown
  const categories = await getCategories()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b bg-white">
        <div className="container py-6">
          <Link
            href="/seller/dashboard"
            className="mb-4 inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold">Add New Product</h1>
          <p className="mt-2 text-gray-600">
            Fill in the details below to list your product on the marketplace
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="container py-8">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-lg border bg-white p-8 shadow-sm">
            {/* Pass seller ID, categories, and access token to the form */}
            <ProductForm
              sellerId={sellerProfile.id}
              categories={categories}
              accessToken={session.user.accessToken || ''}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// Metadata
export const metadata = {
  title: 'Add Product | Seller Dashboard',
  description: 'Add a new product to your shop',
}
