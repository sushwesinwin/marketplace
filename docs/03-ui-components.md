# Part 3: UI Components Library

## Overview

UI components are reusable building blocks for your interface. Instead of writing the same button or input code everywhere, you create it once and reuse it throughout your app.

Think of it like LEGO blocks - you have different pieces that you can combine to build anything!

## 🧩 Component Philosophy

### Why Create Reusable Components?

**Without reusable components** (bad):
```tsx
// Page 1
<button className="bg-blue-500 px-4 py-2 rounded...">Click me</button>

// Page 2
<button className="bg-blue-500 px-4 py-2 rounded...">Submit</button>

// Page 3 - Oops, forgot some classes!
<button className="bg-blue-500 px-4">Save</button>

// 😱 Inconsistent, hard to maintain, lots of repetition
```

**With reusable components** (good):
```tsx
// Page 1
<Button>Click me</Button>

// Page 2
<Button>Submit</Button>

// Page 3
<Button>Save</Button>

// ✅ Consistent, easy to maintain, change once affects all
```

## 🎨 The `cn` Utility Function

### What is it?

**File**: `src/lib/utils.ts`

```typescript
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

### Why We Need It

```typescript
// Problem: Tailwind classes conflict
<div className="p-4 p-6">
// Which padding wins? 🤷‍♂️

// Solution: cn() merges classes intelligently
cn('p-4', 'p-6')  // Result: 'p-6' (later wins)

// Also handles conditional classes
cn(
  'bg-blue-500',
  isActive && 'bg-green-500',  // Only if isActive is true
  className  // Additional classes from props
)
```

### How It Works

```typescript
// clsx: Handles conditional classes
clsx('btn', isActive && 'active', { 'large': size === 'lg' })
// Result: 'btn active large' (if conditions are true)

// twMerge: Resolves Tailwind conflicts
twMerge('p-4 p-6 text-sm text-lg')
// Result: 'p-6 text-lg' (removes conflicting classes)

// cn: Combines both!
cn('p-4', isLarge && 'p-6', 'text-sm', className)
// Result: Smart conditional merging + conflict resolution
```

## 🔘 Button Component

### Basic Usage

**File**: `src/components/ui/button.tsx`

```tsx
// Simple button
<Button>Click me</Button>

// Button with variant
<Button variant="outline">Cancel</Button>

// Button with size
<Button size="lg">Large Button</Button>

// Combine variants and sizes
<Button variant="destructive" size="sm">Delete</Button>

// Disabled button
<Button disabled>Can't click</Button>

// Button with onClick
<Button onClick={() => console.log('Clicked!')}>
  Submit
</Button>
```

### Understanding the Code

```typescript
// 1. Define props interface
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'destructive'
  size?: 'sm' | 'md' | 'lg'
}
// "extends" means Button gets all standard button props
// (onClick, disabled, type, etc.) PLUS our custom props

// 2. forwardRef allows passing refs to the button
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'md', ...props }, ref) => {
    // className: additional classes from parent
    // variant: button style (default if not provided)
    // size: button size (default 'md')
    // ...props: all other button props (onClick, etc.)
    // ref: reference to the actual DOM element

    return (
      <button
        ref={ref}  // Pass ref to button
        className={cn(
          // Base styles (always applied)
          'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',

          // Variant styles (conditional)
          {
            'bg-primary-600 text-white hover:bg-primary-700': variant === 'default',
            'border border-gray-300 bg-white hover:bg-gray-50': variant === 'outline',
            'hover:bg-gray-100': variant === 'ghost',
            'bg-red-600 text-white hover:bg-red-700': variant === 'destructive',
          },

          // Size styles (conditional)
          {
            'h-8 px-3 text-sm': size === 'sm',
            'h-10 px-4': size === 'md',
            'h-12 px-6 text-lg': size === 'lg',
          },

          // Custom classes from parent
          className
        )}
        {...props}  // Spread all other props
      />
    )
  }
)
```

### What is forwardRef?

```typescript
// Without forwardRef (limited)
const Button = (props) => <button {...props} />

