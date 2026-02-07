import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { SearchProductDto } from './dto/search-product.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ProductsRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    return this.prisma.product.findUnique({
      where: { id },
      include: {
        seller: {
          select: {
            id: true,
            shopName: true,
            userId: true,
          },
        },
        category: true,
      },
    });
  }

  async findBySlug(slug: string) {
    return this.prisma.product.findUnique({
      where: { slug },
      include: {
        seller: {
          select: {
            id: true,
            shopName: true,
          },
        },
        category: true,
      },
    });
  }

  async findBySeller(sellerId: string) {
    return this.prisma.product.findMany({
      where: { sellerId },
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async search(dto: SearchProductDto) {
    const {
      search,
      categoryId,
      minPrice,
      maxPrice,
      inStock,
      sortBy,
      sortOrder,
      page,
      limit,
    } = dto;

    // Build where clause
    const where: Prisma.ProductWhereInput = {
      isActive: true,
      AND: [
        search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {},
        categoryId ? { categoryId } : {},
        minPrice ? { price: { gte: minPrice } } : {},
        maxPrice ? { price: { lte: maxPrice } } : {},
        inStock ? { stock: { gt: 0 } } : {},
      ],
    };

    // Build orderBy
    const orderBy: Prisma.ProductOrderByWithRelationInput = {
      [sortBy || 'createdAt']: sortOrder || 'desc',
    };

    // Get total count
    const total = await this.prisma.product.count({ where });

    // Get products with pagination
    const products = await this.prisma.product.findMany({
      where,
      orderBy,
      skip: ((page || 1) - 1) * (limit || 20),
      take: limit || 20,
      include: {
        seller: {
          select: {
            id: true,
            shopName: true,
          },
        },
        category: true,
      },
    });

    return {
      data: products,
      meta: {
        total,
        page: page || 1,
        limit: limit || 20,
        totalPages: Math.ceil(total / (limit || 20)),
      },
    };
  }

  async findFeatured(limit: number = 8) {
    return this.prisma.product.findMany({
      where: {
        isActive: true,
        isFeatured: true,
        stock: { gt: 0 },
      },
      take: limit,
      include: {
        seller: {
          select: {
            id: true,
            shopName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(sellerId: string, slug: string, dto: CreateProductDto) {
    return this.prisma.product.create({
      data: {
        ...dto,
        sellerId,
        slug,
      },
      include: {
        seller: true,
        category: true,
      },
    });
  }

  async update(id: string, dto: UpdateProductDto) {
    return this.prisma.product.update({
      where: { id },
      data: dto,
      include: {
        seller: true,
        category: true,
      },
    });
  }

  async delete(id: string) {
    return this.prisma.product.delete({
      where: { id },
    });
  }

  async slugExists(slug: string): Promise<boolean> {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      select: { id: true },
    });
    return !!product;
  }

  async updateStock(id: string, quantity: number) {
    return this.prisma.product.update({
      where: { id },
      data: {
        stock: { decrement: quantity },
      },
    });
  }
}
