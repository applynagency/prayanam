import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import {
  QUEUE_ANALYTICS,
  QUEUE_CLEANUP,
  QUEUE_NOTIFICATIONS,
  QUEUE_OTP,
  QUEUE_PAYMENTS,
} from './queues.constants';

@Injectable()
export class QueueService {
  constructor(
    @InjectQueue(QUEUE_NOTIFICATIONS) private readonly notifications: Queue,
    @InjectQueue(QUEUE_OTP) private readonly otp: Queue,
    @InjectQueue(QUEUE_PAYMENTS) private readonly payments: Queue,
    @InjectQueue(QUEUE_ANALYTICS) private readonly analytics: Queue,
    @InjectQueue(QUEUE_CLEANUP) private readonly cleanup: Queue,
  ) {}

  async enqueueNotification(data: {
    userId: string;
    title: string;
    body: string;
    data?: object;
  }) {
    return this.notifications.add('send', data, { attempts: 3 });
  }

  async enqueueOtp(data: { phone: string; role: string; deviceId?: string }, delayMs = 0) {
    return this.otp.add('send', data, { delay: delayMs, attempts: 3 });
  }

  async enqueuePayment(data: { rideId: string; amount: number; idempotencyKey: string }) {
    return this.payments.add('reconcile', data, {
      jobId: data.idempotencyKey,
      attempts: 5,
    });
  }

  async enqueueAnalytics(event: string, payload: object) {
    return this.analytics.add(event, payload, { attempts: 2 });
  }

  async enqueueCleanup(type: string, payload?: object) {
    return this.cleanup.add(type, payload || {}, { delay: 0 });
  }
}
