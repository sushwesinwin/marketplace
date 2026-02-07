# Part 5: Product System

## Overview

The product system is the core of your marketplace - it's how customers discover and view products. This includes:
- Product cards (for listing pages)
- Product detail pages
- Image handling
- Price display with discounts
- Stock management
- Add to cart functionality

## 🎴 Product Card Component

### What is a Product Card?

A product card is a compact, reusable component that displays key product information in a grid or list. Think of it like a trading card that shows a product snapshot!

**File**: `src/components/product/product-card.tsx`

### Visual Breakdown

```
┌─────────────────────────┐
│   [Product Image]       │ ← Image with hover effect
│   20% OFF               │ ← Discount badge (if applicable)
│   Out of Stock          │ ← Stock overlay (if out of stock)
├─────────────────────────┤
│ Shop Name               │ ← Seller shop name
│ Product Name Here       │ ← Product title (max 2 lines)
│ 50,000 MMK  75,000 MMK  │ ← Current price + compare price
│ [+ Add to Cart]         │ ← Action button
└─────────────────────────┘
```

### Understanding the Code

```typescript
'use client'  // Client component (needs interactivity)

// Props interface with TypeScript
interface ProductCardProps {
  product: Product & {
    seller: SellerProfile      // Include seller info
    category: Category | null  // Include category info
  }
}
// The & means "intersection" - Product PLUS extra fields

export function ProductCard({ product }: ProductCardProps) {
  // Get addItem function from cart store (Zustand)
  const addItem = useCartStore((state) => state.addItem)

  // Handle add to cart (prevent default link behavior)
  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()  // Don't navigate to product page!

    if (product.stock > 0) {  // Only if in stock
      addItem({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0] || '/placeholder.png',
        sellerId: product.sellerId,
        sellerName: product.seller.shopName,
        stock: product.stock,
      })
    }
  }

  return (
    // Entire card is a link to product detail page
    <Link href={`/product/${product.slug}`} className="group">
      {/* ... */}
    </Link>
  )
}
```

### Image Display with Next.js Image Component

```typescript
<div className="relative aspect-square bg-gray-100">
  {/* relative: Allows absolute positioning inside */}
  {/* aspect-square: Width equals height (1:1 ratio) */}
  {/* bg-gray-100: Gray background while loading */}

  {product.images[0] ? (
    <Image
      src={product.images[0]}       // First image from array
      alt={product.name}             // Accessibility text
      fill                           // Fill parent container
      className="object-cover transition-transform group-hover:scale-105"
      // object-cover: Crop to fit container
      // group-hover:scale-105: Zoom on hover
    />
  ) : (
    // Fallback if no image
    <div className="flex h-full items-center justify-center text-gray-400">
      No Image
    </div>
  )}
</div>
```

**Why use Next.js Image?**
```tsx
// Regular img tag (bad for performance)
<img src={url} alt="Product" />
// ❌ No optimization
// ❌ Always loads full size
// ❌ Slows down page

// Next.js Image (good!)
<Image src={url} alt="Product" fill />
// ✅ Auto-optimized
// ✅ Lazy loading (loads when visible)
// ✅ Responsive images
// ✅ Better performance
```

### Conditional Overlays

**Out of Stock Overlay**:
```typescript
{product.stock === 0 && (
  <div className="absolute inset-0 flex items-center justify-center bg-black/50">
    {/* absolute inset-0: Cover entire image */}
    {/* bg-black/50: Black with 50% opacity */}
    <span className="rounded bg-white px-3 py-1 font-medium text-red-600">
      Out of Stock
    </span>
  </div>
)}
```

**Discount Badge**:
```typescript
{product.comparePrice && product.comparePrice > product.price && (
  <div className="absolute left-2 top-2 rounded bg-red-500 px-2 py-1 text-xs font-medium text-white">
    {Math.round((1 - product.price / product.comparePrice) * 100)}% OFF
  </div>
)}

// Example calculation:
// comparePrice: 100,000 MMK
// price: 75,000 MMK
// Discount: (1 - 75000/100000) * 100 = 25% OFF
```

### Price Display

```typescript
<div className="mt-2 flex items-center gap-2">
  {/* Current price (highlighted) */}
  <span className="text-lg font-bold text-primary-600">
    {formatPrice(product.price)}
  </span>

  {/* Compare price (strikethrough) */}
  {product.comparePrice && product.comparePrice > product.price && (
    <span className="text-sm text-gray-400 line-through">
      {formatPrice(product.comparePrice)}
    </span>
  )}
</div>

// formatPrice() converts number to Myanmar currency format
// 50000 → "50,000 MMK" or "Ks 50,000"
```

### Text Truncation

```typescript
<h3 className="mt-1 line-clamp-2 font-medium">
  {product.name}
</h3>

// line-clamp-2 (Tailwind):
// - Shows maximum 2 lines
// - Adds "..." if text is longer
// - Prevents layout breaking

// Example:
"This is a very long product name that would normally wrap to many lines"
↓
"This is a very long product name
that would normally wrap to..."
```

### Preventing Event Bubbling

```typescript
const handleAddToCart = (e: React.MouseEvent) => {
  e.preventDefault()  // Prevent link navigation
  // ... add to cart logic
}

// Without e.preventDefault():
// Click "Add to Cart" → Also navigates to product page 😱

// With e.preventDefault():
// Click "Add to Cart" → Only adds to cart ✅
// Click elsewhere on card → Navigates to product page ✅
```

### Group Hover Effects

```typescript
<Link href={`/product/${product.slug}`} className="group">
  {/* ... */}
  <Image
    className="object-cover transition-transform group-hover:scale-105"
  />
</Link>

// How it works:
// 1. Parent has "group" class
// 2. Child has "group-hover:scale-105"
// 3. Hovering parent affects child!

// Hover card → Image zooms in
// Very smooth user experience
```

