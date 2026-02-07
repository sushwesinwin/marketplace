import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { SellerRegistrationForm } from '@/components/seller/seller-registration-form'
import { Store, TrendingUp, Users, DollarSign } from 'lucide-react'
import prisma from '@/lib/prisma'

// Server component
export default async function BecomeSellerPage() {
  // Check if user is logged in
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login?callbackUrl=/become-seller')
  }

  // Check if user already has a seller profile
  const existingProfile = await prisma.sellerProfile.findUnique({
    where: { userId: session.user.id },
  })

  // If already a seller, redirect to dashboard
  if (existingProfile) {
    redirect('/seller/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 py-16 text-white">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold md:text-5xl">
              Start Selling on Our Marketplace
            </h1>
            <p className="mt-4 text-lg text-primary-100">
              Join thousands of sellers and grow your business with our trusted platform
            </p>
          </div>
        </div>
      </div>

      {/* Benefits section */}
      <div className="border-b bg-white py-12">
        <div className="container">
          <h2 className="mb-8 text-center text-2xl font-bold">
            Why Sell With Us?
          </h2>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-100">
                <Store className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="mt-4 font-semibold">Easy Setup</h3>
              <p className="mt-2 text-sm text-gray-600">
                Get your shop up and running in minutes with our simple process
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-100">
                <Users className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="mt-4 font-semibold">Large Audience</h3>
              <p className="mt-2 text-sm text-gray-600">
                Reach thousands of potential customers actively looking to buy
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-100">
                <DollarSign className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="mt-4 font-semibold">Low Fees</h3>
              <p className="mt-2 text-sm text-gray-600">
                Only 10% commission on sales - keep more of what you earn
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-100">
                <TrendingUp className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="mt-4 font-semibold">Grow Your Business</h3>
              <p className="mt-2 text-sm text-gray-600">
                Access tools and analytics to help your business succeed
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Registration form */}
      <div className="py-12">
        <div className="container">
          <div className="mx-auto max-w-2xl">
            <div className="rounded-lg border bg-white p-8 shadow-sm">
              <h2 className="mb-6 text-2xl font-bold">Create Your Seller Account</h2>
              <SellerRegistrationForm userId={session.user.id} />
            </div>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="border-t bg-white py-12">
        <div className="container">
          <h2 className="mb-8 text-center text-2xl font-bold">How It Works</h2>
          <div className="mx-auto max-w-4xl">
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-600 text-lg font-bold text-white">
                  1
                </div>
                <div>
                  <h3 className="font-semibold">Create Your Shop Profile</h3>
                  <p className="mt-1 text-gray-600">
                    Fill out the registration form with your shop details and payment information
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-600 text-lg font-bold text-white">
                  2
                </div>
                <div>
                  <h3 className="font-semibold">List Your Products</h3>
                  <p className="mt-1 text-gray-600">
                    Add your products with photos, descriptions, and pricing
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-600 text-lg font-bold text-white">
                  3
                </div>
                <div>
                  <h3 className="font-semibold">Start Selling</h3>
                  <p className="mt-1 text-gray-600">
                    Receive orders, ship products, and get paid through your preferred payment method
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-600 text-lg font-bold text-white">
                  4
                </div>
                <div>
                  <h3 className="font-semibold">Grow Your Business</h3>
                  <p className="mt-1 text-gray-600">
                    Use our analytics and tools to understand your customers and increase sales
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Metadata
export const metadata = {
  title: 'Become a Seller | Marketplace',
  description: 'Start selling on our marketplace platform',
}
