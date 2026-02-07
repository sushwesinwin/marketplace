'use client' // Client component for form interactivity

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

interface SellerRegistrationFormProps {
  userId: string
}

export function SellerRegistrationForm({ userId }: SellerRegistrationFormProps) {
  const router = useRouter()

  // Form state
  const [formData, setFormData] = useState({
    shopName: '',
    description: '',
    kpayNumber: '',
    waveNumber: '',
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Handle input changes
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      // Validate shop name
      if (!formData.shopName.trim()) {
        throw new Error('Shop name is required')
      }

      // At least one payment method required
      if (!formData.kpayNumber && !formData.waveNumber) {
        throw new Error('Please provide at least one payment method (KPay or Wave)')
      }

      // Call API to create seller profile
      const response = await fetch('/api/seller/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to create seller profile')
      }

      // Success! Redirect to seller dashboard
      router.push('/seller/dashboard')
      router.refresh() // Refresh to update session
    } catch (err: any) {
      setError(err.message)
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Shop name */}
      <Input
        label="Shop Name *"
        name="shopName"
        value={formData.shopName}
        onChange={handleChange}
        placeholder="Enter your shop name"
        required
      />

      {/* Description */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Shop Description
        </label>
        <Textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Tell customers about your shop and products..."
          rows={4}
        />
      </div>

      {/* Payment methods section */}
      <div className="rounded-lg border bg-gray-50 p-4">
        <h3 className="mb-4 font-semibold">Payment Information</h3>
        <p className="mb-4 text-sm text-gray-600">
          Provide at least one payment method to receive your earnings. We support
          KBZ Pay and Wave Money.
        </p>

        <div className="space-y-4">
          {/* KPay number */}
          <Input
            label="KBZ Pay Number"
            name="kpayNumber"
            value={formData.kpayNumber}
            onChange={handleChange}
            placeholder="09xxxxxxxxx"
            type="tel"
          />

          {/* Wave number */}
          <Input
            label="Wave Money Number"
            name="waveNumber"
            value={formData.waveNumber}
            onChange={handleChange}
            placeholder="09xxxxxxxxx"
            type="tel"
          />
        </div>
      </div>

      {/* Commission info */}
      <div className="rounded-lg border border-primary-200 bg-primary-50 p-4">
        <h4 className="font-semibold text-primary-900">Commission Structure</h4>
        <p className="mt-2 text-sm text-primary-800">
          We charge a 10% commission on each sale. For example, if you sell an item
          for 100,000 MMK, you'll receive 90,000 MMK and the platform keeps 10,000 MMK.
        </p>
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Submit button */}
      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Creating Your Shop...' : 'Create Seller Account'}
      </Button>

      {/* Terms note */}
      <p className="text-center text-xs text-gray-600">
        By creating a seller account, you agree to our Terms of Service and Seller Agreement
      </p>
    </form>
  )
}
