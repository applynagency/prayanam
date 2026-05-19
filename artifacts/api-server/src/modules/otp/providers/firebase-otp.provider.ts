import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OtpProvider, OtpSendResult } from '../otp-provider.interface';

/**
 * Firebase phone auth typically runs client-side. This provider uses Identity Toolkit
 * REST API when FIREBASE_API_KEY is configured for server-initiated flows.
 */
@Injectable()
export class FirebaseOtpProvider implements OtpProvider {
  readonly name = 'firebase';
  private readonly logger = new Logger(FirebaseOtpProvider.name);

  constructor(private readonly config: ConfigService) {}

  async sendOtp(phone: string, _otp: string, countryCode: string): Promise<OtpSendResult> {
    const apiKey = this.config.get<string>('otp.firebase.apiKey');
    if (!apiKey) {
      return { success: false, error: 'Firebase API key not configured' };
    }

    const e164 = phone.startsWith('+') ? phone : `+${countryCode}${phone.replace(/\D/g, '')}`;
    const url = `https://identitytoolkit.googleapis.com/v1/accounts:sendVerificationCode?key=${apiKey}`;

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: e164, recaptchaToken: 'SERVER' }),
      });
      const data = await res.json();
      if (!res.ok) {
        this.logger.error(`Firebase OTP failed: ${JSON.stringify(data)}`);
        return { success: false, error: data.error?.message || 'Firebase send failed' };
      }
      return { success: true, messageId: data.sessionInfo };
    } catch (err: any) {
      this.logger.error(`Firebase OTP error: ${err.message}`);
      return { success: false, error: err.message };
    }
  }
}
