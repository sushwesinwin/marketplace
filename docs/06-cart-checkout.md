# Part 6: Shopping Cart & Checkout

## Overview

The shopping cart is one of the most critical features of an e-commerce platform. It needs to:
- Store items even when user closes the browser (persistence)
- Be accessible from any page (global state)
- Handle quantity changes
- Calculate totals accurately
- Be fast and responsive

We use **Zustand** for state management with **localStorage persistence**.

## 🛒 Understanding Zustand

### What is Zustand?

Zustand is a small, fast state management library. Think of it as a global store that any component can access.

**Why Zustand over other options?**

```typescript
// ❌ useState (bad for global state):
// - Only accessible in one component
// - Must pass down through props (prop drilling)
// - Re-renders entire component tree

// ❌ Redux (too complex):
// - Lots of boilerplate
// - Actions, reducers, dispatchers
// - Overkill for simple cart

// ✅ Zustand (perfect!):
// - Minimal boilerplate
// - Easy to understand
// - No context providers needed
// - Fast and lightweight
```

### How Zustand Works

```
Cart Store (Global State)
      ↓
┌─────────────────────┐
│ items: [...]        │
│ addItem()           │  ← Any component can access
│ removeItem()        │
│ updateQuantity()    │
└─────────────────────┘
      ↓
Multiple Components Can Use It:
- Header (cart count)
- Cart Page (full list)
- Product Card (add button)
- Checkout (order summary)
```

## 🗂️ Cart Store Implementation

**File**: `src/lib/store.ts`

### Type Definitions

```typescript
interface CartItem {
  productId: string    // Unique product identifier
  name: string         // Product name (snapshot)
  price: number        // Product price (snapshot)
  image: string        // Product image URL
  quantity: number     // How many in cart
  sellerId: string     // Which seller
  sellerName: string   // Seller shop name
  stock: number        // Available stock (for validation)
}

interface CartStore {
  items: CartItem[]                                    // Array of cart items
  addItem: (item: Omit<CartItem, 'quantity'>) => void  // Add/increase quantity
  removeItem: (productId: string) => void              // Remove from cart
  updateQuantity: (productId: string, quantity: number) => void  // Change quantity
  clearCart: () => void                                // Empty cart
  getTotalPrice: () => number                          // Calculate total
  getTotalItems: () => number                          // Count all items
}
```

**Understanding Omit**:
```typescript
// CartItem has all these fields:
type CartItem = {
  productId: string
  name: string
  price: number
  quantity: number
  // ... more fields
}

// Omit<CartItem, 'quantity'> means:
// CartItem WITHOUT quantity field
type ItemWithoutQuantity = {
  productId: string
  name: string
  price: number
  // quantity is omitted!
}

// Why?
// When adding item, we set quantity=1 automatically
// Caller doesn't need to provide it
```

### Creating the Store

```typescript
export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      // Initial state
      items: [],

      // Actions (functions to modify state)
      addItem: (item) => { /* ... */ },
      removeItem: (productId) => { /* ... */ },
      // ... more actions
    }),
    {
      name: 'cart-storage',  // localStorage key
    }
  )
)

// Breakdown:
// create: Creates the store
// persist: Adds localStorage persistence
// set: Function to update state
// get: Function to read current state
// name: Key in localStorage
```

### Add Item Logic

```typescript
addItem: (item) => {
  set((state) => {
    // Find if item already in cart
    const existingItem = state.items.find(
      (i) => i.productId === item.productId
    )

    if (existingItem) {
      // Item exists: increase quantity (up to stock limit)
      return {
        items: state.items.map((i) =>
          i.productId === item.productId
            ? { ...i, quantity: Math.min(i.quantity + 1, i.stock) }
            : i
        ),
      }
    }

    // Item doesn't exist: add new item with quantity 1
    return {
      items: [...state.items, { ...item, quantity: 1 }]
    }
  })
}
```

**Step-by-Step Example**:
```typescript
// Initial state
items: []

// Add Nike Shoes
addItem({ productId: '1', name: 'Nike Shoes', price: 50000, stock: 10, ... })
→ items: [{ productId: '1', ..., quantity: 1 }]

// Add Nike Shoes again
addItem({ productId: '1', ... })
→ items: [{ productId: '1', ..., quantity: 2 }]  // Increased quantity!

// Add different product
addItem({ productId: '2', name: 'Laptop', ... })
→ items: [
    { productId: '1', ..., quantity: 2 },
    { productId: '2', ..., quantity: 1 }   // New item added
  ]
```

