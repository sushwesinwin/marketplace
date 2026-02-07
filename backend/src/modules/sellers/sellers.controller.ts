import { Controller, Get, Post, Put, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SellersService } from './sellers.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '@/shared/decorators/roles.decorator';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { Role } from '@/shared/constants/roles.constant';

@ApiTags('sellers')
@Controller('sellers')
export class SellersController {
  constructor(private readonly sellersService: SellersService) {}

  @Post('register')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Register as a seller' })
  async register(
    @CurrentUser('id') userId: string,
    @Body() data: { shopName: string; description?: string; phone: string; kpayNumber?: string; waveNumber?: string },
  ) {
    return this.sellersService.register(userId, data);
  }

  @Get('dashboard')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SELLER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get seller dashboard stats' })
  async getDashboard(@CurrentUser('id') userId: string) {
    return this.sellersService.getDashboardStats(userId);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SELLER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get seller profile' })
  async getProfile(@CurrentUser('id') userId: string) {
    return this.sellersService.findByUserId(userId);
  }

  @Put('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SELLER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update seller profile' })
  async updateProfile(
    @CurrentUser('id') userId: string,
    @Body() data: any,
  ) {
    const seller = await this.sellersService.findByUserId(userId);
    return this.sellersService.update(seller!.id, data);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get seller by ID (public)' })
  async findById(@Param('id') id: string) {
    return this.sellersService.findById(id);
  }
}
