# Part 2: Authentication System

## Overview

Authentication is how we verify who a user is. Think of it like showing your ID card before entering a building. Your marketplace needs authentication so users can:

- Create accounts (register)
- Log in securely
- Access protected features (cart, orders, seller dashboard)
- Stay logged in across page refreshes

## 🔐 How Authentication Works

### The Big Picture

```
User enters email/password
         ↓
Hash password and check database
         ↓
If valid, create a session (JWT token)
         ↓
User is logged in!
         ↓
Token stored in cookie (browser remembers you)
```

### Key Components

1. **NextAuth.js**: Handles the authentication logic
2. **Bcrypt**: Hashes passwords securely
3. **JWT (JSON Web Token)**: Stores session information
4. **Zod**: Validates user input
5. **Prisma**: Connects to database

## 📝 User Registration Flow

### Step-by-Step: What Happens When Someone Registers

**File**: `src/app/api/register/route.ts`

```typescript
// 1. User submits registration form with name, email, password
const body = await request.json()

// 2. Validate the data with Zod schema
const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().optional(),
})

// 3. Check if email already exists
const existingUser = await prisma.user.findUnique({
  where: { email: validatedData.email },
})

// 4. Hash the password (NEVER store plain passwords!)
const hashedPassword = await bcrypt.hash(validatedData.password, 12)
// "password123" → "$2a$12$K8Xr.9..." (irreversible!)

// 5. Create user in database
const user = await prisma.user.create({
  data: {
    name: validatedData.name,
    email: validatedData.email,
    password: hashedPassword,
    phone: validatedData.phone,
  },
})

// 6. Return success (without password!)
return NextResponse.json({
  id: user.id,
  name: user.name,
  email: user.email,
})
```

### Why We Hash Passwords

**Bad approach** (NEVER do this):
```typescript
// ❌ Storing plain passwords
user.password = "mypassword123"
// If database is hacked, all passwords are exposed!
```

**Good approach** (what we do):
```typescript
// ✅ Hashing passwords
user.password = await bcrypt.hash("mypassword123", 12)
// Result: "$2a$12$K8Xr.9..." (can't be reversed!)

// Even if database is hacked, passwords are safe
// "12" is the salt rounds (how many times to hash)
// Higher number = more secure but slower
```

### Understanding Zod Validation

**Why we validate**:
```typescript
// Without validation
const email = "not-an-email" // 🤷‍♂️ Anything goes!

// With Zod validation
const email = z.string().email() // ✅ Must be valid email
```

**Complete validation example**:
```typescript
const registerSchema = z.object({
  // Must be string, minimum 2 characters
  name: z.string().min(2, 'Name must be at least 2 characters'),

  // Must be valid email format (has @ and domain)
  email: z.string().email('Invalid email address'),

  // Must be string, minimum 6 characters (security!)
  password: z.string().min(6, 'Password must be at least 6 characters'),

  // Optional means user doesn't have to provide it
  phone: z.string().optional(),
})

// This will throw error if validation fails
const validatedData = registerSchema.parse(body)
```

## 🔑 User Login Flow

### Step-by-Step: What Happens When Someone Logs In

**File**: `src/lib/auth.ts`

```typescript
// 1. User submits email and password
async authorize(credentials) {
  // 2. Check if credentials provided
  if (!credentials?.email || !credentials?.password) {
    throw new Error('Invalid credentials')
  }

  // 3. Find user in database by email
  const user = await prisma.user.findUnique({
    where: { email: credentials.email },
  })

  // 4. Check if user exists and has a password
  if (!user || !user.password) {
    throw new Error('Invalid credentials')
  }

  // 5. Compare submitted password with hashed password
  const isValid = await bcrypt.compare(
    credentials.password,    // "password123"
    user.password           // "$2a$12$K8Xr.9..."
  )
  // bcrypt knows how to compare plain text with hash!

  // 6. If password wrong, reject
  if (!isValid) {
    throw new Error('Invalid credentials')
  }

  // 7. Return user data (will be stored in session)
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    image: user.image,
  }
}
```

### How Password Comparison Works

```typescript
// User's password in database (hashed)
const storedHash = "$2a$12$K8Xr.9vX..."

// User enters password when logging in
const enteredPassword = "password123"

// Bcrypt compares them
const isValid = await bcrypt.compare(enteredPassword, storedHash)
// Returns: true or false

// How it works internally:
// 1. bcrypt hashes the entered password with same salt
// 2. Compares the two hashes
// 3. If identical, password is correct!
```

## 🎫 Session Management (JWT)

### What is a Session?

A session is like a visitor badge. Once you log in, you get a badge (JWT token) that proves you're authenticated. You show this badge with every request.

### How Sessions Work

**File**: `src/lib/auth.ts`

```typescript
callbacks: {
  // Called when creating JWT token (at login)
  async jwt({ token, user }) {
    if (user) {
      // Add custom data to token
      token.id = user.id
      token.role = user.role
    }
    return token
  },

  // Called when accessing session (on every request)
  async session({ session, token }) {
    if (session.user) {
      // Add data from token to session
      session.user.id = token.id as string
      session.user.role = token.role as string
    }
    return session
  },
}
```

