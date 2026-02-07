import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { OrdersRepository } from './orders.repository';
import { ProductsRepository } from '../products/products.repository';

@Injectable()
export class OrdersService {
  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly productsRepository: ProductsRepository,
  ) {}

  async findById(id: string) {
    const order = await this.ordersRepository.findById(id);
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async findByUser(userId: string) {
    return this.ordersRepository.findByUser(userId);
  }

  async findAll(page: number = 1, limit: number = 20) {
    return this.ordersRepository.findAll(page, limit);
  }

  async create(userId: string, data: any) {
    // Validate products and calculate totals
    let totalAmount = 0;
    const orderItems = [];

    for (const item of data.items) {
      const product = await this.productsRepository.findById(item.productId);
      if (!product) throw new BadRequestException(`Product ${item.productId} not found`);
      if (!product.isActive) throw new BadRequestException(`Product ${product.name} is not available`);
      if (product.stock < item.quantity) {
        throw new BadRequestException(`Insufficient stock for ${product.name}`);
      }

      orderItems.push({
        productId: product.id,
        quantity: item.quantity,
        price: product.price,
      });
      totalAmount += product.price * item.quantity;
    }

    return this.ordersRepository.create({
      userId,
      addressId: data.addressId,
      totalAmount,
      paymentMethod: data.paymentMethod,
      items: orderItems,
    });
  }

  async updateStatus(id: string, status: string) {
    await this.findById(id);
    return this.ordersRepository.updateStatus(id, status);
  }
}
