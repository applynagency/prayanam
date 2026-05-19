import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import {
  QUEUE_ANALYTICS,
  QUEUE_CLEANUP,
  QUEUE_NOTIFICATIONS,
  QUEUE_OTP,
  QUEUE_PAYMENTS,
} from './queues.constants';
import { NotificationsProcessor } from './processors/notifications.processor';
import { OtpProcessor } from './processors/otp.processor';
import { QueueService } from './queue.service';
import { OtpModule } from '../otp/otp.module';
import { PushModule } from '../push/push.module';

const defaultJobOptions = {
  attempts: 3,
  backoff: { type: 'exponential' as const, delay: 2000 },
  removeOnComplete: 100,
  removeOnFail: 500,
};

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.get('redis.host'),
          port: config.get('redis.port'),
          password: config.get('redis.password'),
        },
      }),
    }),
    BullModule.registerQueue(
      { name: QUEUE_NOTIFICATIONS, defaultJobOptions },
      { name: QUEUE_OTP, defaultJobOptions },
      { name: QUEUE_PAYMENTS, defaultJobOptions },
      { name: QUEUE_ANALYTICS, defaultJobOptions },
      { name: QUEUE_CLEANUP, defaultJobOptions },
    ),
    OtpModule,
    PushModule,
  ],
  providers: [QueueService, NotificationsProcessor, OtpProcessor],
  exports: [QueueService, BullModule],
})
export class QueuesModule {}
