# 🚀 Marketplace Setup & Running Guide

## 📁 Project Architecture Explained

### This is a **Full-Stack Next.js Application** (NOT Separated Frontend/Backend)

Unlike traditional projects with separate frontend and backend folders, Next.js combines both in one project:

```
marketplace/
├── src/
│   ├── app/                     # 🎨 FRONTEND (Pages) + 🔧 BACKEND (API Routes)
│   │   ├── page.tsx             # Frontend: Homepage
│   │   ├── products/            # Frontend: Products pages
│   │   ├── cart/                # Frontend: Cart page
│   │   ├── api/                 # 🔧 BACKEND: API endpoints
│   │   │   ├── auth/            # Auth API
│   │   │   ├── orders/          # Orders API
│   │   │   └── seller/          # Seller API
│   │   └── ...
│   │
│   ├── components/              # 🎨 FRONTEND: React components
│   │   ├── ui/                  # UI components
│   │   ├── product/             # Product components
│   │   └── ...
│   │
│   └── lib/                     # 🔧 BACKEND: Utilities & config
│       ├── prisma.ts            # Database connection
│       ├── auth.ts              # Auth configuration
│       └── utils.ts             # Helper functions
│
└── prisma/
    └── schema.prisma            # 🗄️ DATABASE: Schema definition
```

### Why No Separate Backend/Frontend Folders?

**Next.js is a full-stack framework:**
- **Frontend**: React components in `src/app/` and `src/components/`
- **Backend**: API routes in `src/app/api/`
- **Database**: Prisma ORM connects to PostgreSQL

**Benefits:**
- ✅ Simpler project structure
- ✅ Faster development (no CORS issues)
- ✅ Shared code between frontend and backend
- ✅ Better TypeScript integration
- ✅ One deployment (Vercel, etc.)

## 🛠️ Prerequisites

Before running the project, install:

1. **Node.js** (v18 or higher)
   - Download: https://nodejs.org/
   - Check version: `node --version`

2. **PostgreSQL** (v15 or higher)
   - **Option A**: Install locally
     - Mac: `brew install postgresql`
     - Windows: https://www.postgresql.org/download/windows/
     - Linux: `sudo apt install postgresql`

   - **Option B**: Use cloud database (easier!)
     - Neon: https://neon.tech (Free tier available)
     - Supabase: https://supabase.com (Free tier available)
     - Railway: https://railway.app (Free tier available)

3. **Git** (for version control)
   - Download: https://git-scm.com/

## 📦 Installation Steps

### Step 1: Install Dependencies

```bash
# Navigate to project folder
cd marketplace

# Install all packages (this may take a few minutes)
npm install
```

This installs all dependencies from `package.json`:
- Next.js (framework)
- React (UI library)
- Prisma (database ORM)
- NextAuth (authentication)
- Tailwind CSS (styling)
- And more...

### Step 2: Setup Environment Variables

Create a `.env` file in the root directory:

```bash
# Copy the example file
cp .env.example .env

# Then edit .env with your values
```

**.env file contents:**

```bash
# Database connection string
# Format: postgresql://USER:PASSWORD@HOST:PORT/DATABASE
DATABASE_URL="postgresql://postgres:password@localhost:5432/marketplace"

# NextAuth configuration
# Generate random secret: openssl rand -base64 32
NEXTAUTH_SECRET="your-super-secret-key-here-change-this"
NEXTAUTH_URL="http://localhost:3000"

# Cloudinary (optional - for image uploads)
# Sign up at https://cloudinary.com for free
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

**Getting your Database URL:**

**Option 1: Local PostgreSQL**
```bash
# Start PostgreSQL
brew services start postgresql  # Mac
sudo service postgresql start   # Linux

# Create database
createdb marketplace

# Your DATABASE_URL:
DATABASE_URL="postgresql://postgres:password@localhost:5432/marketplace"
```

**Option 2: Neon (Cloud - Recommended for Beginners)**
1. Go to https://neon.tech
2. Sign up (free)
3. Create a new project
4. Copy the connection string
5. Paste into `.env` as DATABASE_URL

### Step 3: Setup Database

```bash
# Generate Prisma client (TypeScript types from schema)
npm run db:generate

# Push database schema (creates tables)
npm run db:push

# Seed database with sample data (optional but recommended)
npm run db:seed
```

**What happens:**
1. `db:generate` - Creates TypeScript types from `prisma/schema.prisma`
2. `db:push` - Creates all tables in your database
3. `db:seed` - Adds sample data (categories, test accounts, products)

### Step 4: Run the Development Server

```bash
npm run dev
```

**Output:**
```
> marketplace@0.1.0 dev
> next dev

  ▲ Next.js 14.2.20
  - Local:        http://localhost:3000
  - Ready in 2.3s
