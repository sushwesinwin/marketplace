'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { ShoppingCart, User, Menu, X, Store, Search } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/lib/store'

export function Header() {
  const { data: session } = useSession()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const cartItems = useCartStore((state) => state.items)
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0)

  return (
    <header className="sticky top-0 z-50 border-b bg-white">
      <div className="container">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <Store className="h-8 w-8 text-primary-600" />
            <span className="text-xl font-bold">Marketplace</span>
          </Link>

          {/* Search - Desktop */}
          <div className="hidden flex-1 max-w-xl mx-8 md:block">
            <form action="/products" method="GET">
              <div className="relative">
                <input
                  type="text"
                  name="search"
                  placeholder="Search products..."
                  className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              </div>
            </form>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-4 md:flex">
            <Link href="/products" className="text-gray-600 hover:text-gray-900">
              Products
            </Link>

            {session?.user ? (
              <>
                {session.user.role === 'SELLER' && (
                  <Link href="/seller/dashboard" className="text-gray-600 hover:text-gray-900">
                    Seller Dashboard
                  </Link>
                )}
                {session.user.role === 'ADMIN' && (
                  <Link href="/admin/dashboard" className="text-gray-600 hover:text-gray-900">
                    Admin
                  </Link>
                )}
                <Link href="/cart" className="relative">
                  <ShoppingCart className="h-6 w-6 text-gray-600" />
                  {cartCount > 0 && (
                    <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-xs text-white">
                      {cartCount}
                    </span>
                  )}
                </Link>
                <div className="relative group">
                  <button className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
                    <User className="h-6 w-6" />
                    <span>{session.user.name}</span>
                  </button>
                  <div className="absolute right-0 top-full hidden w-48 rounded-lg border bg-white py-2 shadow-lg group-hover:block">
                    <Link href="/account" className="block px-4 py-2 hover:bg-gray-100">
                      My Account
                    </Link>
                    <Link href="/orders" className="block px-4 py-2 hover:bg-gray-100">
                      My Orders
                    </Link>
                    {session.user.role === 'BUYER' && (
                      <Link href="/become-seller" className="block px-4 py-2 hover:bg-gray-100">
                        Become a Seller
                      </Link>
                    )}
                    <hr className="my-2" />
                    <button
                      onClick={() => signOut()}
                      className="block w-full px-4 py-2 text-left text-red-600 hover:bg-gray-100"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link href="/cart" className="relative">
                  <ShoppingCart className="h-6 w-6 text-gray-600" />
                  {cartCount > 0 && (
                    <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-xs text-white">
                      {cartCount}
                    </span>
                  )}
                </Link>
                <Link href="/login">
                  <Button variant="outline">Login</Button>
                </Link>
                <Link href="/register">
                  <Button>Sign Up</Button>
                </Link>
              </>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="border-t py-4 md:hidden">
            <form action="/products" method="GET" className="mb-4">
              <input
                type="text"
                name="search"
                placeholder="Search products..."
                className="w-full rounded-lg border border-gray-300 px-4 py-2"
              />
            </form>
            <nav className="flex flex-col gap-2">
              <Link href="/products" className="py-2">Products</Link>
              <Link href="/cart" className="py-2">Cart ({cartCount})</Link>
              {session?.user ? (
                <>
                  {session.user.role === 'SELLER' && (
                    <Link href="/seller/dashboard" className="py-2">Seller Dashboard</Link>
                  )}
                  {session.user.role === 'ADMIN' && (
                    <Link href="/admin/dashboard" className="py-2">Admin</Link>
                  )}
                  <Link href="/account" className="py-2">My Account</Link>
                  <Link href="/orders" className="py-2">My Orders</Link>
                  <button onClick={() => signOut()} className="py-2 text-left text-red-600">
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="py-2">Login</Link>
                  <Link href="/register" className="py-2">Sign Up</Link>
                </>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
