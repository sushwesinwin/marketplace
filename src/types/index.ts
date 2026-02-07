import { User, Product, Category, Order, OrderItem, SellerProfile } from '@prisma/client'

export type SafeUser = Omit<User, 'password'>

export type ProductWithSeller = Product & {
  seller: SellerProfile
  category: Category | null
}

export type OrderWithItems = Order & {
  items: (OrderItem & {
    product: Product
    seller: SellerProfile
  })[]
  user: SafeUser
}

export type SellerWithProducts = SellerProfile & {
  products: Product[]
  user: SafeUser
}

export interface CartItemType {
  id: string
  productId: string
  product: ProductWithSeller
  quantity: number
}

export interface CheckoutData {
  addressId: string
  paymentMethod: 'KPAY' | 'WAVE' | 'COD'
  notes?: string
}
