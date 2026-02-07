import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/database/prisma.service';

@Injectable()
export class SellersRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    return this.prisma.sellerProfile.findUnique({
      where: { id },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  async findByUserId(userId: string) {
    return this.prisma.sellerProfile.findUnique({
      where: { userId },
    });
  }

  async findAll(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    const [sellers, total] = await Promise.all([
      this.prisma.sellerProfile.findMany({
        skip,
        take: limit,
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.sellerProfile.count(),
    ]);
    return { data: sellers, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async create(userId: string, data: any) {
    return this.prisma.$transaction(async (tx) => {
      // Create seller profile
      const seller = await tx.sellerProfile.create({
        data: { ...data, userId },
      });
      // Update user role to SELLER
      await tx.user.update({
        where: { id: userId },
        data: { role: 'SELLER' },
      });
      return seller;
    });
  }

  async update(id: string, data: any) {
    return this.prisma.sellerProfile.update({ where: { id }, data });
  }

  async approve(id: string) {
    return this.prisma.sellerProfile.update({
      where: { id },
      data: { isApproved: true },
    });
  }

  async getStats(sellerId: string) {
    const [totalProducts, totalOrders, revenue] = await Promise.all([
      this.prisma.product.count({ where: { sellerId } }),
      this.prisma.orderItem.count({
        where: { product: { sellerId } },
      }),
      this.prisma.orderItem.aggregate({
        where: { product: { sellerId }, order: { status: 'DELIVERED' } },
        _sum: { subtotal: true },
      }),
    ]);
    return { totalProducts, totalOrders, revenue: revenue._sum.subtotal || 0 };
  }
}
