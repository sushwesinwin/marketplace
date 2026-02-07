# 🏗️ Marketplace Architecture Explained

## ❓ Where is Frontend and Backend?

### The Answer: **They're TOGETHER in the same project!**

This is **NOT** like traditional projects with separate folders:

```
❌ Traditional Separated Project:
project/
├── frontend/        # React app (port 3000)
│   ├── src/
│   └── package.json
│
└── backend/         # Node.js API (port 5000)
    ├── src/
    └── package.json

Problems:
• Two separate servers to run
• CORS configuration needed
• Duplicate code (types, utils)
• Complex deployment
```

```
✅ Our Next.js Full-Stack Project:
marketplace/
└── src/
    ├── app/              # Frontend + Backend together!
    │   ├── page.tsx          # 🎨 Frontend: Homepage
    │   ├── products/         # 🎨 Frontend: Products page
    │   ├── api/              # 🔧 Backend: API routes
    │   │   ├── auth/         # 🔧 Backend: Auth API
    │   │   └── orders/       # 🔧 Backend: Orders API
    │   └── ...
    ├── components/       # 🎨 Frontend: React components
    └── lib/              # 🔧 Backend: Database & utils

Benefits:
✅ One server (port 3000)
✅ No CORS issues
✅ Shared TypeScript types
✅ One deployment
✅ Simpler development
```

## 📊 Visual Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     USER'S BROWSER                          │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │          React UI (Frontend)                         │  │
│  │  • Homepage                                          │  │
│  │  • Product pages                                     │  │
│  │  • Cart                                              │  │
│  │  • Checkout                                          │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                  │
│                          │ HTTP Requests                    │
│                          ▼                                  │
└─────────────────────────────────────────────────────────────┘
                           │
                           │
