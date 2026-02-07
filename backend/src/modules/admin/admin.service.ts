import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/database/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const [
      totalUsers,
      totalSellers,
      totalProducts,
      totalOrders,
      pendingOrders,
      revenue,
      recentOrders,
      pendingPayments,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.sellerProfile.count(),
      this.prisma.product.count(),
      this.prisma.order.count(),
      this.prisma.order.count({ where: { status: 'PENDING' } }),
      this.prisma.order.aggregate({
        where: { status: 'DELIVERED' },
        _sum: { totalAmount: true },
      }),
      this.prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true } } },
      }),
      this.prisma.paymentProof.count({ where: { status: 'PENDING' } }),
    ]);

    return {
      totalUsers,
      totalSellers,
      totalProducts,
      totalOrders,
      pendingOrders,
      pendingPayments,
      totalRevenue: revenue._sum.totalAmount || 0,
      recentOrders,
    };
  }

  async getUsers(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        skip,
        take: limit,
        select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count(),
    ]);
    return { data: users, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async getSellers(page: number = 1, limit: number = 20, status?: 'pending' | 'approved') {
    const skip = (page - 1) * limit;
    const where = status === 'pending' ? { isApproved: false } : status === 'approved' ? { isApproved: true } : {};
    const [sellers, total] = await Promise.all([
      this.prisma.sellerProfile.findMany({
        skip,
        take: limit,
        where,
        include: { user: { select: { name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.sellerProfile.count({ where }),
    ]);
    return { data: sellers, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async approveSeller(sellerId: string) {
    return this.prisma.sellerProfile.update({
      where: { id: sellerId },
      data: { isApproved: true },
    });
  }

  async updateUserRole(userId: string, role: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { role },
    });
  }

  async toggleUserStatus(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    return this.prisma.user.update({
      where: { id: userId },
      data: { isActive: !user?.isActive },
    });
  }

  async getProducts(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        skip,
        take: limit,
        include: { seller: { select: { shopName: true } }, category: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.count(),
    ]);
    return { data: products, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async getOrders(page: number = 1, limit: number = 20, status?: string) {
    const skip = (page - 1) * limit;
    const where = status ? { status } : {};
    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        skip,
        take: limit,
        where,
        include: {
          user: { select: { name: true, email: true } },
          items: { include: { product: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where }),
    ]);
    return { data: orders, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }
}