**Math.min Explained**:
```typescript
Math.min(i.quantity + 1, i.stock)

// Example: stock = 5
Math.min(1 + 1, 5) = 2  ✅
Math.min(2 + 1, 5) = 3  ✅
Math.min(4 + 1, 5) = 5  ✅
Math.min(5 + 1, 5) = 5  ✅ (can't exceed stock!)

// Prevents adding more than available stock
```

### Remove Item Logic

```typescript
removeItem: (productId) => {
  set((state) => ({
    items: state.items.filter((i) => i.productId !== productId)
  }))
}

// Example:
// Before: [{ productId: '1' }, { productId: '2' }, { productId: '3' }]
// removeItem('2')
// After:  [{ productId: '1' }, { productId: '3' }]

// filter() keeps all items EXCEPT the one with matching productId
```

### Update Quantity Logic

```typescript
updateQuantity: (productId, quantity) => {
  set((state) => ({
    items: state.items.map((i) =>
      i.productId === productId
        ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock)) }
        : i
    )
  }))
}

// Math.max(1, ...) → At least 1
// Math.min(..., stock) → At most stock
// Result: quantity between 1 and stock

// Examples:
updateQuantity('1', 0)    → Sets to 1 (minimum)
updateQuantity('1', 3)    → Sets to 3 ✅
updateQuantity('1', 999)  → Sets to stock (maximum)
```

### Calculate Totals

```typescript
getTotalPrice: () => {
  return get().items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )
}

// Example:
// items: [
//   { price: 50000, quantity: 2 },  // 100,000
//   { price: 30000, quantity: 1 }   //  30,000
// ]
// Total: 130,000 MMK

getTotalItems: () => {
  return get().items.reduce(
    (total, item) => total + item.quantity,
    0
  )
}

// Example:
// items: [
//   { quantity: 2 },
//   { quantity: 1 }
// ]
// Total: 3 items
```

**Understanding reduce()**:
```typescript
// reduce() combines array values into single value

[1, 2, 3, 4].reduce((sum, num) => sum + num, 0)
// Step 1: sum=0, num=1 → return 0+1=1
// Step 2: sum=1, num=2 → return 1+2=3
// Step 3: sum=3, num=3 → return 3+3=6
// Step 4: sum=6, num=4 → return 6+4=10
// Result: 10

// For cart:
items.reduce((total, item) => total + item.price * item.quantity, 0)
// Multiplies price by quantity for each item
// Adds all results together
```

## 💾 Persistence with LocalStorage

### How Persistence Works

```typescript
persist(
  // ... store logic
  {
    name: 'cart-storage',  // Key in localStorage
  }
)

// What happens:
// 1. Any state change → Auto-saved to localStorage
// 2. Page reload → State restored from localStorage
// 3. Browser closed → Data persists!
```

### LocalStorage Explained

```typescript
// Browser localStorage is like a key-value database

// Set value
localStorage.setItem('cart-storage', JSON.stringify(cartData))

// Get value
const data = localStorage.getItem('cart-storage')
const cartData = JSON.parse(data)

// Zustand persist middleware handles this automatically!
```

**Limitations to know**:
```
✅ Persists across browser sessions
✅ Fast access
✅ No server needed
❌ Limited to ~5-10MB per domain
❌ Only stores strings (must JSON.stringify objects)
❌ Not synced across devices
❌ User can clear it manually
```

## 🎣 Using the Cart Store in Components

### Accessing Cart Data

```typescript
import { useCartStore } from '@/lib/store'

function CartIcon() {
  // Get total items count
  const itemCount = useCartStore((state) => state.getTotalItems())

  return (
    <div>
      🛒 Cart ({itemCount})
    </div>
  )
}
```

### Calling Cart Actions

```typescript
function ProductCard({ product }) {
  // Get addItem function
  const addItem = useCartStore((state) => state.addItem)

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0],
      sellerId: product.sellerId,
      sellerName: product.seller.shopName,
      stock: product.stock,
    })
  }

  return (
    <button onClick={handleAddToCart}>
      Add to Cart
    </button>
  )
}
```

### Accessing Multiple State Values

```typescript
function CartPage() {
  // Get multiple values at once
  const { items, removeItem, updateQuantity, getTotalPrice } = useCartStore(
    (state) => ({
      items: state.items,
      removeItem: state.removeItem,
      updateQuantity: state.updateQuantity,
      getTotalPrice: state.getTotalPrice,
    })
  )

  return (
    <div>
      {items.map((item) => (
        <div key={item.productId}>
          <h3>{item.name}</h3>
          <p>{item.price} MMK</p>
          <input
            type="number"
            value={item.quantity}
            onChange={(e) => updateQuantity(item.productId, +e.target.value)}
          />
          <button onClick={() => removeItem(item.productId)}>Remove</button>
        </div>
      ))}
      <p>Total: {getTotalPrice()} MMK</p>
    </div>
  )
}
```

