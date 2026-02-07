# Technical Specifications

## System Architecture

### High-Level Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                         Client Layer                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Customer   │  │    Vendor    │  │    Admin     │      │
│  │   Frontend   │  │   Frontend   │  │   Frontend   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      Next.js Application                     │
│  ┌─────────────────────────────────────────────────────┐   │
│  │            API Routes / Server Actions              │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │     Auth     │  │   Business   │  │   Payment    │     │
│  │   Services   │  │    Logic     │  │   Services   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                       Data Layer                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  PostgreSQL  │  │   Prisma ORM │  │   File       │     │
│  │   Database   │  │              │  │   Storage    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    External Services                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   Wave   │  │   KPay   │  │  AyaPay  │  │   Email  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Database Schema

### Core Tables

#### users
```sql
id              UUID PRIMARY KEY
email           VARCHAR(255) UNIQUE NOT NULL
password_hash   VARCHAR(255) NOT NULL
role            ENUM('CUSTOMER', 'VENDOR', 'ADMIN') NOT NULL
first_name      VARCHAR(100)
last_name       VARCHAR(100)
phone           VARCHAR(20)
status          ENUM('ACTIVE', 'SUSPENDED', 'PENDING') DEFAULT 'ACTIVE'
email_verified  BOOLEAN DEFAULT FALSE
created_at      TIMESTAMP DEFAULT NOW()
updated_at      TIMESTAMP DEFAULT NOW()
```

#### vendors
```sql
id              UUID PRIMARY KEY
user_id         UUID REFERENCES users(id) UNIQUE
store_name      VARCHAR(255) NOT NULL
store_slug      VARCHAR(255) UNIQUE NOT NULL
description     TEXT
logo_url        VARCHAR(500)
banner_url      VARCHAR(500)
address         TEXT
city            VARCHAR(100)
status          ENUM('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED')
commission_rate DECIMAL(5,2) DEFAULT 10.00
created_at      TIMESTAMP DEFAULT NOW()
updated_at      TIMESTAMP DEFAULT NOW()
```

#### products
```sql
id              UUID PRIMARY KEY
vendor_id       UUID REFERENCES vendors(id)
name            VARCHAR(255) NOT NULL
slug            VARCHAR(255) NOT NULL
description     TEXT
price           DECIMAL(10,2) NOT NULL
compare_price   DECIMAL(10,2)
cost_price      DECIMAL(10,2)
sku             VARCHAR(100) UNIQUE
stock_quantity  INTEGER DEFAULT 0
low_stock_alert INTEGER DEFAULT 5
status          ENUM('DRAFT', 'ACTIVE', 'ARCHIVED', 'PENDING_REVIEW')
weight          DECIMAL(8,2)
weight_unit     VARCHAR(10) DEFAULT 'kg'
created_at      TIMESTAMP DEFAULT NOW()
updated_at      TIMESTAMP DEFAULT NOW()
UNIQUE(vendor_id, slug)
```

#### product_images
```sql
id              UUID PRIMARY KEY
product_id      UUID REFERENCES products(id) ON DELETE CASCADE
image_url       VARCHAR(500) NOT NULL
alt_text        VARCHAR(255)
position        INTEGER DEFAULT 0
is_primary      BOOLEAN DEFAULT FALSE
created_at      TIMESTAMP DEFAULT NOW()
```

#### categories
```sql
id              UUID PRIMARY KEY
name            VARCHAR(100) NOT NULL
slug            VARCHAR(100) UNIQUE NOT NULL
parent_id       UUID REFERENCES categories(id)
description     TEXT
image_url       VARCHAR(500)
position        INTEGER DEFAULT 0
is_active       BOOLEAN DEFAULT TRUE
created_at      TIMESTAMP DEFAULT NOW()
updated_at      TIMESTAMP DEFAULT NOW()
```

#### product_categories
```sql
product_id      UUID REFERENCES products(id) ON DELETE CASCADE
category_id     UUID REFERENCES categories(id) ON DELETE CASCADE
PRIMARY KEY (product_id, category_id)
```

