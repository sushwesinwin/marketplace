import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { generateSlug } from '@/lib/utils'
import { z } from 'zod'

// Validation schema for product creation
const productSchema = z.object({
  sellerId: z.string().min(1, 'Seller ID is required'),
  name: z.string().min(2, 'Product name must be at least 2 characters'),
  description: z.string().nullable().optional(),
  price: z.number().positive('Price must be a positive number'),
  comparePrice: z.number().positive().nullable().optional(),
  stock: z.number().int().min(0, 'Stock must be a non-negative integer'),
  categoryId: z.string().nullable().optional(),
  images: z.array(z.string().url('Each image must be a valid URL')).min(1, 'At least one image is required'),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
}).refine(
  // Ensure compare price is greater than regular price (if provided)
  (data) => {
    if (data.comparePrice) {
      return data.comparePrice > data.price
    }
    return true
  },
  {
    message: 'Compare price must be greater than regular price',
    path: ['comparePrice'],
  }
)

// POST /api/seller/products - Create new product
export async function POST(request: Request) {
  try {
    // 1. Check authentication
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized - Please log in' },
        { status: 401 }
      )
    }

    // 2. Check if user is a seller
    if (session.user.role !== 'SELLER') {
      return NextResponse.json(
        { error: 'Only sellers can create products' },
        { status: 403 }
      )
    }

    // 3. Parse and validate request body
    const body = await request.json()
    const validatedData = productSchema.parse(body)

    // 4. Verify the seller profile exists and belongs to the user
    const sellerProfile = await prisma.sellerProfile.findUnique({
      where: { id: validatedData.sellerId },
    })

    if (!sellerProfile) {
      return NextResponse.json(
        { error: 'Seller profile not found' },
        { status: 404 }
      )
    }

    // Security check: Ensure the seller profile belongs to the logged-in user
    if (sellerProfile.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Unauthorized - This seller profile does not belong to you' },
        { status: 403 }
      )
    }

    // 5. Verify the seller profile is active and approved
    if (!sellerProfile.isActive || !sellerProfile.isApproved) {
      return NextResponse.json(
        { error: 'Your seller account is not active or approved' },
        { status: 403 }
      )
    }

    // 6. If category provided, verify it exists
    if (validatedData.categoryId) {
      const category = await prisma.category.findUnique({
        where: { id: validatedData.categoryId },
      })

      if (!category) {
        return NextResponse.json(
          { error: 'Category not found' },
          { status: 404 }
        )
      }
    }

    // 7. Generate slug from product name
    let slug = generateSlug(validatedData.name)

    // 8. Check if slug already exists and make it unique
    let counter = 1
    let uniqueSlug = slug

    while (await prisma.product.findUnique({ where: { slug: uniqueSlug } })) {
      // Slug exists, append counter
      uniqueSlug = `${slug}-${counter}`
      counter++
    }

    // Use the unique slug
    slug = uniqueSlug

    // 9. Create the product in database
    const product = await prisma.product.create({
      data: {
        sellerId: validatedData.sellerId,
        categoryId: validatedData.categoryId,
        name: validatedData.name,
        slug,
        description: validatedData.description,
        price: validatedData.price,
        comparePrice: validatedData.comparePrice,
        stock: validatedData.stock,
        images: validatedData.images,
        isActive: validatedData.isActive,
        isFeatured: validatedData.isFeatured,
      },
      include: {
        seller: true,
        category: true,
      },
    })

    // 10. Return the created product
    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    // Handle validation errors from Zod
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    // Log and return generic error
    console.error('Product creation error:', error)
    return NextResponse.json(
      { error: 'Failed to create product. Please try again.' },
      { status: 500 }
    )
  }
}

// GET /api/seller/products - Get seller's products
export async function GET(request: Request) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check if user is a seller
    if (session.user.role !== 'SELLER') {
      return NextResponse.json(
        { error: 'Only sellers can access this endpoint' },
        { status: 403 }
      )
    }

    // Get seller profile
    const sellerProfile = await prisma.sellerProfile.findUnique({
      where: { userId: session.user.id },
    })

    if (!sellerProfile) {
      return NextResponse.json(
        { error: 'Seller profile not found' },
        { status: 404 }
      )
    }

    // Fetch all products for this seller
    const products = await prisma.product.findMany({
      where: {
        sellerId: sellerProfile.id,
      },
      include: {
        category: true,
      },
      orderBy: {
        createdAt: 'desc', // Newest first
      },
    })

    return NextResponse.json(products)
  } catch (error) {
    console.error('Fetch products error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}
