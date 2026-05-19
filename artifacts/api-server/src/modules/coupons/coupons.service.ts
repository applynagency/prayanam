import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCouponDto } from './dto/create-coupon.dto';

@Injectable()
export class CouponsService {
  constructor(private readonly prisma: PrismaService) {}

  async validateCoupon(code: string, rideAmount: number) {
    const coupon = await this.prisma.coupon.findFirst({
      where: { code: code.toUpperCase(), isActive: true, expiresAt: { gt: new Date() } },
    });
    if (!coupon) throw new BadRequestException('Invalid or expired coupon code');
    if (rideAmount < coupon.minRideAmount) {
      throw new BadRequestException(`Minimum ride amount ₹${coupon.minRideAmount} required for this coupon`);
    }
    if (coupon.usedCount >= coupon.maxUses) {
      throw new BadRequestException('Coupon usage limit reached');
    }

    const discount = coupon.type === 'FLAT'
      ? coupon.discount
      : Math.round(rideAmount * coupon.discount / 100);

    return { valid: true, coupon, discount, finalAmount: rideAmount - discount };
  }

  async findAll() {
    return this.prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async create(dto: CreateCouponDto) {
    return this.prisma.coupon.create({
      data: { ...dto, code: dto.code.toUpperCase() },
    });
  }

  async toggle(id: string) {
    const coupon = await this.prisma.coupon.findUnique({ where: { id } });
    if (!coupon) throw new NotFoundException('Coupon not found');
    return this.prisma.coupon.update({ where: { id }, data: { isActive: !coupon.isActive } });
  }

  async delete(id: string) {
    const coupon = await this.prisma.coupon.findUnique({ where: { id } });
    if (!coupon) throw new NotFoundException('Coupon not found');
    await this.prisma.coupon.delete({ where: { id } });
    return { message: 'Coupon deleted' };
  }
}