#### carts
```sql
id              UUID PRIMARY KEY
user_id         UUID REFERENCES users(id) ON DELETE CASCADE
session_id      VARCHAR(255)
created_at      TIMESTAMP DEFAULT NOW()
updated_at      TIMESTAMP DEFAULT NOW()
UNIQUE(user_id)
```

#### cart_items
```sql
id              UUID PRIMARY KEY
cart_id         UUID REFERENCES carts(id) ON DELETE CASCADE
product_id      UUID REFERENCES products(id)
quantity        INTEGER NOT NULL CHECK (quantity > 0)
price           DECIMAL(10,2) NOT NULL
created_at      TIMESTAMP DEFAULT NOW()
updated_at      TIMESTAMP DEFAULT NOW()
UNIQUE(cart_id, product_id)
```

#### orders
```sql
id              UUID PRIMARY KEY
order_number    VARCHAR(50) UNIQUE NOT NULL
user_id         UUID REFERENCES users(id)
status          ENUM('PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED')
payment_status  ENUM('PENDING', 'PAID', 'FAILED', 'REFUNDED')
payment_method  ENUM('WAVE', 'KPAY', 'AYAPAY', 'COD')
subtotal        DECIMAL(10,2) NOT NULL
shipping_fee    DECIMAL(10,2) DEFAULT 0
tax             DECIMAL(10,2) DEFAULT 0
discount        DECIMAL(10,2) DEFAULT 0
total           DECIMAL(10,2) NOT NULL
notes           TEXT
created_at      TIMESTAMP DEFAULT NOW()
updated_at      TIMESTAMP DEFAULT NOW()
```

#### order_items
```sql
id              UUID PRIMARY KEY
order_id        UUID REFERENCES orders(id) ON DELETE CASCADE
product_id      UUID REFERENCES products(id)
vendor_id       UUID REFERENCES vendors(id)
product_name    VARCHAR(255) NOT NULL
sku             VARCHAR(100)
quantity        INTEGER NOT NULL
price           DECIMAL(10,2) NOT NULL
subtotal        DECIMAL(10,2) NOT NULL
created_at      TIMESTAMP DEFAULT NOW()
```

#### shipping_addresses
```sql
id              UUID PRIMARY KEY
user_id         UUID REFERENCES users(id) ON DELETE CASCADE
full_name       VARCHAR(255) NOT NULL
phone           VARCHAR(20) NOT NULL
address_line1   VARCHAR(255) NOT NULL
address_line2   VARCHAR(255)
city            VARCHAR(100) NOT NULL
state           VARCHAR(100)
postal_code     VARCHAR(20)
country         VARCHAR(100) DEFAULT 'Myanmar'
is_default      BOOLEAN DEFAULT FALSE
created_at      TIMESTAMP DEFAULT NOW()
updated_at      TIMESTAMP DEFAULT NOW()
```

#### order_shipping
```sql
id              UUID PRIMARY KEY
order_id        UUID REFERENCES orders(id) UNIQUE
full_name       VARCHAR(255) NOT NULL
phone           VARCHAR(20) NOT NULL
address_line1   VARCHAR(255) NOT NULL
address_line2   VARCHAR(255)
city            VARCHAR(100) NOT NULL
state           VARCHAR(100)
postal_code     VARCHAR(20)
country         VARCHAR(100) DEFAULT 'Myanmar'
tracking_number VARCHAR(100)
carrier         VARCHAR(100)
shipped_at      TIMESTAMP
delivered_at    TIMESTAMP
created_at      TIMESTAMP DEFAULT NOW()
```

#### payments
```sql
id              UUID PRIMARY KEY
order_id        UUID REFERENCES orders(id)
payment_method  ENUM('WAVE', 'KPAY', 'AYAPAY', 'COD')
amount          DECIMAL(10,2) NOT NULL
status          ENUM('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED')
transaction_id  VARCHAR(255)
gateway_response JSON
created_at      TIMESTAMP DEFAULT NOW()
updated_at      TIMESTAMP DEFAULT NOW()
```

