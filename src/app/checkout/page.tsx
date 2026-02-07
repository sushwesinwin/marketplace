import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { CheckoutForm } from '@/components/checkout/checkout-form'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

// Fetch user's addresses from NestJS API
async function getUserAddresses(accessToken: string) {
  try {
    const response = await fetch(`${API_URL}/users/addresses`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      next: { revalidate: 60 },
    })
    if (!response.ok) return []
    return response.json()
  } catch (error) {
    console.error('Error fetching addresses:', error)
    return []
  }
}

// Server component - handles authentication and data fetching
export default async function CheckoutPage() {
  // Check if user is logged in
  const session = await getServerSession(authOptions)

  // If not logged in, redirect to login page
  // callbackUrl sends them back here after login
  if (!session) {
    redirect('/login?callbackUrl=/checkout')
  }

  // Fetch user's saved addresses from NestJS API
  const addresses = await getUserAddresses(session.user.accessToken || '')

  return (
    <div className="container py-8">
      <h1 className="mb-8 text-3xl font-bold">Checkout</h1>

      {/* Client component handles the checkout form and logic */}
      <CheckoutForm
        addresses={addresses}
        userId={session.user.id}
        accessToken={session.user.accessToken || ''}
      />
    </div>
  )
}

// Metadata
export const metadata = {
  title: 'Checkout | Marketplace',
  description: 'Complete your purchase',
}
