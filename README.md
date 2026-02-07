# 🛒 Multi-Vendor Marketplace Platform

A full-stack e-commerce marketplace built with Next.js, allowing multiple vendors to sell their products with commission-based revenue sharing.

## 🏗️ Architecture

**This is a FULL-STACK Next.js application** - Frontend and Backend are in the same project!

```
┌─────────────────────────────────────────────────────────┐
│                    Next.js Application                   │
│                                                          │
│  ┌──────────────┐         ┌──────────────┐             │
│  │   FRONTEND   │         │   BACKEND    │             │
│  │              │         │              │             │
│  │ • Pages      │◄───────►│ • API Routes │             │
│  │ • Components │         │ • Database   │             │
│  │ • UI/UX      │         │ • Auth       │             │
│  └──────────────┘         └──────────────┘             │
│                                                          │
└─────────────────────────────────────────────────────────┘
                          │
                          ├─► PostgreSQL Database
                          └─► Cloudinary (Images)
```

**Key Point:** Unlike traditional separated frontend/backend projects:
- ✅ No separate `frontend/` and `backend/` folders
- ✅ Frontend = React pages in `src/app/`
- ✅ Backend = API routes in `src/app/api/`
- ✅ Both share the same codebase

## ✨ Features Implemented

### ✅ Customer Features
- [x] User registration and authentication
- [x] Browse products with categories
- [x] Product detail pages with image galleries
- [x] Shopping cart with persistence
- [x] Checkout with address selection
- [x] Multiple payment methods (KPay, Wave, COD)
- [x] Order placement and tracking
- [x] Order history

### ✅ Seller Features
- [x] Seller registration
- [x] Seller dashboard with analytics
- [x] Product creation with images
- [x] Product management
- [x] Commission calculation (10%)
- [x] Payment method setup

### ✅ Platform Features
- [x] Multi-vendor support
- [x] Role-based access (Buyer, Seller, Admin)
- [x] Stock management
- [x] Order management
- [x] Commission tracking
- [x] Responsive design (mobile + desktop)

### ❌ Not Implemented Yet
- [ ] Admin dashboard
- [ ] Edit/delete products
- [ ] Image upload (using URLs for now)
- [ ] Search and filters
- [ ] Payment proof verification
- [ ] Email notifications
- [ ] Product reviews

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 15+ (or cloud database like Neon)
- Git

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Setup environment variables
cp .env.example .env
# Edit .env with your database credentials

# 3. Setup database
npm run db:generate  # Generate Prisma Client
npm run db:push      # Create tables
npm run db:seed      # Add sample data (optional)

