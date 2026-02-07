# Part 1: Project Setup & Configuration

## Overview

Your marketplace is built with modern web technologies that work together to create a full-stack application. Let's understand each part!

## 🏗️ Tech Stack Explained

### Frontend Technologies

#### **Next.js 14 (App Router)**
- **What it is**: A React framework that makes building web apps easier
- **Why we use it**:
  - Server-side rendering (faster page loads)
  - Built-in routing (no need for react-router)
  - API routes (backend and frontend in one project)
  - App Router (new, more powerful way to structure apps)

#### **React 18**
- **What it is**: A JavaScript library for building user interfaces
- **Why we use it**:
  - Component-based (build UIs with reusable pieces)
  - Reactive (UI updates automatically when data changes)
  - Large ecosystem (tons of libraries and resources)

#### **TypeScript**
- **What it is**: JavaScript with type checking
- **Why we use it**:
  ```typescript
  // Without TypeScript (JavaScript)
  function addUser(name, age) {
    // What if someone passes a number as name? 🤷‍♂️
  }

  // With TypeScript
  function addUser(name: string, age: number) {
    // TypeScript will warn you if you pass wrong types! ✅
  }
  ```

#### **Tailwind CSS**
- **What it is**: A utility-first CSS framework
- **Why we use it**:
  ```tsx
  // Traditional CSS
  <div className="custom-button">Click me</div>
  // Need to write CSS file: .custom-button { padding: 10px; ... }

  // Tailwind CSS
  <div className="px-4 py-2 bg-blue-500 rounded">Click me</div>
  // Styles right in the className! No separate CSS file needed
  ```

### Backend Technologies

#### **Prisma ORM**
- **What it is**: A modern database toolkit
- **Why we use it**:
  - Type-safe database queries (TypeScript support)
  - Easy migrations (update database structure)
  - Intuitive syntax (easier than raw SQL)
  ```typescript
  // Raw SQL (old way)
  db.query('SELECT * FROM users WHERE id = ?', [userId])

  // Prisma (modern way)
  await prisma.user.findUnique({ where: { id: userId } })
  ```

#### **PostgreSQL**
- **What it is**: A powerful relational database
- **Why we use it**:
  - Reliable and battle-tested
  - Supports complex queries
  - ACID compliant (data integrity)
  - Great for e-commerce data

#### **NextAuth.js**
- **What it is**: Authentication library for Next.js
- **Why we use it**:
  - Handles login/logout securely
  - Session management
  - Password hashing
  - Easy to set up

### State Management

#### **Zustand**
- **What it is**: A small, fast state management library
- **Why we use it**:
  ```typescript
  // Shopping cart state accessible from any component
  const { items, addToCart } = useCartStore()

  // No complex setup like Redux
  // Less boilerplate code
  // Easy to understand
  ```

## 📁 Project Structure

```
marketplace/
├── src/                          # Source code (where you write your code)
│   ├── app/                      # Next.js App Router pages and routes
│   │   ├── (auth)/              # Auth routes (login, register)
│   │   ├── api/                 # Backend API routes
│   │   ├── cart/                # Shopping cart page
│   │   ├── checkout/            # Checkout page
│   │   ├── products/            # Products listing page
│   │   ├── product/[slug]/      # Individual product pages (dynamic)
│   │   ├── orders/              # User orders page
│   │   ├── become-seller/       # Seller registration page
│   │   ├── layout.tsx           # Root layout (wraps all pages)
│   │   └── page.tsx             # Homepage
│   │
│   ├── components/               # Reusable React components
│   │   ├── ui/                  # Basic UI components (buttons, inputs)
│   │   ├── layout/              # Layout components (header, footer)
│   │   ├── product/             # Product-specific components
│   │   ├── cart/                # Cart-specific components
│   │   └── seller/              # Seller-specific components
│   │
│   ├── lib/                      # Utility functions and configurations
│   │   ├── prisma.ts            # Database connection
│   │   ├── auth.ts              # Auth configuration
│   │   └── utils.ts             # Helper functions
│   │
│   └── types/                    # TypeScript type definitions
│       ├── index.ts             # Shared types
│       └── next-auth.d.ts       # NextAuth type extensions
│
├── prisma/                       # Database schema and migrations
│   └── schema.prisma            # Database structure definition
│
├── public/                       # Static files (images, icons)
│
├── docs/                         # Documentation (you're here!)
│
├── .env.example                  # Example environment variables
├── package.json                  # Project dependencies
├── tsconfig.json                 # TypeScript configuration
├── tailwind.config.ts           # Tailwind CSS configuration
└── next.config.js               # Next.js configuration
```