#### reviews
```sql
id              UUID PRIMARY KEY
product_id      UUID REFERENCES products(id) ON DELETE CASCADE
user_id         UUID REFERENCES users(id)
order_item_id   UUID REFERENCES order_items(id)
rating          INTEGER CHECK (rating >= 1 AND rating <= 5)
title           VARCHAR(255)
comment         TEXT
is_verified     BOOLEAN DEFAULT FALSE
status          ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING'
created_at      TIMESTAMP DEFAULT NOW()
updated_at      TIMESTAMP DEFAULT NOW()
UNIQUE(user_id, order_item_id)
```

#### vendor_payouts
```sql
id              UUID PRIMARY KEY
vendor_id       UUID REFERENCES vendors(id)
amount          DECIMAL(10,2) NOT NULL
status          ENUM('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')
payment_method  VARCHAR(50)
transaction_id  VARCHAR(255)
notes           TEXT
created_at      TIMESTAMP DEFAULT NOW()
processed_at    TIMESTAMP
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Products
- `GET /api/products` - List products (with filters)
- `GET /api/products/:slug` - Get product details
- `POST /api/products` - Create product (vendor)
- `PUT /api/products/:id` - Update product (vendor)
- `DELETE /api/products/:id` - Delete product (vendor)
- `GET /api/products/:id/reviews` - Get product reviews

### Cart
- `GET /api/cart` - Get user cart
- `POST /api/cart/items` - Add item to cart
- `PUT /api/cart/items/:id` - Update cart item
- `DELETE /api/cart/items/:id` - Remove cart item
- `DELETE /api/cart` - Clear cart

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - List user orders
- `GET /api/orders/:id` - Get order details
- `POST /api/orders/:id/cancel` - Cancel order
- `GET /api/vendor/orders` - List vendor orders
- `PUT /api/vendor/orders/:id/status` - Update order status

### Payments
- `POST /api/payments/wave/init` - Initialize Wave payment
- `POST /api/payments/kpay/init` - Initialize KPay payment
- `POST /api/payments/ayapay/init` - Initialize AyaPay payment
- `POST /api/payments/webhook` - Payment webhook

### Vendor
- `POST /api/vendor/register` - Register as vendor
- `GET /api/vendor/dashboard` - Vendor dashboard stats
- `GET /api/vendor/products` - Vendor products
- `GET /api/vendor/orders` - Vendor orders
- `GET /api/vendor/payouts` - Vendor payouts

### Admin
- `GET /api/admin/users` - List all users
- `PUT /api/admin/users/:id/status` - Update user status
- `GET /api/admin/vendors` - List all vendors
- `PUT /api/admin/vendors/:id/approve` - Approve vendor
- `GET /api/admin/orders` - List all orders
- `GET /api/admin/analytics` - Platform analytics

### Categories
- `GET /api/categories` - List categories
- `POST /api/categories` - Create category (admin)
- `PUT /api/categories/:id` - Update category (admin)
- `DELETE /api/categories/:id` - Delete category (admin)

### Reviews
- `POST /api/reviews` - Create review
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review
- `PUT /api/admin/reviews/:id/moderate` - Moderate review

## Security Considerations

### Authentication & Authorization
- JWT-based authentication with NextAuth.js
- Role-based access control (RBAC)
- API route protection with middleware
- Session management with secure cookies

### Data Protection
- Password hashing with bcrypt (12+ rounds)
- SQL injection prevention via Prisma ORM
- XSS protection with content security policy
- CSRF protection with tokens
- Rate limiting on API endpoints
- Input validation with Zod schemas

### Payment Security
- PCI DSS compliance considerations
- Secure API key management
- Webhook signature verification
- Transaction logging and audit trails

## Performance Optimization

### Caching Strategy
- Server-side caching with Next.js
- Database query optimization
- CDN for static assets
- Redis for session storage (optional)

### Database Optimization
- Proper indexing on frequently queried columns
- Connection pooling
- Query optimization
- Pagination for large datasets

## Monitoring & Logging

### Application Monitoring
- Error tracking with Sentry
- Performance monitoring
- User analytics
- API endpoint monitoring

### Logging
- Structured logging
- Request/response logging
- Payment transaction logs
- Security event logs
