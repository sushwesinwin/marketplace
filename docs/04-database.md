# Part 4: Database & Models

## Overview

The database is where all your marketplace data lives - users, products, orders, everything! We use **PostgreSQL** (a relational database) with **Prisma** (an ORM) to make database operations easy and type-safe.

Think of the database like Excel spreadsheets connected together with relationships!

## 🗄️ What is a Relational Database?

### The Spreadsheet Analogy

```
Users Table (Spreadsheet 1):
| id  | email            | name  | role   |
|-----|------------------|-------|--------|
| 1   | john@email.com   | John  | BUYER  |
| 2   | jane@email.com   | Jane  | SELLER |

Orders Table (Spreadsheet 2):
| id  | userId | total  | status  |
|-----|--------|--------|---------|
| 1   | 1      | 50000  | PENDING |
| 2   | 1      | 75000  | SHIPPED |

// userId "connects" Orders to Users!
// Order 1 belongs to User 1 (John)
```

### Why Use Relationships?

```
❌ Bad (without relationships):
Order: {
  id: 1,
  userEmail: "john@email.com",  // What if John changes email?
  userName: "John",              // What if John changes name?
  userPhone: "123456789"         // Data duplication!
}

✅ Good (with relationships):
Order: {
  id: 1,
  userId: 1  // Just reference the user!
}

User: {
  id: 1,
  email: "john@email.com",
  name: "John",
  phone: "123456789"
}
// Single source of truth! No duplication!
```

## 📊 Database Schema Overview

### Entity Relationship Diagram (ERD)

```
User (Buyer/Seller/Admin)
├── has one SellerProfile (if they're a seller)
├── has many Orders
├── has many CartItems
└── has many Addresses

SellerProfile
├── belongs to one User
├── has many Products
└── has many OrderItems (for tracking sales)

Product
├── belongs to one SellerProfile
├── belongs to one Category
├── has many CartItems
└── has many OrderItems

Order
├── belongs to one User
├── has one Address
├── has many OrderItems
└── has one PaymentProof

Category
├── has many Products
├── has one parent Category (optional)
└── has many children Categories
```

## 📋 Models Explained

### User Model

```prisma
model User {
  id            String    @id @default(cuid())  // Unique identifier
  email         String    @unique               // Must be unique
  password      String                          // Hashed password
  name          String
  phone         String?                         // ? means optional
  role          UserRole  @default(BUYER)       // Default role is BUYER
  image         String?
  createdAt     DateTime  @default(now())       // Auto-set creation time
  updatedAt     DateTime  @updatedAt            // Auto-updated

  // Relationships
  sellerProfile SellerProfile?  // User can have one seller profile
  orders        Order[]         // User can have many orders
  cartItems     CartItem[]      // User can have many cart items
  addresses     Address[]       // User can have many addresses

  @@index([email])  // Index for fast email lookups
}
```

**Field Types Explained**:
```typescript
String    // Text (e.g., "John Doe")
Int       // Integer (e.g., 25)
Float     // Decimal number (e.g., 19.99)
Boolean   // true or false
DateTime  // Date and time (e.g., 2024-01-15 10:30:00)
String[]  // Array of strings (e.g., ["image1.jpg", "image2.jpg"])
```

**Special Annotations**:
```prisma
@id                    // Primary key (unique identifier)
@default(cuid())       // Auto-generate unique ID
@unique                // Must be unique across all records
@default(BUYER)        // Default value
@default(now())        // Set to current time
@updatedAt             // Auto-update when record changes
String?                // Optional field (can be null)
```

### UserRole Enum

```prisma
enum UserRole {
  BUYER    // Regular customer
  SELLER   // Vendor who sells products
  ADMIN    // Platform administrator
}
```

**Why use enums?**
```typescript
// Without enum (bad)
user.role = "BUYERR"  // Typo! No error!
user.role = "customer"  // Different format! No consistency!

// With enum (good)
user.role = UserRole.BUYER  // ✅ TypeScript autocomplete!
user.role = UserRole.BUYERR  // ❌ Error! Typo caught!
```

### SellerProfile Model

```prisma
model SellerProfile {
  id              String    @id @default(cuid())
  userId          String    @unique  // One-to-one with User
  shopName        String
  description     String?
  logo            String?
  kpayNumber      String?  // For receiving payments
  waveNumber      String?  // For receiving payments
  commissionRate  Float     @default(10)  // Platform commission %
  isApproved      Boolean   @default(true)
  isActive        Boolean   @default(true)
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  // Relationships
  user            User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  products        Product[]
  orderItems      OrderItem[]

  @@index([userId])
}
```

**Relationship Explained**:
```prisma
user User @relation(fields: [userId], references: [id], onDelete: Cascade)

// Breakdown:
// user          → Name of the relation
// User          → Type (links to User model)
// fields: [userId]     → This model's field
// references: [id]     → User model's field
// onDelete: Cascade    → If User deleted, delete this too
```

**Cascade Delete**:
```
User (id: 1) deleted
        ↓
SellerProfile (userId: 1) automatically deleted!
        ↓
All Products by this seller automatically deleted!

// Like dominos falling - one delete triggers chain reaction
```

