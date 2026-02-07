import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { generateOrderNumber, calculateCommission } from '@/lib/utils'
import { z } from 'zod'

// Validation schema for order creation
const orderSchema = z.object({
  addressId: z.string().min(1, 'Address is required'),
  paymentMethod: z.enum(['KPAY', 'WAVE', 'COD']),
  items: z.array(
    z.object({
      productId: z.string(),
      name: z.string(),
      price: z.number(),
      quantity: z.number(),
      image: z.string(),
      sellerId: z.string(),
      sellerName: z.string(),
      stock: z.number(),
    })
  ).min(1, 'Cart is empty'),
})

// POST /api/orders - Create new order
export async function POST(request: Request) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Parse and validate request body
    const body = await request.json()
    const validatedData = orderSchema.parse(body)

    // Verify address belongs to user
    const address = await prisma.address.findUnique({
      where: { id: validatedData.addressId },
    })

    if (!address || address.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Invalid address' },
        { status: 400 }
      )
    }

    // Calculate totals
    const totalAmount = validatedData.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    )

    // Default commission rate (10%)
    const commissionRate = 10
    const { platformCommission } = calculateCommission(totalAmount, commissionRate)

    // Create order with order items in a transaction
    // Transaction ensures all or nothing - if any part fails, everything rolls back
    const order = await prisma.$transaction(async (tx) => {
      // 1. Create the order
      const newOrder = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId: session.user.id,
          addressId: validatedData.addressId,
          totalAmount,
          commissionAmount: platformCommission,
          paymentMethod: validatedData.paymentMethod,
          paymentStatus: 'PENDING',
          orderStatus: 'PENDING',

          // 2. Create order items
          items: {
            create: validatedData.items.map((item) => {
              const itemTotal = item.price * item.quantity
              const { sellerPayout, platformCommission: itemCommission } =
                calculateCommission(itemTotal, commissionRate)

              return {
                productId: item.productId,
                sellerId: item.sellerId,
                productName: item.name,
                productImage: item.image,
                quantity: item.quantity,
                price: item.price,
                subtotal: itemTotal,
                sellerPayout,
                platformCommission: itemCommission,
              }
            }),
          },
        },
        include: {
          items: true,
          address: true,
        },
      })

      // 3. Update product stock
      // Decrease stock for each product in the order
      for (const item of validatedData.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity, // Decrease by quantity ordered
            },
          },
        })
      }

      return newOrder
    })

    // Return created order
    return NextResponse.json(order)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Order creation error:', error)
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    )
  }
}

// GET /api/orders - Get user's orders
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

    // Fetch user's orders
    const orders = await prisma.order.findMany({
      where: {
        userId: session.user.id,
      },
      include: {
        items: true,
        address: true,
      },
      orderBy: {
        createdAt: 'desc', // Newest first
      },
    })

    return NextResponse.json(orders)
  } catch (error) {
    console.error('Fetch orders error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}
