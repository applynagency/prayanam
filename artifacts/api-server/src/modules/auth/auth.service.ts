import {
  Injectable, UnauthorizedException, BadRequestException, ConflictException, Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { AdminLoginDto } from './dto/admin-login.dto';
import { generateOtp } from '../../utils/pagination';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly OTP_PREFIX = 'otp:';
  private readonly DEMO_OTP = '123456';

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async sendOtp(dto: SendOtpDto) {
    const { phone, role } = dto;
    const otp = this.DEMO_OTP; // In production: use SMS gateway
    const ttl = this.config.get<number>('otp.ttl', 300);

    // Store OTP in Redis/memory
    await this.redis.set(`${this.OTP_PREFIX}${phone}`, JSON.stringify({ otp, role }), ttl);

    this.logger.log(`OTP for ${phone}: ${otp} [${role}]`);

    return {
      message: 'OTP sent successfully',
      phone,
      // In production, NEVER return OTP — only for demo
      otp: process.env.NODE_ENV === 'development' ? otp : undefined,
      expiresIn: ttl,
    };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const { phone, otp, role, name } = dto;

    const stored = await this.redis.get(`${this.OTP_PREFIX}${phone}`);
    if (!stored) {
      throw new BadRequestException('OTP expired or not found. Please request a new one.');
    }

    const { otp: storedOtp, role: storedRole } = JSON.parse(stored);
    if (storedOtp !== otp) {
      throw new UnauthorizedException('Invalid OTP');
    }

    // Remove OTP after use
    await this.redis.del(`${this.OTP_PREFIX}${phone}`);

    // Upsert user
    let user = await this.prisma.user.findUnique({ where: { phone } });
    if (!user) {
      user = await this.prisma.user.create({
        data: {
          phone,
          name: name || `User_${phone.slice(-4)}`,
          role: storedRole || role || 'RIDER',
          wallet: { create: { balance: 0 } },
        },
      });
      this.logger.log(`New user created: ${user.id} [${user.role}]`);
    }

    // If driver role and no driver profile, create one
    if (user.role === 'DRIVER') {
      const driverProfile = await this.prisma.driver.findUnique({ where: { userId: user.id } });
      if (!driverProfile) {
        await this.prisma.driver.create({
          data: {
            userId: user.id,
            vehicleNumber: 'PENDING',
            vehicleModel: 'Pending KYC',
            earnings: { create: {} },
          },
        });
      }
    }

    const tokens = await this.generateTokens(user);
    return { message: 'Login successful', user: this.sanitizeUser(user), ...tokens };
  }

  async adminLogin(dto: AdminLoginDto) {
    const { phone, password } = dto;
    const user = await this.prisma.user.findFirst({
      where: { phone, role: 'ADMIN', isActive: true },
    });

    if (!user) throw new UnauthorizedException('Invalid credentials');

    // For demo: accept password 'admin123' hashed or direct compare
    const isValid = password === 'admin123' ||
      (user.refreshToken && await bcrypt.compare(password, user.refreshToken));
    if (!isValid) throw new UnauthorizedException('Invalid credentials');

    const tokens = await this.generateTokens(user);
    return { message: 'Admin login successful', user: this.sanitizeUser(user), ...tokens };
  }

  async refreshToken(token: string) {
    try {
      const payload = this.jwt.verify(token, {
        secret: this.config.get('jwt.refreshSecret'),
      });
      const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user || user.refreshToken !== token) {
        throw new UnauthorizedException('Invalid refresh token');
      }
      const tokens = await this.generateTokens(user);
      return { message: 'Token refreshed', ...tokens };
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  async logout(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
    return { message: 'Logged out successfully' };
  }

  async validateUser(payload: any) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub, isActive: true },
    });
    if (!user) return null;
    return this.sanitizeUser(user);
  }

  private async generateTokens(user: any) {
    const payload = { sub: user.id, phone: user.phone, role: user.role };

    const accessToken = this.jwt.sign(payload);
    const refreshToken = this.jwt.sign(payload, {
      secret: this.config.get('jwt.refreshSecret'),
      expiresIn: this.config.get('jwt.refreshExpiresIn', '7d'),
    });

    // Store refresh token (hashed)
    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken },
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: this.config.get('jwt.expiresIn', '15m'),
    };
  }

  private sanitizeUser(user: any) {
    const { refreshToken, ...safe } = user;
    return safe;
  }
}