### Understanding the App Router Structure

Next.js App Router uses folder structure for routing:

```
app/
├── page.tsx                 → Homepage (/)
├── products/
│   └── page.tsx            → Products page (/products)
├── product/
│   └── [slug]/
│       └── page.tsx        → Dynamic product page (/product/nike-shoes)
└── cart/
    └── page.tsx            → Cart page (/cart)
```

**Key concepts**:
- `page.tsx` creates a page
- Folder names become URL paths
- `[slug]` creates dynamic routes (like product IDs)
- `(auth)` groups routes without adding to URL

## 🔧 Environment Variables

Create a `.env` file with these variables:

```bash
# Database Connection
# This tells Prisma where your PostgreSQL database is
DATABASE_URL="postgresql://user:password@localhost:5432/marketplace"

# NextAuth Configuration
# Used to encrypt session tokens (keep this secret!)
NEXTAUTH_SECRET="your-secret-key-here"

# Your website URL (used for callbacks)
NEXTAUTH_URL="http://localhost:3000"

# Cloudinary (for image uploads)
# Sign up at cloudinary.com to get these
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

**Why we need these**:
- `DATABASE_URL`: Connects app to database
- `NEXTAUTH_SECRET`: Encrypts user sessions securely
- `NEXTAUTH_URL`: Tells NextAuth where your app is running
- Cloudinary variables: For storing product images in the cloud

## 🚀 Development Commands

```bash
# Install all dependencies (packages needed for the project)
npm install

# Generate Prisma client (creates TypeScript types from database schema)
npm run db:generate

# Push database schema (creates tables in your database)
npm run db:push

# Start development server (runs your app on http://localhost:3000)
npm run dev

# Open Prisma Studio (visual database browser)
npm run db:studio

# Seed database (add sample data for testing)
npm run db:seed
```

### What happens when you run `npm run dev`?

1. **Next.js starts** on port 3000
2. **TypeScript compiles** your code
3. **Tailwind CSS** processes your styles
4. **Hot reload** watches for changes (auto-refresh when you save)
5. **App is ready** at http://localhost:3000

## 📦 Key Dependencies Explained

### Production Dependencies (needed to run the app)

```json
{
  "next": "14.2.20",              // Next.js framework
  "react": "^18.3.1",             // React library
  "next-auth": "^4.24.11",        // Authentication
  "@prisma/client": "^6.3.0",     // Database client
  "bcryptjs": "^2.4.3",           // Password hashing
  "zod": "^3.24.1",               // Form validation
  "zustand": "^5.0.3",            // State management
  "lucide-react": "^0.474.0",     // Icon library
  "tailwind-merge": "^2.6.0"      // Merge Tailwind classes
}
```

### Development Dependencies (needed to develop)

```json
{
  "typescript": "^5.7.3",         // TypeScript compiler
  "prisma": "^6.3.0",             // Database toolkit
  "tailwindcss": "^3.4.17"        // CSS framework
}
```

## 🎓 Learning Path

To understand how it all works together:

1. **Start with a simple page** → Look at `src/app/page.tsx`
2. **See how components work** → Check `src/components/ui/button.tsx`
3. **Understand data flow** → Follow how a product is fetched and displayed
4. **Learn API routes** → Look at `src/app/api/register/route.ts`

## Next Steps

Continue to [Part 2: Authentication System](./02-authentication.md) to learn how user login and registration works!
