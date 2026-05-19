export interface OtpSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export interface OtpProvider {
  readonly name: string;
  sendOtp(phone: string, otp: string, countryCode: string): Promise<OtpSendResult>;
}

export const OTP_PROVIDER = Symbol('OTP_PROVIDER');
