import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { SellersRepository } from './sellers.repository';

@Injectable()
export class SellersService {
  constructor(private readonly sellersRepository: SellersRepository) {}

  async findById(id: string) {
    const seller = await this.sellersRepository.findById(id);
    if (!seller) throw new NotFoundException('Seller not found');
    return seller;
  }

  async findByUserId(userId: string) {
    return this.sellersRepository.findByUserId(userId);
  }

  async findAll(page: number = 1, limit: number = 20) {
    return this.sellersRepository.findAll(page, limit);
  }

  async register(userId: string, data: any) {
    // Check if user already has a seller profile
    const existing = await this.sellersRepository.findByUserId(userId);
    if (existing) throw new ConflictException('You already have a seller account');
    return this.sellersRepository.create(userId, data);
  }

  async update(id: string, data: any) {
    await this.findById(id);
    return this.sellersRepository.update(id, data);
  }

  async approve(id: string) {
    await this.findById(id);
    return this.sellersRepository.approve(id);
  }

  async getDashboardStats(userId: string) {
    const seller = await this.findByUserId(userId);
    if (!seller) throw new NotFoundException('Seller profile not found');
    return this.sellersRepository.getStats(seller.id);
  }
}
