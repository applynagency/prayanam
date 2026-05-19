import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { WalletsService } from '../wallets/wallets.service';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly walletsService: WalletsService,
    private readonly config: ConfigService,
  ) {}

  async initiatePayment(userId: string, dto: InitiatePaymentDto) {
    const ride = await this.prisma.ride.findUnique({
      where: { id: dto.rideId },
      include: { payment: true },
    });
    if (!ride) throw new NotFoundException('Ride not found');
    if (ride.riderId !== userId) throw new BadRequestException('Unauthorized');
    if (ride.status !== 'COMPLETED') throw new BadRequestException('Ride is not completed');

    const amount = ride.actualFare || ride.estimatedFare;

    if (dto.method === 'WALLET') {
      // Deduct from wallet directly
      await this.walletsService.deductMoney(userId, amount, `Payment for ride ${dto.rideId}`, dto.rideId);
      await this.prisma.payment.upsert({
        where: { rideId: dto.rideId },
        create: { rideId: dto.rideId, amount, method: 'WALLET', status: 'SUCCESS' },
        update: { method: 'WALLET', status: 'SUCCESS' },
      });
      return { success: true, method: 'WALLET', amount, message: 'Payment successful via wallet' };
    }

    // For UPI/Card — generate a mock Razorpay order
    const orderId = `order_${Date.now()}`;
    const keyId = this.config.get('razorpay.keyId', 'rzp_test_demo');

    await this.prisma.payment.upsert({
      where: { rideId: dto.rideId },
      create: { rideId: dto.rideId, amount, method: dto.method as any, status: 'PENDING', gatewayOrderId: orderId },
      update: { method: dto.method as any, status: 'PENDING', gatewayOrderId: orderId },
    });

    return {
      orderId,
      amount: amount * 100, // Razorpay uses paise
      currency: 'INR',
      keyId,
      rideId: dto.rideId,
      prefill: { name: 'Aethon Rider', contact: '' },
    };
  }

  async verifyPayment(userId: string, dto: VerifyPaymentDto) {
    const { orderId, paymentId, signature, rideId } = dto;

    const keySecret = this.config.get<string>('razorpay.keySecret', 'demo_secret');
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    // In development, always accept
    const isValid = process.env.NODE_ENV !== 'production' || expectedSignature === signature;
    if (!isValid) throw new BadRequestException('Payment verification failed');

    const payment = await this.prisma.payment.update({
      where: { rideId },
      data: { status: 'SUCCESS', gatewayPaymentId: paymentId, gatewaySignature: signature },
    });

    this.logger.log(`Payment verified for ride ${rideId}: ${paymentId}`);
    return { success: true, payment };
  }

  async getPaymentByRide(rideId: string) {
    const payment = await this.prisma.payment.findUnique({ where: { rideId } });
    if (!payment) throw new NotFoundException('Payment not found');
    return payment;
  }
}
