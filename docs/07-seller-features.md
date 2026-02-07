# Part 7: Seller Features

## Overview

Your marketplace is a **multi-vendor platform**, which means multiple sellers can register and sell their products. This is similar to platforms like Amazon, Etsy, or Shopify where independent sellers have their own shops.

## 🏪 Multi-Vendor Model Explained

### Single Vendor vs Multi-Vendor

```
Single Vendor (Traditional E-commerce):
┌─────────────────────┐
│   One Store Owner   │
│   One Inventory     │
│   One Shop          │
└─────────────────────┘

Multi-Vendor (Marketplace):
┌─────────────────────┐
│  Platform Owner     │ ← Manages platform
├─────────────────────┤
│  Seller 1          │ ← Independent seller
│  Seller 2          │ ← Independent seller
│  Seller 3          │ ← Independent seller
└─────────────────────┘
Each seller has their own:
- Shop profile
- Products
- Inventory
- Sales analytics
```

### How It Works

```
Customer Flow:
User → Browse products from ALL sellers → Add to cart → Checkout
         ↓
Order is split by seller:
- Order Item 1 (from Seller A) → Seller A gets payment
- Order Item 2 (from Seller B) → Seller B gets payment

Platform Flow:
- Takes commission from each sale
- Manages order processing
- Handles customer service
- Provides seller dashboard
```

## 👤 User Roles

### Role Hierarchy

```prisma
enum UserRole {
  BUYER    // Regular customer
  SELLER   // Vendor who can sell products
  ADMIN    // Platform administrator
}
```

**How roles work**:
```typescript
// User can have ONE role at a time
const user = {
  id: "1",
  email: "john@example.com",
  role: "BUYER"  // Initially a buyer
}

// When user becomes seller:
// 1. Create SellerProfile
// 2. Update role to SELLER
user.role = "SELLER"  // Now can access seller dashboard

// Sellers can still buy products!
// Just have additional seller features
```

## 🎯 Becoming a Seller

### Registration Flow

```
User clicks "Become a Seller"
       ↓
Fill out seller registration form:
- Shop name
- Description
- KPay number (for payments)
- Wave number (for payments)
       ↓
Submit form
       ↓
Create SellerProfile in database
       ↓
Update user role to SELLER
       ↓
Redirect to seller dashboard
```

### Seller Profile Structure

```prisma
model SellerProfile {
  id              String    @id @default(cuid())
  userId          String    @unique  // One-to-one with User
  shopName        String
  description     String?
  logo            String?
  kpayNumber      String?  // KPay number for receiving payments
  waveNumber      String?  // Wave number for receiving payments
  commissionRate  Float     @default(10)  // Platform takes 10%
  isApproved      Boolean   @default(true)  // Admin approval
  isActive        Boolean   @default(true)  // Can be deactivated
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  // Relationships
  user            User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  products        Product[]     // All products by this seller
  orderItems      OrderItem[]   // All sales by this seller
}
```

### One-to-One Relationship

```typescript
// User model
model User {
  id String @id
  sellerProfile SellerProfile?  // Optional (? means nullable)
}

// SellerProfile model
model SellerProfile {
  userId String @unique  // Must be unique!
  user   User   @relation(fields: [userId], references: [id])
}

// Result:
// - One User can have 0 or 1 SellerProfile
// - One SellerProfile belongs to exactly 1 User
// - @unique ensures can't create multiple profiles for same user
```

## 💰 Commission System

### How Platform Makes Money

```typescript
// Product sold for 100,000 MMK
// Platform commission rate: 10%

const totalAmount = 100000
const commissionRate = 10  // percent

// Calculate commission
const platformCommission = (totalAmount * commissionRate) / 100
// = (100000 * 10) / 100
// = 10,000 MMK

// Calculate seller payout
const sellerPayout = totalAmount - platformCommission
// = 100000 - 10000
// = 90,000 MMK

// Platform gets: 10,000 MMK
// Seller gets:   90,000 MMK
```

### Commission Calculation Function

**File**: `src/lib/utils.ts`

```typescript
export function calculateCommission(
  amount: number,
  commissionRate: number
): { sellerPayout: number; platformCommission: number } {
  const platformCommission = (amount * commissionRate) / 100
  const sellerPayout = amount - platformCommission
  return { sellerPayout, platformCommission }
}

// Usage:
const { sellerPayout, platformCommission } = calculateCommission(100000, 10)
// sellerPayout: 90000
// platformCommission: 10000
```

### Storing Commission in Orders

```typescript
// When order is created:
const orderItem = await prisma.orderItem.create({
  data: {
    productId: product.id,
    sellerId: seller.id,
    quantity: 2,
    price: 50000,
    subtotal: 100000,  // price * quantity

    // Store commission calculation
    sellerPayout: 90000,         // What seller receives
    platformCommission: 10000,   // What platform receives
  }
})

// Why store both?
// - Easy to see breakdown
// - Can change commission rate later
// - Historical record preserved
```

