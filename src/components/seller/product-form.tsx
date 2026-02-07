'use client' // Client component for form interactivity

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { X, Plus, ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

interface Category {
  id: string
  name: string
  slug: string
}

interface ProductFormProps {
  sellerId: string
  categories: Category[]
  accessToken: string
}

export function ProductForm({ sellerId, categories, accessToken }: ProductFormProps) {
  const router = useRouter()

  // Form state - stores all product data
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    comparePrice: '',
    stock: '',
    categoryId: '',
    images: [''], // Array of image URLs
    isActive: true,
    isFeatured: false,
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Handle text input changes
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Handle checkbox changes
  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: checked,
    }))
  }

  // Handle image URL changes
  const handleImageChange = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.map((img, i) => (i === index ? value : img)),
    }))
  }

  // Add new image URL field
  const addImageField = () => {
    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, ''],
    }))
  }

  // Remove image URL field
  const removeImageField = (index: number) => {
    if (formData.images.length > 1) {
      setFormData((prev) => ({
        ...prev,
        images: prev.images.filter((_, i) => i !== index),
      }))
    }
  }

  // Validate form before submission
  const validateForm = () => {
    // Product name is required
    if (!formData.name.trim()) {
      return 'Product name is required'
    }

    // Price must be a positive number
    const price = parseFloat(formData.price)
    if (isNaN(price) || price <= 0) {
      return 'Price must be a positive number'
    }

    // Compare price must be greater than price (if provided)
    if (formData.comparePrice) {
      const comparePrice = parseFloat(formData.comparePrice)
      if (isNaN(comparePrice)) {
        return 'Compare price must be a valid number'
      }
      if (comparePrice <= price) {
        return 'Compare price must be greater than regular price'
      }
    }

    // Stock must be a non-negative integer
    const stock = parseInt(formData.stock)
    if (isNaN(stock) || stock < 0) {
      return 'Stock must be a non-negative number'
    }

    // At least one image URL is required
    const validImages = formData.images.filter((img) => img.trim())
    if (validImages.length === 0) {
      return 'At least one product image is required'
    }

    return null // No errors
  }

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Validate form
    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setIsSubmitting(true)

    try {
      // Filter out empty image URLs
      const validImages = formData.images.filter((img) => img.trim())

      // Prepare data for API
      const productData = {
        sellerId,
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        price: parseFloat(formData.price),
        comparePrice: formData.comparePrice ? parseFloat(formData.comparePrice) : null,
        stock: parseInt(formData.stock),
        categoryId: formData.categoryId || null,
        images: validImages,
        isActive: formData.isActive,
        isFeatured: formData.isFeatured,
      }

      // Call NestJS API to create product
      const response = await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(productData),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to create product')
      }

      const product = await response.json()

      // Success! Redirect to product page
      router.push(`/product/${product.slug}`)
      router.refresh() // Refresh to update dashboard
    } catch (err: any) {
      setError(err.message)
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Product Name */}
      <Input
        label="Product Name *"
        name="name"
        value={formData.name}
        onChange={handleChange}
        placeholder="e.g., Nike Air Max 2024"
        required
      />

      {/* Description */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Description
        </label>
        <Textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Describe your product features, specifications, and benefits..."
          rows={5}
        />
        <p className="mt-1 text-xs text-gray-500">
          Provide detailed information to help customers make informed decisions
        </p>
      </div>

      {/* Pricing Section */}
      <div className="rounded-lg border bg-gray-50 p-4">
        <h3 className="mb-4 font-semibold">Pricing</h3>
        <div className="grid gap-4 md:grid-cols-2">
          {/* Regular Price */}
          <Input
            label="Price (MMK) *"
            name="price"
            type="number"
            min="0"
            step="1"
            value={formData.price}
            onChange={handleChange}
            placeholder="50000"
            required
          />

          {/* Compare Price (for discounts) */}
          <Input
            label="Compare Price (MMK)"
            name="comparePrice"
            type="number"
            min="0"
            step="1"
            value={formData.comparePrice}
            onChange={handleChange}
            placeholder="75000"
          />
        </div>
        <p className="mt-2 text-xs text-gray-600">
          💡 <strong>Tip:</strong> Compare price shows the original price and displays
          a discount badge. Example: Price 50,000 / Compare 75,000 = 33% OFF
        </p>
      </div>

      {/* Inventory Section */}
      <div className="rounded-lg border bg-gray-50 p-4">
        <h3 className="mb-4 font-semibold">Inventory</h3>
        <Input
          label="Stock Quantity *"
          name="stock"
          type="number"
          min="0"
          step="1"
          value={formData.stock}
          onChange={handleChange}
          placeholder="100"
          required
        />
        <p className="mt-2 text-xs text-gray-600">
          Number of units available for sale. Set to 0 to mark as out of stock.
        </p>
      </div>

      {/* Category */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Category
        </label>
        <Select
          name="categoryId"
          value={formData.categoryId}
          onChange={handleChange}
        >
          <option value="">Select a category (optional)</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
      </div>

      {/* Product Images Section */}
      <div className="rounded-lg border bg-gray-50 p-4">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold">Product Images</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addImageField}
            disabled={formData.images.length >= 5}
          >
            <Plus className="mr-1 h-4 w-4" />
            Add Image
          </Button>
        </div>

        <div className="space-y-3">
          {formData.images.map((image, index) => (
            <div key={index} className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  label={index === 0 ? 'Main Image URL *' : `Image ${index + 1} URL`}
                  value={image}
                  onChange={(e) => handleImageChange(index, e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  required={index === 0}
                />
                <ImageIcon className="absolute right-3 top-9 h-5 w-5 text-gray-400" />
              </div>
              {formData.images.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeImageField(index)}
                  className="mt-6 text-red-600 hover:text-red-700"
                  aria-label="Remove image"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50 p-3">
          <p className="text-xs text-blue-800">
            <strong>📸 Image Tips:</strong> Use high-quality images (800x800px or larger).
            First image is the main product photo. You can add up to 5 images.
          </p>
          <p className="mt-1 text-xs text-blue-700">
            For now, paste direct image URLs. Full image upload coming soon!
          </p>
        </div>
      </div>

      {/* Visibility Settings */}
      <div className="rounded-lg border bg-gray-50 p-4">
        <h3 className="mb-4 font-semibold">Visibility Settings</h3>
        <div className="space-y-3">
          {/* Active checkbox */}
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleCheckboxChange}
              className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <div>
              <span className="font-medium">Active</span>
              <p className="text-sm text-gray-600">
                Product is visible and available for purchase
              </p>
            </div>
          </label>

          {/* Featured checkbox */}
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              name="isFeatured"
              checked={formData.isFeatured}
              onChange={handleCheckboxChange}
              className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <div>
              <span className="font-medium">Featured</span>
              <p className="text-sm text-gray-600">
                Show this product in the featured section on homepage
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-4">
        <Button
          type="submit"
          size="lg"
          className="flex-1"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Creating Product...' : 'Create Product'}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => router.back()}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
      </div>

      {/* Info note */}
      <p className="text-center text-xs text-gray-500">
        By creating a product, you agree to our seller terms and conditions.
        Products may be subject to review before appearing on the marketplace.
      </p>
    </form>
  )
}
