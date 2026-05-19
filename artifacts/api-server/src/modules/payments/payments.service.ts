import { Inject, Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { WalletsService } from '../wallets/wallets.service';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { PAYMENT_PROVIDER, PaymentProvider } from './payment-provider.interface';
import { AppLoggerService } from '../logging/app-logger.service';
import { PushNotificationService } from '../push/push-notification.service';
import * as crypto from 'crypto';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly walletsService: WalletsService,
    private readonly config: ConfigService,
    @Inject(PAYMENT_PROVIDER) private readonly provider: PaymentProvider,
    private readonly appLogger: AppLoggerService,
    private readonly push: PushNotificationService,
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
    const idempotencyKey = dto.idempotencyKey || `pay_${ride.id}_${crypto.randomUUID()}`;

    const existing = await this.prisma.payment.findFirst({
      where: { idempotencyKey },
    });
    if (existing?.status === 'SUCCESS') {
      return { success: true, duplicate: true, payment: existing };
    }

    if (dto.method === 'WALLET') {
      await this.walletsService.deductMoney(userId, amount, `Payment for ride ${dto.rideId}`, dto.rideId);
      const payment = await this.prisma.payment.upsert({
        where: { rideId: dto.rideId },
        create: {
          rideId: dto.rideId,
          amount,
          method: 'WALLET',
          status: 'SUCCESS',
          idempotencyKey,
        },
        update: { method: 'WALLET', status: 'SUCCESS', idempotencyKey },
      });
      await this.push.sendPaymentSuccess(userId, amount);
      return { success: true, method: 'WALLET', amount, payment };
    }

    const order = await this.provider.createOrder(amount, dto.rideId, idempotencyKey);

    await this.prisma.payment.upsert({
      where: { rideId: dto.rideId },
      create: {
        rideId: dto.rideId,
        amount,
        method: dto.method as any,
        status: 'PENDING',
        gatewayOrderId: order.orderId,
        idempotencyKey,
      },
      update: {
        method: dto.method as any,
        status: 'PENDING',
        gatewayOrderId: order.orderId,
        idempotencyKey,
      },
    });

    return {
      orderId: order.orderId,
      amount: order.amount,
      currency: order.currency,
      keyId: order.keyId,
      rideId: dto.rideId,
      idempotencyKey,
    };
  }

  async verifyPayment(userId: string, dto: VerifyPaymentDto) {
    const { orderId, paymentId, signature, rideId } = dto;

    const ride = await this.prisma.ride.findUnique({ where: { id: rideId } });
    if (!ride || ride.riderId !== userId) throw new BadRequestException('Unauthorized');

    const isValid =
      this.config.get('nodeEnv') !== 'production' ||
      this.provider.verifySignature(orderId, paymentId, signature);

    if (!isValid) {
      this.appLogger.paymentFailure(rideId, 'Invalid signature');
      throw new BadRequestException('Payment verification failed');
    }

    const payment = await this.prisma.payment.update({
      where: { rideId },
      data: {
        status: 'SUCCESS',
        gatewayPaymentId: paymentId,
        gatewaySignature: signature,
      },
    });

    await this.creditDriverPayout(ride.driverId, payment.amount);
    await this.push.sendPaymentSuccess(userId, payment.amount);
    this.logger.log(`Payment verified for ride ${rideId}: ${paymentId}`);
    return { success: true, payment };
  }

  async handleWebhook(rawBody: string, signature: string) {
    if (!this.provider.verifyWebhook(rawBody, signature)) {
      throw new BadRequestException('Invalid webhook signature');
    }

    const event = JSON.parse(rawBody);
    if (event.event === 'payment.captured') {
      const paymentEntity = event.payload?.payment?.entity;
      const orderId = paymentEntity?.order_id;
      const payment = await this.prisma.payment.findFirst({
        where: { gatewayOrderId: orderId },
        include: { ride: true },
      });
      if (payment && payment.status !== 'SUCCESS') {
        await this.prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'SUCCESS',
            gatewayPaymentId: paymentEntity.id,
          },
        });
        await this.creditDriverPayout(payment.ride.driverId, payment.amount);
      }
    }
    return { received: true };
  }

  async refundPayment(rideId: string, adminUserId: string) {
    const payment = await this.prisma.payment.findUnique({ where: { rideId } });
    if (!payment || !payment.gatewayPaymentId) {
      throw new BadRequestException('No refundable payment found');
    }

    const refund = await this.provider.createRefund(payment.gatewayPaymentId, payment.amount);
    await this.prisma.payment.update({
      where: { rideId },
      data: {
        status: 'REFUNDED',
        refundId: refund.refundId,
        refundedAt: new Date(),
      },
    });

    return { success: true, refund };
  }

  private async creditDriverPayout(driverId: string | null | undefined, amount: number) {
    if (!driverId) return;
    const share = this.config.get<number>('driverSharePercent', 0.8);
    const driverAmount = amount * share;
    await this.prisma.driverEarning.upsert({
      where: { driverId },
      create: { driverId, today: driverAmount, week: driverAmount, month: driverAmount, total: driverAmount },
      update: {
        today: { increment: driverAmount },
        week: { increment: driverAmount },
        month: { increment: driverAmount },
        total: { increment: driverAmount },
      },
    });
  }

  async getPaymentByRide(rideId: string) {
    const payment = await this.prisma.payment.findUnique({ where: { rideId } });
    if (!payment) throw new NotFoundException('Payment not found');
    return payment;
  }
}