### JWT Token Explained

```typescript
// JWT is three parts separated by dots:
// header.payload.signature

// Example JWT:
"eyJhbGc.eyJpZCI6IjEyMy.SflKxwRJ"

// Decoded payload contains:
{
  id: "user-123",
  email: "user@example.com",
  role: "CUSTOMER",
  exp: 1234567890  // Expiration time
}

// Why it's secure:
// 1. Signed with NEXTAUTH_SECRET
// 2. Can't be tampered with (signature verification fails)
// 3. Stored in httpOnly cookie (JavaScript can't access it)
```

### Session Strategy: JWT vs Database

```typescript
session: {
  strategy: 'jwt',  // We use JWT
}

// JWT Strategy (what we use):
// ✅ Faster (no database lookup on every request)
// ✅ Stateless (works with serverless functions)
// ❌ Can't invalidate immediately (must wait for expiration)

// Database Strategy (alternative):
// ✅ Can invalidate immediately (delete from database)
// ✅ More control over active sessions
// ❌ Slower (database query on every request)
// ❌ Doesn't work well with serverless
```

## 🚪 Login Page Component

### Understanding Client Components

**File**: `src/app/(auth)/login/page.tsx`

```typescript
'use client'  // This makes it a Client Component

// Why "use client"?
// - Need useState for form inputs
// - Need browser APIs (form submission)
// - Need interactivity

// Without "use client":
// - Component runs only on server
// - No useState, useEffect, onClick handlers
```

### Form Handling

```typescript
// State for form inputs
const [email, setEmail] = useState('')
const [password, setPassword] = useState('')
const [error, setError] = useState('')
const [loading, setLoading] = useState(false)

// Handle form submission
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()  // Don't reload page!
  setError('')        // Clear previous errors
  setLoading(true)    // Show loading state

  try {
    // Call NextAuth signIn function
    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,  // Don't auto-redirect (we handle it)
    })

    if (result?.error) {
      setError('Invalid email or password')
    } else {
      // Success! Redirect to home or callback URL
      router.push(callbackUrl)
      router.refresh()  // Refresh to update session
    }
  } catch {
    setError('Something went wrong')
  } finally {
    setLoading(false)  // Hide loading state
  }
}
```

### Callback URL Explained

```typescript
// Get callback URL from query params
const callbackUrl = searchParams.get('callbackUrl') || '/'

// Example URLs:
// /login → redirects to /
// /login?callbackUrl=/cart → redirects to /cart after login

// Why this is useful:
// 1. User tries to access /cart (protected)
// 2. App redirects to /login?callbackUrl=/cart
// 3. After login, user goes back to /cart
// 4. Smooth user experience!
```

## 🔒 Protected Routes

### How to Protect a Page

```typescript
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function ProtectedPage() {
  // Get current session
  const session = await getServerSession(authOptions)

  // If not logged in, redirect to login
  if (!session) {
    redirect('/login')
  }

  // User is authenticated!
  return <div>Welcome {session.user.name}!</div>
}
```

### Role-Based Access Control

```typescript
// Check user role
if (!session) {
  redirect('/login')
}

if (session.user.role !== 'SELLER') {
  redirect('/')  // Not authorized!
}

// User is a seller, show seller dashboard
```

## 🛡️ Security Best Practices

### What We Do Right

1. **Password Hashing**: Never store plain passwords
   ```typescript
   await bcrypt.hash(password, 12)  // ✅
   ```

2. **Input Validation**: Check all user input
   ```typescript
   registerSchema.parse(body)  // ✅
   ```

3. **Error Messages**: Don't reveal too much
   ```typescript
   // ❌ "User not found" or "Wrong password"
   // ✅ "Invalid credentials" (both cases)
   ```

4. **HTTPS Only**: In production, use HTTPS
   ```typescript
   // Cookies sent only over HTTPS
   ```

5. **HTTP-Only Cookies**: JavaScript can't access tokens
   ```typescript
   // Prevents XSS attacks
   ```

## 🧪 Testing Authentication

### Manual Testing Checklist

- [ ] Can register with valid data
- [ ] Can't register with existing email
- [ ] Can't register with invalid email
- [ ] Can't register with short password
- [ ] Can login with correct credentials
- [ ] Can't login with wrong password
- [ ] Session persists after page refresh
- [ ] Can logout successfully

## 📚 Key Takeaways

1. **Never store plain passwords** - Always use bcrypt
2. **Always validate input** - Use Zod schemas
3. **Use JWT for sessions** - Fast and scalable
4. **Protect routes** - Check session before rendering
5. **Use meaningful error messages** - But don't reveal too much
6. **Think about user experience** - Callback URLs, loading states

## Next Steps

Continue to [Part 3: UI Components Library](./03-ui-components.md) to learn about reusable UI components!
