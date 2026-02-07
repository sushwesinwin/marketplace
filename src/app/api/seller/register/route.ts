import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { z } from 'zod'

// Validation schema for seller registration
const sellerSchema = z.object({
  shopName: z.string().min(2, 'Shop name must be at least 2 characters'),
  description: z.string().optional(),
  kpayNumber: z.string().optional(),
  waveNumber: z.string().optional(),
}).refine(
  // Ensure at least one payment method is provided
  (data) => data.kpayNumber || data.waveNumber,
  {
    message: 'At least one payment method (KPay or Wave) is required',
    path: ['payment'], // Error path
  }
)

// POST /api/seller/register - Create seller profile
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

    // Check if user already has a seller profile
    const existingProfile = await prisma.sellerProfile.findUnique({
      where: { userId: session.user.id },
    })

    if (existingProfile) {
      return NextResponse.json(
        { error: 'You already have a seller profile' },
        { status: 400 }
      )
    }

    // Parse and validate request body
    const body = await request.json()
    const validatedData = sellerSchema.parse(body)

    // Create seller profile and update user role in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create seller profile
      const sellerProfile = await tx.sellerProfile.create({
        data: {
          userId: session.user.id,
          shopName: validatedData.shopName,
          description: validatedData.description,
          kpayNumber: validatedData.kpayNumber,
          waveNumber: validatedData.waveNumber,
          commissionRate: 10, // Default 10% commission
          isApproved: true,   // Auto-approve for now
          isActive: true,
        },
      })

      // 2. Update user role to SELLER
      await tx.user.update({
        where: { id: session.user.id },
        data: { role: 'SELLER' },
      })

      return sellerProfile
    })

    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Seller registration error:', error)
    return NextResponse.json(
      { error: 'Failed to create seller profile' },
      { status: 500 }
    )
  }
}