## 🛍️ Product Management

### Seller-Product Relationship

```prisma
model Product {
  sellerId  String
  seller    SellerProfile @relation(fields: [sellerId], references: [id], onDelete: Cascade)
}

// Every product belongs to exactly one seller
// If seller deleted → all their products deleted (Cascade)
```

### Product Creation Flow

```
Seller Dashboard → "Add Product"
       ↓
Fill out product form:
- Name
- Description
- Price
- Compare price (optional)
- Stock quantity
- Category
- Images
       ↓
Generate slug from name
       ↓
Create product in database
       ↓
Product appears on marketplace
```

### Slug Generation

**File**: `src/lib/utils.ts`

```typescript
export function generateSlug(text: string): string {
  return text
    .toLowerCase()                // "Nike Shoes" → "nike shoes"
    .replace(/[^a-z0-9]+/g, '-')  // Replace non-alphanumeric with "-"
    .replace(/(^-|-$)+/g, '')     // Remove leading/trailing "-"
}

// Examples:
generateSlug("Nike Air Max 2024")      // "nike-air-max-2024"
generateSlug("Apple iPhone 15 Pro!")   // "apple-iphone-15-pro"
generateSlug("Gaming PC - RGB Setup")  // "gaming-pc-rgb-setup"

// Why slugs?
// - URL-friendly: /product/nike-air-max-2024
// - SEO-friendly: Search engines like readable URLs
// - No spaces or special characters
```

### Preventing Duplicate Slugs

```typescript
// Problem: Two products with same name
generateSlug("Nike Shoes")  // "nike-shoes"
generateSlug("Nike Shoes")  // "nike-shoes" (duplicate!)

// Solution: Check if slug exists, add number
let slug = generateSlug(name)
let counter = 1

while (await prisma.product.findUnique({ where: { slug } })) {
  slug = `${generateSlug(name)}-${counter}`
  counter++
}

// Results:
// First product:  "nike-shoes"
// Second product: "nike-shoes-1"
// Third product:  "nike-shoes-2"
```

## 📊 Seller Dashboard Features

### What Sellers Can See

```
Seller Dashboard Sections:

1. Overview
   - Total products
   - Total sales
   - Total revenue
   - Pending orders

2. Products Management
   - List all products
   - Add new product
   - Edit product
   - Delete product
   - Toggle active/inactive

3. Orders Management
   - View orders containing their products
   - Update order status
   - Track shipments

4. Analytics
   - Sales over time
   - Top-selling products
   - Revenue breakdown
   - Commission paid

5. Settings
   - Shop profile
   - Payment info (KPay, Wave)
   - Notifications
```

### Filtering Orders by Seller

```typescript
// Seller should only see orders with their products

// Get all order items for this seller
const sellerOrders = await prisma.orderItem.findMany({
  where: {
    sellerId: seller.id
  },
  include: {
    order: true,      // Get full order details
    product: true     // Get product details
  },
  orderBy: {
    createdAt: 'desc'  // Newest first
  }
})

// Result: Only orders that include this seller's products
```

### Sales Analytics Query

```typescript
// Calculate total revenue for seller
const stats = await prisma.orderItem.aggregate({
  where: {
    sellerId: seller.id,
    order: {
      paymentStatus: 'VERIFIED'  // Only paid orders
    }
  },
  _sum: {
    sellerPayout: true           // Sum of all payouts
  },
  _count: {
    id: true                     // Count of items sold
  }
})

// stats._sum.sellerPayout = total revenue
// stats._count.id = total items sold
```

## 💳 Payment Information

### Why Sellers Need Payment Info

```
Customer buys product → Payment goes to platform → Platform pays seller

In Myanmar, popular payment methods:
- KPay (KBZ Pay)
- Wave Money

Seller provides their phone number for these services
Platform transfers seller's payout to their number
```

### Storing Payment Info

```prisma
model SellerProfile {
  kpayNumber  String?  // Optional: "09123456789"
  waveNumber  String?  // Optional: "09987654321"
}

// Why optional?
// - Seller might only use one method
// - Can update later
// - Different sellers prefer different methods
```

### Security Considerations

```typescript
// ❌ Never expose payment numbers in API responses
// Public API endpoint:
{
  shopName: "My Shop",
  description: "...",
  kpayNumber: "09123456789"  // ❌ Visible to everyone!
}

// ✅ Only show to seller owner or admin
// Check authorization:
if (session.user.id !== seller.userId && session.user.role !== 'ADMIN') {
  // Don't include payment info
  delete sellerData.kpayNumber
  delete sellerData.waveNumber
}
```

## 🔐 Authorization and Access Control

### Protecting Seller Routes

