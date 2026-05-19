import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards, SetMetadata } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CouponsService } from './coupons.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { Roles, UserRole } from '../../decorators/roles.decorator';
import { IS_PUBLIC_KEY } from '../../guards/jwt-auth.guard';

@ApiTags('Coupons')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT')
@Controller('coupons')
export class CouponsController {
  constructor(private readonly couponsService: CouponsService) {}

  @Post('validate')
  @ApiOperation({ summary: 'Validate a coupon code' })
  validate(@Body('code') code: string, @Body('rideAmount') rideAmount: number) {
    return this.couponsService.validateCoupon(code, rideAmount);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Admin: list all coupons' })
  findAll() {
    return this.couponsService.findAll();
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Admin: create a coupon' })
  create(@Body() dto: CreateCouponDto) {
    return this.couponsService.create(dto);
  }

  @Patch(':id/toggle')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Admin: toggle coupon active status' })
  toggle(@Param('id') id: string) {
    return this.couponsService.toggle(id);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Admin: delete coupon' })
  delete(@Param('id') id: string) {
    return this.couponsService.delete(id);
  }
}