### Product Model

```prisma
model Product {
  id          String   @id @default(cuid())
  sellerId    String                    // Which seller owns this
  categoryId  String?                   // Which category
  name        String
  slug        String   @unique          // URL-friendly name
  description String?
  price       Float
  comparePrice Float?                   // Original price (for discounts)
  stock       Int      @default(0)      // How many in stock
  images      String[]                  // Array of image URLs
  isActive    Boolean  @default(true)   // Published or hidden
  isFeatured  Boolean  @default(false)  // Show on homepage
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relationships
  seller      SellerProfile @relation(fields: [sellerId], references: [id], onDelete: Cascade)
  category    Category?     @relation(fields: [categoryId], references: [id])
  cartItems   CartItem[]
  orderItems  OrderItem[]

  @@index([sellerId])
  @@index([categoryId])
  @@index([slug])
  @@index([isActive, isFeatured])  // Composite index
}
```

**Understanding Slug**:
```typescript
// Product name
name: "Nike Air Max 2024"

// Slug (URL-friendly)
slug: "nike-air-max-2024"

// Used in URL
https://marketplace.com/product/nike-air-max-2024

// Why?
// - URLs shouldn't have spaces
// - Easier to share
// - Better for SEO
```

**Array Fields**:
```typescript
// How images array looks in database
images: ["image1.jpg", "image2.jpg", "image3.jpg"]

// Access in code
product.images[0]  // "image1.jpg"
product.images.length  // 3
product.images.map(img => <img src={img} />)
```

**Indexes Explained**:
```prisma
@@index([isActive, isFeatured])

// Without index:
// Query: "Find all active featured products"
// Database: 😰 Scans EVERY product (slow!)

// With index:
// Database: 😎 Uses index (instant!)

// Like a book's index:
// Without: Read every page to find "React"
// With: Look in index, jump to page 42
```

### Category Model (Self-Referencing)

```prisma
model Category {
  id        String    @id @default(cuid())
  name      String
  slug      String    @unique
  image     String?
  parentId  String?  // Can have parent category

  // Self-referencing relationship
  parent    Category?  @relation("CategoryToCategory", fields: [parentId], references: [id])
  children  Category[] @relation("CategoryToCategory")
  products  Product[]
}
```

**Hierarchical Categories**:
```
Electronics (parent)
├── Phones (child of Electronics)
│   ├── iPhones (child of Phones)
│   └── Android (child of Phones)
└── Laptops (child of Electronics)
    ├── Gaming (child of Laptops)
    └── Business (child of Laptops)

Clothing (parent)
├── Men (child)
└── Women (child)
```

**In Database**:
```typescript
// Electronics (top level)
{ id: "1", name: "Electronics", parentId: null }

// Phones (child of Electronics)
{ id: "2", name: "Phones", parentId: "1" }

// iPhones (child of Phones)
{ id: "3", name: "iPhones", parentId: "2" }
```

**Querying Categories**:
```typescript
// Get top-level categories
const topCategories = await prisma.category.findMany({
  where: { parentId: null }
})

// Get category with children
const category = await prisma.category.findUnique({
  where: { slug: "electronics" },
  include: { children: true }
})

// Get category with parent and children
const category = await prisma.category.findUnique({
  where: { id: "3" },
  include: {
    parent: true,     // Get Phones
    children: true    // Get subcategories if any
  }
})
```

### CartItem Model

```prisma
model CartItem {
  id        String   @id @default(cuid())
  userId    String
  productId String
  quantity  Int      @default(1)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@unique([userId, productId])  // User can't have same product twice
  @@index([userId])
}
```

**Unique Constraint**:
```prisma
@@unique([userId, productId])

// Prevents:
CartItem { userId: "1", productId: "A", quantity: 1 }
CartItem { userId: "1", productId: "A", quantity: 2 }  // ❌ Duplicate!

// Instead, update quantity:
CartItem { userId: "1", productId: "A", quantity: 3 }  // ✅ Combined
```

### Order and OrderItem Models

```prisma
model Order {
  id               String        @id @default(cuid())
  orderNumber      String        @unique  // Human-readable order number
  userId           String
  addressId        String
  totalAmount      Float
  commissionAmount Float        // Platform's cut
  paymentMethod    PaymentMethod
  paymentStatus    PaymentStatus @default(PENDING)
  orderStatus      OrderStatus   @default(PENDING)
  notes            String?
  createdAt        DateTime      @default(now())
  updatedAt        DateTime      @updatedAt

  user         User          @relation(fields: [userId], references: [id])
  address      Address       @relation(fields: [addressId], references: [id])
  items        OrderItem[]   // Order has many items
  paymentProof PaymentProof?

  @@index([userId])
  @@index([orderNumber])
  @@index([paymentStatus])
  @@index([orderStatus])
}

model OrderItem {
  id                 String   @id @default(cuid())
  orderId            String
  productId          String
  sellerId           String
  productName        String   // Snapshot (what if product deleted?)
  productImage       String?  // Snapshot
  quantity           Int
  price              Float    // Snapshot (what if price changes?)
  subtotal           Float
  sellerPayout       Float    // What seller gets
  platformCommission Float    // What platform gets
  createdAt          DateTime @default(now())

  order   Order         @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product Product       @relation(fields: [productId], references: [id])
  seller  SellerProfile @relation(fields: [sellerId], references: [id])

  @@index([orderId])
  @@index([sellerId])
}
```

