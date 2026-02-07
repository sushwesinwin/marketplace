import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/database/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.category.findMany({
      include: { children: true, _count: { select: { products: true } } },
      where: { parentId: null }, // Only top-level categories
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: { children: true, products: { take: 10 } },
    });
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async create(data: { name: string; description?: string; image?: string; parentId?: string }) {
    const slug = data.name.toLowerCase().replace(/\s+/g, '-');
    return this.prisma.category.create({ data: { ...data, slug } });
  }

  async update(id: string, data: any) {
    await this.findById(id);
    return this.prisma.category.update({ where: { id }, data });
  }

  async delete(id: string) {
    await this.findById(id);
    return this.prisma.category.delete({ where: { id } });
  }
}