```typescript
// Seller dashboard page
export default async function SellerDashboard() {
  const session = await getServerSession(authOptions)

  // Check if logged in
  if (!session) {
    redirect('/login')
  }

  // Check if user is a seller
  if (session.user.role !== 'SELLER') {
    redirect('/')  // Not authorized
  }

  // User is authenticated and is a seller
  // Show dashboard...
}
```

### Protecting Product Operations

```typescript
// Only seller can edit their own products
export async function updateProduct(productId: string, data: any) {
  const session = await getServerSession(authOptions)

  // Get product with seller info
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { seller: true }
  })

  // Check if current user owns this product
  if (product.seller.userId !== session.user.id) {
    throw new Error('Unauthorized')  // Can't edit other sellers' products
  }

  // User owns product, proceed with update
  return await prisma.product.update({
    where: { id: productId },
    data
  })
}
```

## 📦 Order Management for Sellers

### What Sellers Can Do with Orders

```typescript
// Sellers can update their items' status
enum OrderStatus {
  PENDING      // Order placed
  CONFIRMED    // Seller confirmed
  PROCESSING   // Seller is preparing
  SHIPPED      // Seller shipped
  DELIVERED    // Customer received
  CANCELLED    // Order cancelled
}

// Update order status
const updateOrderItem = async (orderItemId: string, status: OrderStatus) => {
  // Only seller who owns the item can update
  const orderItem = await prisma.orderItem.findUnique({
    where: { id: orderItemId },
    include: { seller: true }
  })

  if (orderItem.seller.userId !== session.user.id) {
    throw new Error('Unauthorized')
  }

  // Update the order
  return await prisma.order.update({
    where: { id: orderItem.orderId },
    data: { orderStatus: status }
  })
}
```

### Multi-Seller Order Complexity

```
Problem: Order has items from multiple sellers

Order #1234:
- Item A (Seller 1) → SHIPPED
- Item B (Seller 2) → PROCESSING
- Item C (Seller 3) → CONFIRMED

What's the overall order status?

Solution: Use most conservative status
- If any item is PENDING → Order is PENDING
- If all items are SHIPPED → Order is SHIPPED
- If all items are DELIVERED → Order is DELIVERED
```

## 🎓 Key Concepts

### 1. Multi-Vendor Architecture

```
Platform provides:
- Infrastructure (website, database)
- Customer traffic
- Payment processing
- Order management

Sellers provide:
- Products
- Inventory
- Fulfillment (shipping)
- Customer service for their products
```

### 2. Commission Model

```
Revenue split:
┌────────────────────────┐
│ Customer pays 100,000  │
└────────┬───────────────┘
         │
    ┌────┴────┐
    │ Platform│
    └────┬────┘
         │
    ┌────┴─────────────┐
    │                  │
┌───▼────┐      ┌──────▼──┐
│ Seller │      │Platform │
│ 90,000 │      │ 10,000  │
└────────┘      └─────────┘
```

### 3. Data Isolation

```typescript
// Each seller can only access their own data

// ✅ Seller's own products
const products = await prisma.product.findMany({
  where: { sellerId: session.seller.id }
})

// ❌ Can't access other sellers' products
// Authorization check prevents this
```

## 📚 Key Takeaways

1. **Multi-vendor** means multiple independent sellers on one platform
2. **One-to-one** relationship between User and SellerProfile
3. **Commission** is calculated and stored for each sale
4. **Slugs** create SEO-friendly URLs
5. **Authorization** ensures sellers only access their own data
6. **Payment info** stored securely, only shown to owner/admin
7. **Order management** can be complex with multiple sellers
8. **Cascade delete** maintains data integrity

## 🎉 Documentation Complete!

You've now learned about all the major parts of your marketplace:
1. ✅ Project setup and tech stack
2. ✅ Authentication system
3. ✅ UI components
4. ✅ Database and models
5. ✅ Product system
6. ✅ Cart and checkout
7. ✅ Seller features

## 🚀 Next Steps for Learning

### Continue Building Your Knowledge

1. **Study the code**
   - Read through each file
   - Follow the data flow
   - Try to understand why things are built this way

2. **Experiment**
   - Make small changes
   - Add new features
   - Break things and fix them (best way to learn!)

3. **Build similar features**
   - Add product reviews
   - Create wishlist functionality
   - Implement search and filters

4. **Learn best practices**
   - Error handling
   - Form validation
   - Performance optimization
   - Security considerations

### Resources

- **Next.js Docs**: https://nextjs.org/docs
- **Prisma Docs**: https://www.prisma.io/docs
- **Tailwind CSS**: https://tailwindcss.com/docs
- **TypeScript**: https://www.typescriptlang.org/docs

### Remember

> "The best way to learn is by building. Make mistakes, fix them, and keep going!"

Good luck with your marketplace journey! 🎊
