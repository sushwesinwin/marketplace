import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/database/prisma.service';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  async uploadProof(orderId: string, userId: string, imageUrl: string) {
    // Verify order belongs to user
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
    });
    if (!order) throw new NotFoundException('Order not found');
    if (order.paymentMethod === 'COD') {
      throw new BadRequestException('COD orders do not require payment proof');
    }

    // Check if proof already exists
    const existing = await this.prisma.paymentProof.findUnique({
      where: { orderId },
    });
    if (existing) {
      return this.prisma.paymentProof.update({
        where: { orderId },
        data: { imageUrl, status: 'PENDING' },
      });
    }

    return this.prisma.paymentProof.create({
      data: { orderId, imageUrl },
    });
  }

  async getPendingPayments(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    const [payments, total] = await Promise.all([
      this.prisma.paymentProof.findMany({
        where: { status: 'PENDING' },
        skip,
        take: limit,
        include: {
          order: {
            include: {
              user: { select: { id: true, name: true, email: true } },
            },
          },
        },
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.paymentProof.count({ where: { status: 'PENDING' } }),
    ]);
    return { data: payments, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async verifyPayment(proofId: string, status: 'VERIFIED' | 'REJECTED', adminNote?: string) {
    const proof = await this.prisma.paymentProof.findUnique({
      where: { id: proofId },
      include: { order: true },
    });
    if (!proof) throw new NotFoundException('Payment proof not found');

    return this.prisma.$transaction(async (tx) => {
      // Update payment proof
      const updated = await tx.paymentProof.update({
        where: { id: proofId },
        data: { status, verifiedAt: new Date() },
      });

      // If verified, update order status
      if (status === 'VERIFIED') {
        await tx.order.update({
          where: { id: proof.orderId },
          data: { status: 'CONFIRMED' },
        });
      }

      return updated;
    });
  }
}
