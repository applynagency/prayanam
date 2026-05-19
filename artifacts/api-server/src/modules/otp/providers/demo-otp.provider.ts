import { Injectable, Logger } from '@nestjs/common';
import { OtpProvider, OtpSendResult } from '../otp-provider.interface';

@Injectable()
export class DemoOtpProvider implements OtpProvider {
  readonly name = 'demo';
  private readonly logger = new Logger(DemoOtpProvider.name);

  async sendOtp(phone: string, otp: string, _countryCode?: string): Promise<OtpSendResult> {
    this.logger.log(`[DEMO] OTP ${otp} sent to ${phone}`);
    return { success: true, messageId: `demo-${Date.now()}` };
  }
}