// Can't do this:
const ref = useRef()
<Button ref={ref} />  // ❌ Error!

// With forwardRef (powerful)
const Button = forwardRef((props, ref) => <button ref={ref} {...props} />)

// Now you can:
const ref = useRef()
<Button ref={ref} />  // ✅ Works!
ref.current.focus()   // Can access DOM element
```

### Button Variants Explained

```tsx
// DEFAULT: Primary action button
<Button variant="default">Submit Order</Button>
// Blue background, white text, used for main actions

// OUTLINE: Secondary action button
<Button variant="outline">Cancel</Button>
// White background, border, used for secondary actions

// GHOST: Subtle button (no border, no background)
<Button variant="ghost">View Details</Button>
// Transparent, only shows background on hover

// DESTRUCTIVE: Dangerous action button
<Button variant="destructive">Delete Account</Button>
// Red background, used for delete/remove actions
```

### Understanding Tailwind Classes

```typescript
// Flex layout
'inline-flex items-center justify-center'
// inline-flex: Flexible container (inline)
// items-center: Vertically center content
// justify-center: Horizontally center content

// Visual styles
'rounded-lg font-medium transition-colors'
// rounded-lg: Large rounded corners
// font-medium: Medium font weight
// transition-colors: Smooth color transitions on hover

// Focus styles (accessibility)
'focus:outline-none focus:ring-2 focus:ring-primary-500'
// Remove default outline, add custom ring on focus
// Important for keyboard navigation!

// Disabled styles
'disabled:pointer-events-none disabled:opacity-50'
// Can't click, looks faded when disabled
```

## 📝 Input Component

### Basic Usage

```tsx
// Simple input
<Input type="text" placeholder="Enter your name" />

// Input with label
<Input label="Email" type="email" />

// Input with error
<Input label="Password" type="password" error="Password too short" />

// Input with all props
<Input
  id="username"
  label="Username"
  type="text"
  placeholder="johndoe"
  error={errors.username}
  value={username}
  onChange={(e) => setUsername(e.target.value)}
/>
```

### Understanding the Code

```typescript
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string    // Optional label above input
  error?: string    // Optional error message below input
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    return (
      <div className="space-y-1">  {/* Wrapper with spacing */}

        {/* Label (only shows if label prop provided) */}
        {label && (
          <label htmlFor={id} className="block text-sm font-medium text-gray-700">
            {label}
          </label>
        )}

        {/* Input field */}
        <input
          id={id}
          ref={ref}
          className={cn(
            // Base styles
            'block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500',

            // Error styles (if error exists)
            error && 'border-red-500 focus:border-red-500 focus:ring-red-500',

            // Custom classes
            className
          )}
          {...props}
        />

        {/* Error message (only shows if error prop provided) */}
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    )
  }
)
```

### Conditional Rendering Explained

```tsx
// && operator: "And then"
{label && <label>{label}</label>}
// If label exists AND is not empty, show the label
// Otherwise, show nothing

// Examples:
label = "Email"     → Shows label ✅
label = ""          → Doesn't show label ❌
label = undefined   → Doesn't show label ❌
```

### Input States

```tsx
// Normal state
<Input placeholder="Type here..." />
// Gray border, black text

// Focus state (when clicked)
<Input placeholder="Type here..." />
// Blue border, blue ring (from focus: classes)

// Error state
<Input error="This field is required" />
// Red border, red ring, red error text below

// Disabled state
<Input disabled />
// Grayed out, can't type
```

## 🎴 Card Component

### Basic Usage

```tsx
// Simple card
<Card>
  <p>Content here</p>
</Card>

// Card with header
<Card>
  <CardHeader>
    <h2>Card Title</h2>
  </CardHeader>
  <CardContent>
    <p>Card content goes here</p>
  </CardContent>
</Card>

// Complete card
<Card>
  <CardHeader>
    <h2>Product Details</h2>
  </CardHeader>
  <CardContent>
    <p>Product description...</p>
  </CardContent>
  <CardFooter>
    <Button>Buy Now</Button>
  </CardFooter>