```

🎉 **Your marketplace is now running!**

Open http://localhost:3000 in your browser.

## 🧪 Test Accounts (After Seeding)

**Buyer Account:**
- Email: `buyer@test.com`
- Password: `password123`

**Seller Account:**
- Email: `seller@test.com`
- Password: `password123`
- Shop: "Test Shop" with 5 sample products

## 📱 Using the Application

### As a Buyer:
1. Browse products on homepage
2. Click on a product to view details
3. Add products to cart
4. Go to checkout
5. Select address and payment method
6. Place order
7. View order history

### As a Seller:
1. Login with seller account
2. Go to "Seller Dashboard"
3. Click "Add Product"
4. Fill in product details
5. Create product
6. View your products and sales stats

## 🚫 What's NOT Implemented Yet

### ❌ Admin Dashboard
The admin dashboard is **NOT built yet**. Here's what's missing:

**Missing Admin Features:**
- [ ] Admin login page
- [ ] Admin dashboard (`/admin/dashboard`)
- [ ] User management (view/edit/delete users)
- [ ] Product moderation (approve/reject products)
- [ ] Order management (view all orders)
- [ ] Platform analytics
- [ ] Seller approval system
- [ ] Payment verification

**To create an admin account manually:**
```bash
# Open Prisma Studio
npm run db:studio

# This opens a browser at http://localhost:5555
# Navigate to "User" table
# Find your user and change role to "ADMIN"
```

### ❌ Other Missing Features
- [ ] Edit product page
- [ ] Delete product
- [ ] Image upload (currently use direct URLs)
- [ ] Search functionality
- [ ] Product filters
- [ ] Payment proof upload/verification
- [ ] Email notifications
- [ ] Seller order management

## 📂 Project Structure Deep Dive

### Frontend (React/Next.js Pages)
```
src/app/
├── page.tsx                    # Homepage
├── products/page.tsx           # All products
├── product/[slug]/page.tsx     # Product detail
├── cart/page.tsx               # Shopping cart
├── checkout/page.tsx           # Checkout
├── orders/page.tsx             # Order history
├── orders/[id]/page.tsx        # Order detail
├── become-seller/page.tsx      # Seller registration
└── seller/
    └── dashboard/page.tsx      # Seller dashboard
```

### Backend (API Routes)
```
src/app/api/
├── auth/[...nextauth]/route.ts # Authentication
├── register/route.ts           # User registration
├── orders/route.ts             # Create/get orders
└── seller/
    ├── register/route.ts       # Seller registration
    └── products/route.ts       # Create/get products
```

### Components (Reusable UI)
```
src/components/
├── ui/                         # Basic components
│   ├── button.tsx
│   ├── input.tsx
│   └── card.tsx
├── layout/                     # Layout components
│   ├── header.tsx
│   └── footer.tsx
├── product/                    # Product components
│   ├── product-card.tsx
│   └── add-to-cart-button.tsx
├── checkout/
│   └── checkout-form.tsx
└── seller/
    ├── seller-registration-form.tsx
    └── product-form.tsx
```

## 🐛 Common Issues & Solutions

### Issue 1: "Cannot connect to database"
```bash
# Check if PostgreSQL is running
brew services list  # Mac
sudo service postgresql status  # Linux

# Check DATABASE_URL in .env is correct
# Make sure database exists
```

### Issue 2: "Module not found"
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Issue 3: "Prisma Client not generated"
```bash
# Regenerate Prisma Client
npm run db:generate
```

### Issue 4: Port 3000 already in use
```bash
# Kill process on port 3000
# Mac/Linux:
lsof -ti:3000 | xargs kill

# Or use different port
npm run dev -- -p 3001
```

### Issue 5: "NEXTAUTH_SECRET is not set"
```bash
# Generate a secret
openssl rand -base64 32

# Add to .env
NEXTAUTH_SECRET="paste-generated-secret-here"
```

## 🔧 Useful Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Start production server

# Database
npm run db:generate      # Generate Prisma Client
npm run db:push          # Push schema to database
npm run db:studio        # Open database GUI
npm run db:seed          # Seed sample data

# Code Quality
npm run lint             # Check code style
```

## 📊 Database Management

### View Database (Prisma Studio)
```bash
npm run db:studio
```
This opens a GUI at http://localhost:5555 where you can:
- View all tables
- Add/edit/delete records
- See relationships

### Reset Database
```bash
# WARNING: This deletes all data!
npx prisma db push --force-reset

# Then reseed
npm run db:seed
```

## 🌐 Deployment (Optional)

### Deploy to Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow prompts
# Add environment variables in Vercel dashboard
```

### Environment Variables for Production
Make sure to add these in your hosting platform:
- `DATABASE_URL`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL` (your production URL)
- Cloudinary variables (if using image upload)

## 📚 Learn More

- **Next.js Documentation**: https://nextjs.org/docs
- **Prisma Documentation**: https://www.prisma.io/docs
- **NextAuth Documentation**: https://next-auth.js.org
- **Tailwind CSS**: https://tailwindcss.com/docs

## 🆘 Need Help?

1. Check the `docs/` folder for detailed explanations
2. Read `IMPLEMENTATION_STATUS.md` for feature status
3. Every code file has detailed comments
4. Google specific errors (copy exact error message)

---

**Happy coding! 🚀**