## 📦 Format Price Utility

**File**: `src/lib/utils.ts`

```typescript
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('my-MM', {
    style: 'currency',
    currency: 'MMK',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

// Examples:
formatPrice(50000)   // "Ks 50,000" or "50,000 MMK"
formatPrice(1500.50) // "Ks 1,501" (rounds, no decimals)
```

**Intl.NumberFormat Explained**:
```typescript
// Without Intl:
const price = 50000
`${price} MMK`  // "50000 MMK" (no thousands separator)

// With Intl:
formatPrice(50000)  // "50,000 MMK" (with separator!)

// Also handles localization:
'en-US' → $50,000.00
'my-MM' → 50,000 MMK
'ja-JP' → ¥50,000
```

## 🛒 Cart Integration

The product card connects to the global cart store (Zustand) to add items.

```typescript
import { useCartStore } from '@/lib/store'

// In component:
const addItem = useCartStore((state) => state.addItem)

// When button clicked:
addItem({
  productId: product.id,
  name: product.name,
  price: product.price,
  image: product.images[0] || '/placeholder.png',
  sellerId: product.sellerId,
  sellerName: product.seller.shopName,
  stock: product.stock,
})

// This updates the global cart state
// All components using the cart will re-render!
```

**How Zustand State Updates Work**:
```
User clicks "Add to Cart"
       ↓
handleAddToCart() calls addItem()
       ↓
Zustand store updates
       ↓
All components using cart re-render
       ↓
Cart icon updates count
Header shows new cart count
```

## 🔗 Dynamic Routes for Products

### Understanding Next.js Dynamic Routes

```
File structure:
src/app/product/[slug]/page.tsx

URLs it handles:
/product/nike-shoes      → slug = "nike-shoes"
/product/laptop-dell     → slug = "laptop-dell"
/product/anything-here   → slug = "anything-here"

// [slug] is a dynamic parameter
// The value becomes accessible in the page component
```

### Product Detail Page Pattern

```typescript
// src/app/product/[slug]/page.tsx
export default async function ProductPage({
  params
}: {
  params: { slug: string }
}) {
  // params.slug contains the URL slug
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: {
      seller: true,
      category: true
    }
  })

  if (!product) {
    notFound()  // Show 404 page
  }

  return (
    <div>
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      {/* ... */}
    </div>
  )
}
```

## 🎨 Design Patterns Used

### 1. Composition Over Configuration

```typescript
// Good: Flexible product card
<ProductCard product={product} />

// Can be used anywhere:
<div className="grid grid-cols-4 gap-4">
  {products.map(p => <ProductCard key={p.id} product={p} />)}
</div>
```

### 2. Presentational vs Container Components

```typescript
// Presentational (ProductCard):
// - Focuses on how things look
// - Receives data via props
// - Doesn't fetch data itself

// Container (ProductsPage):
// - Fetches data
// - Handles business logic
// - Passes data to presentational components

// Separation of concerns!
```

### 3. Optimistic UI Updates

```typescript
// When adding to cart:
const handleAddToCart = () => {
  addItem(product)  // Instant UI update
  // Cart count updates immediately
  // No waiting for API!

  // Later: Sync with server
}

// User sees instant feedback
// Better user experience
```

## 🎯 Performance Optimizations

### 1. Image Optimization

```typescript
// Next.js Image component:
// - Serves WebP format (smaller files)
// - Generates multiple sizes
// - Lazy loads (only loads visible images)
// - Blur placeholder while loading

<Image
  src={url}
  fill
  loading="lazy"  // Default for Next.js Image
  placeholder="blur"  // Optional blur effect
/>
```

### 2. Hover Effects with CSS

```typescript
// CSS transitions are GPU-accelerated
className="transition-transform group-hover:scale-105"

// Better than JavaScript animations:
// ✅ Smoother (60fps)
// ✅ Less CPU usage
// ✅ Works even if JS is slow
```

### 3. Conditional Rendering

```typescript
// Only render if needed:
{product.stock === 0 && <OutOfStockBadge />}
{product.comparePrice && <DiscountBadge />}

// Don't render unnecessary DOM elements
// Keeps page lightweight
```

## 📱 Responsive Design

```typescript
// Tailwind responsive utilities:

// Mobile (default)
<div className="grid grid-cols-1 gap-4">

// Tablet (md breakpoint: 768px+)
<div className="grid grid-cols-1 md:grid-cols-2 gap-4">

// Desktop (lg breakpoint: 1024px+)
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

// Result:
// Mobile: 1 column
// Tablet: 2 columns
// Desktop: 4 columns
```

## 🧪 Testing Product Display

### Manual Testing Checklist

- [ ] Product images load correctly
- [ ] Discount badge shows correct percentage
- [ ] Out of stock overlay appears when stock is 0
- [ ] Add to cart button is disabled when out of stock
- [ ] Clicking card navigates to product page
- [ ] Clicking "Add to Cart" doesn't navigate
- [ ] Prices display in correct currency format
- [ ] Long product names truncate properly
- [ ] Hover effects work smoothly
- [ ] Works on mobile, tablet, and desktop

## 📚 Key Takeaways

1. **Product cards** are reusable components for displaying products
2. **Next.js Image** component optimizes images automatically
3. **Conditional rendering** shows/hides elements based on data
4. **Event preventDefault** stops unwanted navigation
5. **Group hover** creates interactive effects
6. **Dynamic routes** handle product detail pages
7. **formatPrice** utility formats currency consistently
8. **Zustand store** manages global cart state

## Next Steps

Continue to [Part 6: Shopping Cart & Checkout](./06-cart-checkout.md) to learn how the cart system works!