**Why Snapshot Data?**
```typescript
// Bad (just store reference):
OrderItem {
  productId: "1",  // Reference to Product
}

// Later, if product price changes:
Product.price: 10000 → 15000

// Old orders now show wrong price! 😱

// Good (snapshot):
OrderItem {
  productId: "1",
  productName: "Nike Shoes",   // Snapshot
  price: 10000,                // Snapshot
  productImage: "nike.jpg"     // Snapshot
}

// Product changes don't affect old orders! ✅
```

**Commission Calculation Example**:
```typescript
// Product price: 100,000 MMK
// Platform commission rate: 10%

Order calculation:
price:              100,000
quantity:           2
subtotal:           200,000  // price * quantity
platformCommission: 20,000   // subtotal * 0.10
sellerPayout:       180,000  // subtotal - commission

// Seller gets 180,000
// Platform gets 20,000
```

## 🔄 Prisma Client Usage

### Connecting to Database

**File**: `src/lib/prisma.ts`

```typescript
import { PrismaClient } from '@prisma/client'

// Singleton pattern (only one instance)
const globalForPrisma = global as unknown as { prisma: PrismaClient }

export const prisma = globalForPrisma.prisma || new PrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export default prisma
```

**Why Singleton?**
```typescript
// Without singleton (bad):
// Every import creates new connection
import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()  // Connection 1
const prisma2 = new PrismaClient() // Connection 2
const prisma3 = new PrismaClient() // Connection 3
// 😱 Too many connections!

// With singleton (good):
import prisma from '@/lib/prisma'  // Connection 1
import prisma from '@/lib/prisma'  // Same connection 1
import prisma from '@/lib/prisma'  // Same connection 1
// ✅ One connection reused!
```

### CRUD Operations

#### Create

```typescript
// Create a user
const user = await prisma.user.create({
  data: {
    email: "john@email.com",
    password: hashedPassword,
    name: "John Doe",
    role: "BUYER"
  }
})

// Create with nested relations
const seller = await prisma.user.create({
  data: {
    email: "seller@email.com",
    password: hashedPassword,
    name: "Seller Name",
    role: "SELLER",
    sellerProfile: {
      create: {
        shopName: "My Shop",
        description: "Best products!",
        kpayNumber: "09123456789"
      }
    }
  }
})
```

#### Read (Find)

```typescript
// Find one user by unique field
const user = await prisma.user.findUnique({
  where: { email: "john@email.com" }
})

// Find many users
const sellers = await prisma.user.findMany({
  where: { role: "SELLER" }
})

// Find with relations
const user = await prisma.user.findUnique({
  where: { id: userId },
  include: {
    sellerProfile: true,  // Include related data
    orders: true,
    addresses: true
  }
})

// Find with filtering and sorting
const products = await prisma.product.findMany({
  where: {
    isActive: true,
    price: { gte: 10000, lte: 50000 }  // Between 10k and 50k
  },
  orderBy: { createdAt: 'desc' },  // Newest first
  take: 10,  // Limit to 10
  skip: 0    // Offset (for pagination)
})
```

#### Update

```typescript
// Update one user
const updated = await prisma.user.update({
  where: { id: userId },
  data: { name: "New Name" }
})

// Update many
const result = await prisma.product.updateMany({
  where: { sellerId: sellerId },
  data: { isActive: false }  // Deactivate all products
})
```

#### Delete

```typescript
// Delete one
await prisma.user.delete({
  where: { id: userId }
})

// Delete many
await prisma.cartItem.deleteMany({
  where: { userId: userId }
})
```

### Advanced Queries

#### Aggregation

```typescript
// Count products
const count = await prisma.product.count({
  where: { isActive: true }
})

// Sum order totals
const result = await prisma.order.aggregate({
  where: { paymentStatus: "VERIFIED" },
  _sum: { totalAmount: true }
})
// result._sum.totalAmount = total revenue

// Average price
const avg = await prisma.product.aggregate({
  _avg: { price: true }
})
```

#### Transactions

```typescript
// Either all succeed or all fail
await prisma.$transaction(async (tx) => {
  // Deduct stock
  await tx.product.update({
    where: { id: productId },
    data: { stock: { decrement: quantity } }
  })

  // Create order
  const order = await tx.order.create({
    data: { /* order data */ }
  })

  // If either fails, both rollback!
})
```

## 🎓 Key Takeaways

1. **Relational databases** connect data through relationships
2. **Prisma** makes database operations type-safe and easy
3. **Enums** ensure data consistency
4. **Indexes** speed up queries
5. **Cascade delete** maintains data integrity
6. **Snapshots** preserve historical data
7. **Transactions** ensure data consistency
8. **Singleton pattern** prevents too many connections

## Next Steps

Continue to [Part 5: Product System](./05-product-system.md) to learn how products are displayed and managed!