# 4. Start development server
npm run dev
```

Open http://localhost:3000

### Test Accounts (after seeding)
- **Buyer**: buyer@test.com / password123
- **Seller**: seller@test.com / password123

## 📁 Project Structure

```
marketplace/
├── src/
│   ├── app/                    # Pages + API Routes (Frontend + Backend)
│   │   ├── (auth)/             # Auth pages (login, register)
│   │   ├── api/                # Backend API endpoints
│   │   │   ├── auth/           # Authentication API
│   │   │   ├── orders/         # Orders API
│   │   │   └── seller/         # Seller API
│   │   ├── cart/               # Shopping cart page
│   │   ├── checkout/           # Checkout page
│   │   ├── orders/             # Order pages
│   │   ├── products/           # Product listing
│   │   ├── product/[slug]/     # Product detail
│   │   ├── become-seller/      # Seller registration
│   │   ├── seller/             # Seller dashboard
│   │   ├── layout.tsx          # Root layout
│   │   └── page.tsx            # Homepage
│   │
│   ├── components/             # React components
│   │   ├── ui/                 # UI components (Button, Input, etc.)
│   │   ├── layout/             # Header, Footer
│   │   ├── product/            # Product components
│   │   ├── checkout/           # Checkout components
│   │   └── seller/             # Seller components
│   │
│   ├── lib/                    # Utilities & configuration
│   │   ├── auth.ts             # NextAuth config
│   │   ├── prisma.ts           # Database client
│   │   ├── store.ts            # Zustand store (cart)
│   │   └── utils.ts            # Helper functions
│   │
│   └── types/                  # TypeScript types
│
├── prisma/
│   ├── schema.prisma           # Database schema
│   └── seed.ts                 # Sample data
│
├── docs/                       # Educational documentation (93KB!)
│   ├── README.md               # Documentation index
│   ├── 01-project-setup.md
│   ├── 02-authentication.md
│   ├── 03-ui-components.md
│   ├── 04-database.md
│   ├── 05-product-system.md
│   ├── 06-cart-checkout.md
│   └── 07-seller-features.md
│
├── public/                     # Static assets
├── .env.example                # Environment template
├── package.json                # Dependencies
├── tsconfig.json               # TypeScript config
├── tailwind.config.ts          # Tailwind config
└── next.config.js              # Next.js config
```

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **React 18** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Zustand** - State management (cart)
- **Next Image** - Optimized images

### Backend
- **Next.js API Routes** - Backend endpoints
- **NextAuth.js** - Authentication
- **Prisma** - ORM for database
- **PostgreSQL** - Database
- **bcryptjs** - Password hashing
- **Zod** - Validation

### Deployment
- **Vercel** - Hosting (recommended)
- **Neon/Supabase** - Database hosting

## 📖 Documentation

Comprehensive educational documentation available in the `docs/` folder:

1. **[Project Setup](docs/01-project-setup.md)** - Tech stack, structure, setup
2. **[Authentication](docs/02-authentication.md)** - Login, registration, sessions
3. **[UI Components](docs/03-ui-components.md)** - Reusable components
4. **[Database](docs/04-database.md)** - Schema, models, Prisma
5. **[Products](docs/05-product-system.md)** - Product display, cart
6. **[Cart & Checkout](docs/06-cart-checkout.md)** - Shopping flow
7. **[Seller Features](docs/07-seller-features.md)** - Multi-vendor system

**Every file includes detailed comments for learning!**

## 🗄️ Database Schema

```
User
├── SellerProfile (if seller)
│   └── Products
│       └── OrderItems
├── Orders
│   └── OrderItems
├── CartItems
└── Addresses

Category
└── Products

Order
├── OrderItems
├── Address
└── PaymentProof
```

## 🔑 Environment Variables

Required variables in `.env`:

```bash
# Database
DATABASE_URL="postgresql://user:password@host:port/database"

# Authentication
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Cloudinary (optional)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

## 🎯 User Flows

### Customer Journey
```
Homepage → Browse Products → Product Detail → Add to Cart
→ View Cart → Checkout → Place Order → Order Confirmation
```

### Seller Journey
```
Register → Become Seller → Dashboard → Add Product
→ Manage Products → View Orders → Track Sales
```

## 🔧 Available Commands

```bash
# Development
npm run dev              # Start dev server (localhost:3000)
npm run build            # Build for production
npm run start            # Run production build

# Database
npm run db:generate      # Generate Prisma Client
npm run db:push          # Push schema to database
npm run db:studio        # Open database GUI (localhost:5555)
npm run db:seed          # Seed sample data

# Code Quality
npm run lint             # Run ESLint
```

## 🌐 API Routes

### Authentication
- `POST /api/register` - User registration
- `POST /api/auth/[...nextauth]` - NextAuth endpoints

### Seller
- `POST /api/seller/register` - Create seller profile
- `POST /api/seller/products` - Create product
- `GET /api/seller/products` - Get seller's products

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get user's orders

## 🐛 Troubleshooting

See **[SETUP_GUIDE.md](SETUP_GUIDE.md)** for detailed solutions to common issues:
- Database connection problems
- Port conflicts
- Environment variable issues
- Module not found errors

## 📚 Learning Resources

This project is designed for learning! Key concepts covered:

- **Next.js App Router** - Modern Next.js patterns
- **Server Components** - React Server Components
- **API Routes** - Backend development
- **Database Design** - Relational databases
- **Authentication** - Secure user management
- **State Management** - Global state with Zustand
- **TypeScript** - Type-safe development
- **Form Handling** - Validation and submission

## 🤝 Contributing

This is a learning project. Feel free to:
1. Add new features
2. Improve documentation
3. Fix bugs
4. Enhance UI/UX

## 📝 License

MIT License - Feel free to use for learning and personal projects

## 🆘 Need Help?

1. Check `docs/` folder for detailed guides
2. Read `SETUP_GUIDE.md` for setup instructions
3. See `IMPLEMENTATION_STATUS.md` for feature status
4. All code files have detailed comments

---

**Built with ❤️ for learning Next.js full-stack development**
