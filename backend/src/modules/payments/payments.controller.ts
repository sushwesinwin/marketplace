import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '@/shared/decorators/roles.decorator';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { Role } from '@/shared/constants/roles.constant';

@ApiTags('payments')
@Controller('payments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('proof/:orderId')
  @ApiOperation({ summary: 'Upload payment proof for an order' })
  async uploadProof(
    @Param('orderId') orderId: string,
    @CurrentUser('id') userId: string,
    @Body() data: { imageUrl: string },
  ) {
    return this.paymentsService.uploadProof(orderId, userId, data.imageUrl);
  }

  @Get('pending')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get pending payments (Admin)' })
  async getPendingPayments(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.paymentsService.getPendingPayments(page, limit);
  }

  @Put('verify/:proofId')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Verify or reject payment (Admin)' })
  async verifyPayment(
    @Param('proofId') proofId: string,
    @Body() data: { status: 'VERIFIED' | 'REJECTED'; adminNote?: string },
  ) {
    return this.paymentsService.verifyPayment(proofId, data.status, data.adminNote);
  }
}
