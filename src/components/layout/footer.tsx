import Link from 'next/link'
import { Store } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t bg-gray-50">
      <div className="container py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <Store className="h-8 w-8 text-primary-600" />
              <span className="text-xl font-bold">Marketplace</span>
            </Link>
            <p className="mt-4 text-sm text-gray-600">
              Your trusted multi-vendor marketplace for quality products.
            </p>
          </div>

          <div>
            <h3 className="font-semibold">Quick Links</h3>
            <ul className="mt-4 space-y-2 text-sm text-gray-600">
              <li><Link href="/products" className="hover:text-primary-600">All Products</Link></li>
              <li><Link href="/categories" className="hover:text-primary-600">Categories</Link></li>
              <li><Link href="/sellers" className="hover:text-primary-600">Sellers</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold">For Sellers</h3>
            <ul className="mt-4 space-y-2 text-sm text-gray-600">
              <li><Link href="/become-seller" className="hover:text-primary-600">Become a Seller</Link></li>
              <li><Link href="/seller/login" className="hover:text-primary-600">Seller Login</Link></li>
              <li><Link href="/seller-guide" className="hover:text-primary-600">Seller Guide</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold">Support</h3>
            <ul className="mt-4 space-y-2 text-sm text-gray-600">
              <li><Link href="/contact" className="hover:text-primary-600">Contact Us</Link></li>
              <li><Link href="/faq" className="hover:text-primary-600">FAQ</Link></li>
              <li><Link href="/terms" className="hover:text-primary-600">Terms & Conditions</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t pt-8 text-center text-sm text-gray-600">
          <p>&copy; {new Date().getFullYear()} Marketplace. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
