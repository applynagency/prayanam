import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OtpProvider, OtpSendResult } from '../otp-provider.interface';

@Injectable()
export class Msg91OtpProvider implements OtpProvider {
  readonly name = 'msg91';
  private readonly logger = new Logger(Msg91OtpProvider.name);

  constructor(private readonly config: ConfigService) {}

  async sendOtp(phone: string, otp: string, countryCode: string): Promise<OtpSendResult> {
    const authKey = this.config.get<string>('otp.msg91.authKey');
    const templateId = this.config.get<string>('otp.msg91.templateId');
    const senderId = this.config.get<string>('otp.msg91.senderId');

    if (!authKey || !templateId) {
      return { success: false, error: 'MSG91 credentials not configured' };
    }

    const mobile = phone.replace(/\D/g, '').replace(/^0+/, '');
    const url = new URL('https://control.msg91.com/api/v5/otp');
    url.searchParams.set('template_id', templateId);
    url.searchParams.set('mobile', `${countryCode}${mobile}`);
    url.searchParams.set('otp', otp);
    if (senderId) url.searchParams.set('sender', senderId);

    try {
      const res = await fetch(url.toString(), {
        method: 'POST',
        headers: { authkey: authKey, 'Content-Type': 'application/json' },
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        this.logger.error(`MSG91 failed: ${JSON.stringify(body)}`);
        return { success: false, error: body.message || 'MSG91 send failed' };
      }
      return { success: true, messageId: body.request_id || body.type };
    } catch (err: any) {
      this.logger.error(`MSG91 error: ${err.message}`);
      return { success: false, error: err.message };
    }
  }
}
