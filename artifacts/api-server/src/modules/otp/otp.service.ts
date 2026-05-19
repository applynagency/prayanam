import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../redis/redis.service';
import { generateOtp } from '../../utils/pagination';
import { OTP_PROVIDER, OtpProvider } from './otp-provider.interface';

export interface OtpPayload {
  otp: string;
  role: string;
  attempts: number;
  countryCode: string;
}

@Injectable()
export class OtpService {
  private readonly logger = new Logger(OtpService.name);
  private readonly OTP_PREFIX = 'otp:';
  private readonly COOLDOWN_PREFIX = 'otp:cooldown:';
  private readonly SEND_COUNT_PREFIX = 'otp:sendcount:';
  private readonly VERIFY_ATTEMPTS_PREFIX = 'otp:attempts:';
  private readonly LOGIN_THROTTLE_PREFIX = 'otp:login:';

  constructor(
    @Inject(OTP_PROVIDER) private readonly provider: OtpProvider,
    private readonly redis: RedisService,
    private readonly config: ConfigService,
  ) {}

  parsePhone(phone: string): { e164: string; countryCode: string; national: string } {
    const cleaned = phone.replace(/[\s-]/g, '');
    if (!/^\+?[1-9]\d{6,14}$/.test(cleaned)) {
      throw new BadRequestException('Invalid phone number format. Use E.164 e.g. +919876543210');
    }
    const e164 = cleaned.startsWith('+') ? cleaned : `+${cleaned}`;
    const match = e164.match(/^\+(\d{1,3})(\d+)$/);
    if (!match) throw new BadRequestException('Could not parse country code');
    return { e164, countryCode: match[1], national: match[2] };
  }

  async sendOtp(phone: string, role: string, deviceId?: string): Promise<{
    message: string;
    phone: string;
    expiresIn: number;
    otp?: string;
  }> {
    const { e164, countryCode } = this.parsePhone(phone);
    const ttl = this.config.get<number>('otp.ttl', 300);
    const cooldown = this.config.get<number>('otp.resendCooldown', 60);
    const maxSendPerHour = this.config.get<number>('otp.maxSendPerHour', 10);

    if (await this.redis.exists(`${this.COOLDOWN_PREFIX}${e164}`)) {
      const remaining = await this.redis.ttl(`${this.COOLDOWN_PREFIX}${e164}`);
      throw new HttpException(
        `Please wait ${remaining}s before requesting another OTP`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const sendCountKey = `${this.SEND_COUNT_PREFIX}${e164}`;
    const sendCount = await this.redis.incr(sendCountKey);
    if (sendCount === 1) await this.redis.expire(sendCountKey, 3600);
    if (sendCount > maxSendPerHour) {
      throw new HttpException('OTP send limit exceeded. Try again later.', HttpStatus.TOO_MANY_REQUESTS);
    }

    const otp =
      this.config.get<string>('otp.provider') === 'demo' &&
      this.config.get<string>('nodeEnv') !== 'production'
        ? '123456'
        : generateOtp();

    const payload: OtpPayload = { otp, role, attempts: 0, countryCode };
    await this.redis.set(`${this.OTP_PREFIX}${e164}`, JSON.stringify(payload), ttl);
    await this.redis.set(`${this.COOLDOWN_PREFIX}${e164}`, '1', cooldown);

    const result = await this.provider.sendOtp(e164, otp, countryCode);
    if (!result.success) {
      this.logger.error(`OTP provider ${this.provider.name} failed: ${result.error}`);
      if (this.config.get<string>('nodeEnv') === 'production') {
        throw new BadRequestException('Failed to send OTP. Please try again.');
      }
    }

    if (deviceId) {
      await this.redis.hset(`otp:device:${e164}`, deviceId, String(Date.now()));
    }

    this.logger.log(`OTP sent via ${this.provider.name} to ${e164}`);

    return {
      message: 'OTP sent successfully',
      phone: e164,
      expiresIn: ttl,
      otp:
        this.config.get<string>('nodeEnv') === 'development' &&
        this.config.get<string>('otp.provider') === 'demo'
          ? otp
          : undefined,
    };
  }

  async verifyOtp(phone: string, otp: string): Promise<OtpPayload> {
    const { e164 } = this.parsePhone(phone);
    const maxRetries = this.config.get<number>('otp.maxRetries', 5);

    const throttleKey = `${this.LOGIN_THROTTLE_PREFIX}${e164}`;
    const throttleCount = parseInt((await this.redis.get(throttleKey)) || '0', 10);
    if (throttleCount >= maxRetries * 2) {
      throw new HttpException('Too many failed attempts. Try again later.', HttpStatus.TOO_MANY_REQUESTS);
    }

    const stored = await this.redis.get(`${this.OTP_PREFIX}${e164}`);
    if (!stored) {
      throw new BadRequestException('OTP expired or not found. Please request a new one.');
    }

    const payload: OtpPayload = JSON.parse(stored);
    const attemptsKey = `${this.VERIFY_ATTEMPTS_PREFIX}${e164}`;
    const attempts = await this.redis.incr(attemptsKey);
    if (attempts === 1) await this.redis.expire(attemptsKey, 600);

    if (payload.otp !== otp) {
      await this.redis.incr(throttleKey);
      await this.redis.expire(throttleKey, 900);
      if (attempts >= maxRetries) {
        await this.redis.del(`${this.OTP_PREFIX}${e164}`);
        throw new BadRequestException('Maximum OTP attempts exceeded. Request a new OTP.');
      }
      throw new BadRequestException('Invalid OTP');
    }

    await this.redis.del(
      `${this.OTP_PREFIX}${e164}`,
      `${this.VERIFY_ATTEMPTS_PREFIX}${e164}`,
      throttleKey,
    );

    return payload;
  }
}
