import { Controller, Get, Put, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '@/shared/decorators/roles.decorator';
import { Role } from '@/shared/constants/roles.constant';

@ApiTags('admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get admin dashboard stats' })
  async getDashboard() {
    return this.adminService.getDashboardStats();
  }

  @Get('users')
  @ApiOperation({ summary: 'Get all users' })
  async getUsers(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.adminService.getUsers(page, limit);
  }

  @Put('users/:id/role')
  @ApiOperation({ summary: 'Update user role' })
  async updateUserRole(@Param('id') id: string, @Body() data: { role: string }) {
    return this.adminService.updateUserRole(id, data.role);
  }

  @Put('users/:id/toggle-status')
  @ApiOperation({ summary: 'Activate/deactivate user' })
  async toggleUserStatus(@Param('id') id: string) {
    return this.adminService.toggleUserStatus(id);
  }

  @Get('sellers')
  @ApiOperation({ summary: 'Get all sellers' })
  async getSellers(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: 'pending' | 'approved',
  ) {
    return this.adminService.getSellers(page, limit, status);
  }

  @Put('sellers/:id/approve')
  @ApiOperation({ summary: 'Approve seller' })
  async approveSeller(@Param('id') id: string) {
    return this.adminService.approveSeller(id);
  }

  @Get('products')
  @ApiOperation({ summary: 'Get all products' })
  async getProducts(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.adminService.getProducts(page, limit);
  }

  @Get('orders')
  @ApiOperation({ summary: 'Get all orders' })
  async getOrders(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: string,
  ) {
    return this.adminService.getOrders(page, limit, status);
  }
}