</Card>
```

### Understanding the Code

```typescript
// Main Card component
export function Card({ className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-lg border bg-white shadow-sm',  // Base card styles
        className  // Additional custom classes
      )}
      {...props}  // All other div props
    />
  )
}

// CardHeader: Top section with border
export function CardHeader({ className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'border-b px-6 py-4',  // Border bottom, padding
        className
      )}
      {...props}
    />
  )
}

// CardContent: Main content area
export function CardContent({ className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'px-6 py-4',  // Padding only
        className
      )}
      {...props}
    />
  )
}

// CardFooter: Bottom section with border
export function CardFooter({ className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'border-t px-6 py-4',  // Border top, padding
        className
      )}
      {...props}
    />
  )
}
```

### Card Composition Pattern

```tsx
// Cards are composable - mix and match parts!

// Minimal card (just content)
<Card>
  <CardContent>Just content</CardContent>
</Card>

// Header + Content
<Card>
  <CardHeader>Title</CardHeader>
  <CardContent>Content</CardContent>
</Card>

// Content + Footer
<Card>
  <CardContent>Content</CardContent>
  <CardFooter>Actions</CardFooter>
</Card>

// All parts
<Card>
  <CardHeader>Header</CardHeader>
  <CardContent>Content</CardContent>
  <CardFooter>Footer</CardFooter>
</Card>

// Multiple contents (totally fine!)
<Card>
  <CardHeader>Title</CardHeader>
  <CardContent>First section</CardContent>
  <CardContent>Second section</CardContent>
  <CardFooter>Actions</CardFooter>
</Card>
```

## 🎯 Best Practices

### 1. Always Use Components, Not Raw HTML

```tsx
// ❌ Bad
<button className="bg-blue-500 px-4 py-2 rounded...">
  Submit
</button>

// ✅ Good
<Button>Submit</Button>
```

### 2. Extend Components When Needed

```tsx
// Add custom classes
<Button className="w-full mt-4">Full Width Button</Button>

// cn() will merge classes properly
// Button's classes + your custom classes = final result
```

### 3. Use Semantic HTML

```tsx
// ✅ Good - Screen readers understand structure
<Card>
  <CardHeader>
    <h2>Product Name</h2>
  </CardHeader>
  <CardContent>
    <p>Description</p>
  </CardContent>
</Card>

// ❌ Bad - Just divs everywhere
<div>
  <div>Product Name</div>
  <div>Description</div>
</div>
```

### 4. Handle Loading and Error States

```tsx
<Button disabled={loading}>
  {loading ? 'Saving...' : 'Save'}
</Button>

<Input
  label="Email"
  error={errors.email}
  {...register('email')}
/>
```

## 🔍 Component Patterns

### Spreading Props

```typescript
// ...props means "all remaining props"
const { className, variant, ...props } = allProps
<button {...props} />

// If allProps = { className: 'custom', onClick: fn, disabled: true }
// Then props = { onClick: fn, disabled: true }
// className and variant were extracted separately
```

### Default Props

```typescript
// Set defaults with destructuring
({ variant = 'default', size = 'md' }) => {
  // If variant not provided, it's 'default'
  // If size not provided, it's 'md'
}
```

### TypeScript Interface Extension

```typescript
// Inherit all props from HTMLButtonElement
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline'  // Add custom prop
}

// Now Button has:
// - All standard button props (onClick, disabled, type, etc.)
// - Plus our custom props (variant)
```

## 📚 Key Takeaways

1. **Reusable components** save time and ensure consistency
2. **cn() utility** intelligently merges Tailwind classes
3. **forwardRef** allows parent components to access child DOM elements
4. **Composition** (Card parts) is more flexible than monolithic components
5. **TypeScript** ensures type safety for props
6. **Spreading props** makes components flexible and extensible

## Next Steps

Continue to [Part 4: Database & Models](./04-database.md) to learn how data is structured and stored!
