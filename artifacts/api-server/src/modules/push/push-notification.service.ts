import { Injectable, Logger, Optional } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { FirebaseProvider } from './firebase.provider';
import { QueueService } from '../queues/queue.service';

@Injectable()
export class PushNotificationService {
  private readonly logger = new Logger(PushNotificationService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly firebase: FirebaseProvider,
    @Optional() private readonly queues?: QueueService,
  ) {}

  async sendToUser(
    userId: string,
    title: string,
    body: string,
    data?: object,
  ): Promise<void> {
    const log = await this.prisma.pushNotificationLog.create({
      data: { userId, title, body, status: 'PENDING' },
    });

    const devices = await this.prisma.deviceTracking.findMany({
      where: { userId, fcmToken: { not: null } },
    });

    if (!devices.length) {
      await this.prisma.pushNotificationLog.update({
        where: { id: log.id },
        data: { status: 'SKIPPED', error: 'No FCM tokens' },
      });
      return;
    }

    const stringData = data
      ? Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)]))
      : undefined;

    for (const device of devices) {
      if (!device.fcmToken) continue;
      const result = await this.firebase.sendToToken(device.fcmToken, title, body, stringData);
      if (!result.success) {
        await this.prisma.pushNotificationLog.update({
          where: { id: log.id },
          data: { status: 'FAILED', error: result.error, retries: { increment: 1 } },
        });
        this.logger.warn(`Push failed for user ${userId}: ${result.error}`);
        return;
      }
    }

    await this.prisma.pushNotificationLog.update({
      where: { id: log.id },
      data: { status: 'SENT', sentAt: new Date() },
    });
  }

  async sendRideRequest(driverUserId: string, rideId: string) {
    await this.sendToUser(driverUserId, 'New ride request', 'Tap to accept a nearby ride', { rideId });
  }

  async sendDriverArrival(riderUserId: string, rideId: string) {
    await this.sendToUser(riderUserId, 'Driver arrived', 'Your driver has arrived at pickup', { rideId });
  }

  async sendRideCompleted(riderUserId: string, rideId: string, fare: number) {
    await this.sendToUser(
      riderUserId,
      'Ride completed',
      `Total fare: ₹${fare}. Rate your experience.`,
      { rideId },
    );
  }

  async sendPaymentSuccess(userId: string, amount: number) {
    await this.sendToUser(userId, 'Payment successful', `₹${amount} paid successfully`, {});
  }

  async broadcastTopic(topic: string, title: string, body: string) {
    const log = await this.prisma.pushNotificationLog.create({
      data: { title, body, topic, status: 'PENDING' },
    });
    const result = await this.firebase.sendToTopic(topic, title, body);
    await this.prisma.pushNotificationLog.update({
      where: { id: log.id },
      data: {
        status: result.success ? 'SENT' : 'FAILED',
        error: result.error,
        sentAt: result.success ? new Date() : undefined,
      },
    });
  }

  async queueNotification(userId: string, title: string, body: string, data?: object) {
    if (this.queues) {
      await this.queues.enqueueNotification({ userId, title, body, data });
    } else {
      await this.sendToUser(userId, title, body, data);
    }
  }
}