## 🔄 State Updates and Re-renders

### How Zustand Triggers Re-renders

```
User clicks "Add to Cart"
       ↓
addItem() called
       ↓
set() updates state
       ↓
All components using that state re-render
       ↓
UI updates automatically
```

### Selector Optimization

```typescript
// ❌ Bad: Re-renders on ANY state change
const store = useCartStore()

// ✅ Good: Only re-renders when items change
const items = useCartStore((state) => state.items)

// ✅ Even better: Only re-renders when count changes
const itemCount = useCartStore((state) => state.getTotalItems())
```

**Why this matters**:
```typescript
// Example 1: Too broad
const CartIcon = () => {
  const store = useCartStore()  // ❌ Re-renders on ANY change
  return <span>Cart ({store.getTotalItems()})</span>
}

// Example 2: Optimized
const CartIcon = () => {
  const count = useCartStore((state) => state.getTotalItems())  // ✅ Only re-renders when count changes
  return <span>Cart ({count})</span>
}
```

## 💳 Checkout Flow Overview

### The Journey from Cart to Order

```
1. User adds items to cart
   ↓
2. User goes to cart page (/cart)
   ↓
3. User clicks "Checkout"
   ↓
4. User selects/adds shipping address (/checkout)
   ↓
5. User selects payment method (Wave, KPay, COD)
   ↓
6. User confirms order
   ↓
7. Order created in database
   ↓
8. Cart cleared
   ↓
9. User redirected to order confirmation (/orders/[id])
```

### Payment Methods

```typescript
enum PaymentMethod {
  KPAY  // KBZ Pay (mobile payment)
  WAVE  // Wave Money (mobile payment)
  COD   // Cash on Delivery
}

// Myanmar payment methods
// - KPAY and WAVE require phone number transfer
// - COD requires payment proof upload after delivery
```

### Order Creation Pattern

```typescript
// When user confirms order:
const order = await prisma.order.create({
  data: {
    orderNumber: generateOrderNumber(),  // "ORD-ABC123"
    userId: session.user.id,
    addressId: selectedAddress.id,
    totalAmount: cart.getTotalPrice(),
    commissionAmount: calculateCommission(total),
    paymentMethod: selectedMethod,
    paymentStatus: 'PENDING',
    orderStatus: 'PENDING',

    // Create order items from cart
    items: {
      create: cart.items.map(item => ({
        productId: item.productId,
        sellerId: item.sellerId,
        productName: item.name,      // Snapshot!
        productImage: item.image,    // Snapshot!
        quantity: item.quantity,
        price: item.price,           // Snapshot!
        subtotal: item.price * item.quantity,
        sellerPayout: calculateSellerPayout(item),
        platformCommission: calculatePlatformCommission(item)
      }))
    }
  }
})

// Then clear cart
clearCart()
```

## 🎯 Best Practices

### 1. Always Validate Stock

```typescript
addItem: (item) => {
  set((state) => {
    const existing = state.items.find(i => i.productId === item.productId)
    if (existing) {
      // ✅ Check stock before increasing
      return {
        items: state.items.map(i =>
          i.productId === item.productId
            ? { ...i, quantity: Math.min(i.quantity + 1, i.stock) }
            : i
        )
      }
    }
    // ... add new item
  })
}
```

### 2. Store Snapshots, Not Just IDs

```typescript
// ❌ Bad: Only store ID
interface CartItem {
  productId: string  // What if product deleted?
}

// ✅ Good: Store snapshot
interface CartItem {
  productId: string
  name: string       // Snapshot
  price: number      // Snapshot
  image: string      // Snapshot
  // Even if product changes, cart shows what user added
}
```

### 3. Handle Edge Cases

```typescript
// What if product deleted while in cart?
// - Keep snapshot data (name, price, image)
// - Show warning on checkout
// - Don't allow order completion

// What if stock changes?
// - Re-validate stock on checkout
// - Adjust quantities if needed
// - Show user what changed
```

### 4. Clear Cart After Order

```typescript
// Always clear cart after successful order
await createOrder(cartItems)
clearCart()  // Don't forget!
router.push('/orders/' + order.id)
```

## 📚 Key Takeaways

1. **Zustand** is lightweight state management for React
2. **persist** middleware saves state to localStorage
3. **Selectors** optimize re-renders
4. **Math.min/max** enforces stock limits
5. **reduce()** calculates totals from arrays
6. **Snapshots** preserve data even if source changes
7. **Edge cases** matter (deleted products, stock changes)
8. **Clear cart** after order completion

## Next Steps

Continue to [Part 7: Seller Features](./07-seller-features.md) to learn about vendor functionality!
