import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUE_NOTIFICATIONS } from '../queues.constants';
import { PushNotificationService } from '../../push/push-notification.service';

@Processor(QUEUE_NOTIFICATIONS)
export class NotificationsProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationsProcessor.name);

  constructor(private readonly push: PushNotificationService) {
    super();
  }

  async process(job: Job<{ userId: string; title: string; body: string; data?: object }>) {
    this.logger.log(`Processing notification job ${job.id}`);
    await this.push.sendToUser(job.data.userId, job.data.title, job.data.body, job.data.data);
    return { sent: true };
  }
}