┌──────────────────────────┼──────────────────────────────────┐
│                    Next.js Server (localhost:3000)          │
│                          │                                  │
│  ┌───────────────────────┼──────────────────────┐          │
│  │      Server Components & Pages (SSR)         │          │
│  │  • Fetch data from database                  │          │
│  │  • Render HTML                                │          │
│  │  • Send to browser                            │          │
│  └──────────────────────────────────────────────┘          │
│                          │                                  │
│  ┌───────────────────────┼──────────────────────┐          │
│  │           API Routes (Backend)               │          │
│  │  • /api/auth         - Authentication        │          │
│  │  • /api/register     - User registration     │          │
│  │  • /api/orders       - Order management      │          │
│  │  • /api/seller/*     - Seller operations     │          │
│  └──────────────────────────────────────────────┘          │
│                          │                                  │
│  ┌───────────────────────┼──────────────────────┐          │
│  │         Prisma ORM (Database Layer)          │          │
│  │  • Type-safe queries                         │          │
│  │  • Migrations                                │          │
│  │  • Connection pooling                        │          │
│  └──────────────────────────────────────────────┘          │
│                          │                                  │
└──────────────────────────┼──────────────────────────────────┘
                           │
                           ▼
                   ┌───────────────┐
                   │  PostgreSQL   │
                   │   Database    │
                   │               │
                   │  • Users      │
                   │  • Products   │
                   │  • Orders     │
                   │  • etc.       │
                   └───────────────┘
```

## 🔄 Request Flow Example

### Example: User views a product

```
1. User clicks product
   ↓
2. Browser navigates to: /product/nike-shoes
   ↓
3. Next.js Server runs: src/app/product/[slug]/page.tsx
   ↓
4. Server Component:
   - Fetches product from database using Prisma
   - Renders HTML with product data
   ↓
5. HTML sent to browser
   ↓
6. Browser displays product page
   ↓
7. User clicks "Add to Cart" (Client Component)
   ↓
8. JavaScript calls: fetch('/api/cart/add')
   ↓
9. API Route: src/app/api/cart/add/route.ts
   - Validates request
   - Updates database
   - Returns response
   ↓
10. Client updates UI (cart count badge)
```

## 📁 Folder Breakdown

### `src/app/` - The Heart of Everything

```
src/app/
│
├── page.tsx                    🎨 FRONTEND: Homepage
├── layout.tsx                  🎨 FRONTEND: Root layout
│
├── products/
│   └── page.tsx                🎨 FRONTEND: Products listing
│
├── product/[slug]/
│   └── page.tsx                🎨 FRONTEND: Product detail
│
├── cart/
│   └── page.tsx                🎨 FRONTEND: Shopping cart
│
├── checkout/
│   └── page.tsx                🎨 FRONTEND: Checkout
│
├── orders/
│   ├── page.tsx                🎨 FRONTEND: Order list
│   └── [id]/page.tsx           🎨 FRONTEND: Order detail
│
├── seller/
│   ├── dashboard/page.tsx      🎨 FRONTEND: Seller dashboard
│   └── products/new/page.tsx   🎨 FRONTEND: Add product
│
└── api/                        🔧 BACKEND: All API routes
    ├── auth/[...nextauth]/
    │   └── route.ts            🔧 BACKEND: Authentication
    │
    ├── register/
    │   └── route.ts            🔧 BACKEND: User registration
    │
    ├── orders/
    │   └── route.ts            🔧 BACKEND: Order operations
    │
    └── seller/
        ├── register/route.ts   🔧 BACKEND: Seller registration
        └── products/route.ts   🔧 BACKEND: Product CRUD
```

### `src/components/` - Reusable UI (Frontend)

```
src/components/
├── ui/                 # Basic UI components
│   ├── button.tsx      # Button component
│   ├── input.tsx       # Input component
│   └── card.tsx        # Card component
│
├── layout/             # Layout components
│   ├── header.tsx      # Site header
│   └── footer.tsx      # Site footer
│
├── product/            # Product-related components
│   ├── product-card.tsx
│   └── add-to-cart-button.tsx
│
└── seller/             # Seller-related components
    ├── product-form.tsx
    └── seller-registration-form.tsx
```

### `src/lib/` - Backend Utilities

```
src/lib/
├── prisma.ts       # Database connection (singleton)
├── auth.ts         # NextAuth configuration
├── store.ts        # Zustand state management (cart)
└── utils.ts        # Helper functions
```

## 🎯 How Next.js Combines Frontend & Backend

### Server Components (Frontend - runs on server)
```typescript
// src/app/products/page.tsx
export default async function ProductsPage() {
  // This runs on the SERVER
  const products = await prisma.product.findMany()

  // Returns HTML to browser
  return <div>{products.map(...)}</div>
}
```

### Client Components (Frontend - runs in browser)
```typescript
// src/components/product/add-to-cart-button.tsx
'use client' // This marks it as Client Component

export function AddToCartButton() {
  // This runs in the BROWSER
  const [loading, setLoading] = useState(false)

  const handleClick = async () => {
    // Call backend API
    await fetch('/api/cart/add', { method: 'POST' })
  }

  return <button onClick={handleClick}>Add to Cart</button>
}
```

### API Routes (Backend - runs on server)
```typescript
// src/app/api/orders/route.ts
export async function POST(request: Request) {
  // This runs on the SERVER
  // This is your backend API

  const session = await getServerSession()
  const order = await prisma.order.create(...)

  return NextResponse.json(order)
}
```

## 🗄️ Database Layer

### Prisma ORM - Database Abstraction

```
Application Code
       ↓
Prisma Client (Type-safe queries)
       ↓
Prisma Engine (Query optimization)
       ↓
PostgreSQL Database
```

**Example:**
```typescript
// Instead of raw SQL:
db.query('SELECT * FROM products WHERE id = ?', [id])

// Use Prisma:
await prisma.product.findUnique({
  where: { id },
  include: { seller: true }
})
// ✅ Type-safe
// ✅ Auto-completion
// ✅ No SQL injection
```

## 🔐 Authentication Flow

```
1. User submits login form
   ↓
2. Frontend calls: signIn() from next-auth/react
   ↓
3. NextAuth.js handles:
   - Password verification (bcrypt)
   - JWT token creation
   - Cookie storage
   ↓
4. User is logged in
   ↓
5. Session available everywhere:
   - Server Components: getServerSession()
   - Client Components: useSession()
   - API Routes: getServerSession()
```

## 🛒 State Management

### Server State (Database)
- Products
- Orders
- User data
- Managed by Prisma

### Client State (Browser)
- Shopping cart
- UI state
- Managed by Zustand

```
Cart Flow:
┌─────────────┐
│   Zustand   │  ← Cart state in browser
│   Store     │
└─────────────┘
      │
      │ When checkout:
      ▼
┌─────────────┐
│ POST        │
│ /api/orders │  ← Create order in database
└─────────────┘
      │
      ▼
┌─────────────┐
│  Database   │  ← Permanent storage
└─────────────┘
```

## 🚀 Deployment Architecture

### Development (npm run dev)
```
http://localhost:3000
       │
   Next.js Dev Server
       │
  ├─ Frontend
  ├─ Backend
  └─ Hot Reload
       │
   PostgreSQL (local or cloud)
```

### Production (Vercel)
```
https://your-app.vercel.app
       │
   Vercel Edge Network (CDN)
       │
   Next.js Serverless Functions
       │
  ├─ Static pages (cached)
  ├─ Server Components (on-demand)
  └─ API Routes (serverless)
       │
   PostgreSQL (Neon/Supabase)
```

## 💡 Key Takeaways

1. **No Separate Frontend/Backend Folders**
   - Everything is in `src/app/`
   - Pages = Frontend
   - `api/` folder = Backend

2. **One Server, Multiple Responsibilities**
   - Serves HTML (Frontend)
   - Handles API requests (Backend)
   - Connects to database (Backend)

3. **Shared Code**
   - Same TypeScript types
   - Same utility functions
   - No duplication

4. **Next.js Handles Routing**
   - File-based routing for pages
   - File-based routing for API

5. **Prisma Connects to Database**
   - Type-safe queries
   - Works from both Server Components and API Routes

## 🎓 Learn More

- Next.js App Router: https://nextjs.org/docs/app
- Server vs Client Components: https://nextjs.org/docs/getting-started/react-essentials
- API Routes: https://nextjs.org/docs/app/building-your-application/routing/route-handlers

---

**Remember:** This is ONE full-stack application, not separate frontend and backend! 🚀
