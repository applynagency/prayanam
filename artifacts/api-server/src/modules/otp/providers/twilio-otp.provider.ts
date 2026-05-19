import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OtpProvider, OtpSendResult } from '../otp-provider.interface';

@Injectable()
export class TwilioOtpProvider implements OtpProvider {
  readonly name = 'twilio';
  private readonly logger = new Logger(TwilioOtpProvider.name);

  constructor(private readonly config: ConfigService) {}

  async sendOtp(phone: string, otp: string, _countryCode: string): Promise<OtpSendResult> {
    const accountSid = this.config.get<string>('otp.twilio.accountSid');
    const authToken = this.config.get<string>('otp.twilio.authToken');
    const fromNumber = this.config.get<string>('otp.twilio.fromNumber');

    if (!accountSid || !authToken || !fromNumber) {
      return { success: false, error: 'Twilio credentials not configured' };
    }

    const to = phone.startsWith('+') ? phone : `+${phone}`;
    const body = `Your Aethon Ride verification code is: ${otp}. Valid for 5 minutes. Do not share.`;
    const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    const credentials = Buffer.from(`${accountSid}:${authToken}`).toString('base64');

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${credentials}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({ To: to, From: fromNumber, Body: body }),
      });
      const data = await res.json();
      if (!res.ok) {
        this.logger.error(`Twilio failed: ${data.message}`);
        return { success: false, error: data.message };
      }
      return { success: true, messageId: data.sid };
    } catch (err: any) {
      this.logger.error(`Twilio error: ${err.message}`);
      return { success: false, error: err.message };
    }
  }
}
