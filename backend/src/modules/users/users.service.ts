import { Injectable, NotFoundException } from '@nestjs/common';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async findById(id: string) {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByEmail(email: string) {
    return this.usersRepository.findByEmail(email);
  }

  async findAll(page: number = 1, limit: number = 20) {
    return this.usersRepository.findAll(page, limit);
  }

  async update(id: string, data: any) {
    await this.findById(id); // Ensure user exists
    return this.usersRepository.update(id, data);
  }

  async updateRole(id: string, role: string) {
    await this.findById(id);
    return this.usersRepository.updateRole(id, role);
  }

  async deactivate(id: string) {
    await this.findById(id);
    return this.usersRepository.deactivate(id);
  }
}
