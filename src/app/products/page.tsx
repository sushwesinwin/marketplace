import { ProductCard } from '@/components/product/product-card'
import { ShoppingBag } from 'lucide-react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

interface SearchParams {
  search?: string
  categoryId?: string
  minPrice?: string
  maxPrice?: string
  sortBy?: string
  sortOrder?: string
  page?: string
}

async function getProducts(searchParams: SearchParams) {
  try {
    const params = new URLSearchParams()

    if (searchParams.search) params.append('search', searchParams.search)
    if (searchParams.categoryId) params.append('categoryId', searchParams.categoryId)
    if (searchParams.minPrice) params.append('minPrice', searchParams.minPrice)
    if (searchParams.maxPrice) params.append('maxPrice', searchParams.maxPrice)
    if (searchParams.sortBy) params.append('sortBy', searchParams.sortBy)
    if (searchParams.sortOrder) params.append('sortOrder', searchParams.sortOrder)
    if (searchParams.page) params.append('page', searchParams.page)
    params.append('limit', '20')

    const response = await fetch(`${API_URL}/products?${params.toString()}`, {
      next: { revalidate: 30 },
    })

    if (!response.ok) {
      return { data: [], meta: { total: 0, page: 1, limit: 20, totalPages: 0 } }
    }

    return response.json()
  } catch (error) {
    console.error('Error fetching products:', error)
    return { data: [], meta: { total: 0, page: 1, limit: 20, totalPages: 0 } }
  }
}

async function getCategories() {
  try {
    const response = await fetch(`${API_URL}/categories`, {
      next: { revalidate: 300 },
    })
    if (!response.ok) return []
    return response.json()
  } catch (error) {
    return []
  }
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const [productsData, categories] = await Promise.all([
    getProducts(searchParams),
    getCategories(),
  ])

  const { data: products, meta } = productsData

  return (
    <div className="container py-8">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">All Products</h1>
        <p className="mt-2 text-gray-600">
          Browse our wide selection of products from trusted sellers
        </p>
      </div>

      <div className="flex gap-8">
        {/* Sidebar filters */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-4 space-y-6">
            {/* Categories filter */}
            <div className="rounded-lg border bg-white p-4">
              <h3 className="mb-3 font-semibold">Categories</h3>
              <ul className="space-y-2">
                <li>
                  <a
                    href="/products"
                    className={`text-sm ${!searchParams.categoryId ? 'font-medium text-primary-600' : 'text-gray-600 hover:text-gray-900'}`}
                  >
                    All Categories
                  </a>
                </li>
                {categories.map((category: any) => (
                  <li key={category.id}>
                    <a
                      href={`/products?categoryId=${category.id}`}
                      className={`text-sm ${searchParams.categoryId === category.id ? 'font-medium text-primary-600' : 'text-gray-600 hover:text-gray-900'}`}
                    >
                      {category.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Sort options */}
            <div className="rounded-lg border bg-white p-4">
              <h3 className="mb-3 font-semibold">Sort By</h3>
              <ul className="space-y-2">
                <li>
                  <a href="/products?sortBy=createdAt&sortOrder=desc" className="text-sm text-gray-600 hover:text-gray-900">
                    Newest First
                  </a>
                </li>
                <li>
                  <a href="/products?sortBy=price&sortOrder=asc" className="text-sm text-gray-600 hover:text-gray-900">
                    Price: Low to High
                  </a>
                </li>
                <li>
                  <a href="/products?sortBy=price&sortOrder=desc" className="text-sm text-gray-600 hover:text-gray-900">
                    Price: High to Low
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </aside>

        {/* Products grid */}
        <div className="flex-1">
          {/* Results count */}
          <div className="mb-4 text-sm text-gray-600">
            Showing {products.length} of {meta.total} products
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {products.map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border bg-white p-12 text-center">
              <ShoppingBag className="mx-auto h-16 w-16 text-gray-400" />
              <h2 className="mt-4 text-xl font-semibold">No products found</h2>
              <p className="mt-2 text-gray-600">
                Try adjusting your filters or search terms
              </p>
            </div>
          )}

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <div className="mt-8 flex justify-center gap-2">
              {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((page) => (
                <a
                  key={page}
                  href={`/products?page=${page}${searchParams.categoryId ? `&categoryId=${searchParams.categoryId}` : ''}`}
                  className={`rounded-lg px-4 py-2 ${
                    page === meta.page
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {page}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export const metadata = {
  title: 'Products | Marketplace',
  description: 'Browse all products on our marketplace',
}
