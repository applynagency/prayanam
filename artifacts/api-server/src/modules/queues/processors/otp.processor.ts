import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUE_OTP } from '../queues.constants';
import { OtpService } from '../../otp/otp.service';

@Processor(QUEUE_OTP)
export class OtpProcessor extends WorkerHost {
  private readonly logger = new Logger(OtpProcessor.name);

  constructor(private readonly otpService: OtpService) {
    super();
  }

  async process(job: Job<{ phone: string; role: string; deviceId?: string }>) {
    this.logger.log(`Processing OTP job ${job.id} for ${job.data.phone}`);
    return this.otpService.sendOtp(job.data.phone, job.data.role, job.data.deviceId);
  }
}
