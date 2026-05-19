import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SessionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async createSession(
    userId: string,
    refreshToken: string,
    options?: { deviceId?: string; ip?: string; userAgent?: string },
  ) {
    const hash = await bcrypt.hash(refreshToken, 10);
    const expiresIn = this.config.get<string>('jwt.refreshExpiresIn', '7d');
    const expiresAt = this.parseExpiry(expiresIn);

    await this.prisma.session.create({
      data: {
        userId,
        deviceId: options?.deviceId,
        refreshTokenHash: hash,
        ipAddress: options?.ip,
        userAgent: options?.userAgent,
        expiresAt,
      },
    });

    if (options?.deviceId) {
      await this.prisma.deviceTracking.upsert({
        where: { userId_deviceId: { userId, deviceId: options.deviceId } },
        create: {
          userId,
          deviceId: options.deviceId,
          lastSeenAt: new Date(),
        },
        update: { lastSeenAt: new Date() },
      });
    }
  }

  async validateRefreshToken(userId: string, refreshToken: string): Promise<boolean> {
    const sessions = await this.prisma.session.findMany({
      where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
    });

    for (const session of sessions) {
      if (await bcrypt.compare(refreshToken, session.refreshTokenHash)) {
        return true;
      }
    }
    return false;
  }

  async rotateRefreshToken(
    userId: string,
    oldToken: string,
    newToken: string,
    options?: { deviceId?: string; ip?: string },
  ) {
    await this.revokeAllForUser(userId);
    await this.createSession(userId, newToken, options);
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: newToken },
    });
  }

  async revokeAllForUser(userId: string) {
    await this.prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async registerFcmToken(userId: string, deviceId: string, fcmToken: string, platform?: string) {
    await this.prisma.deviceTracking.upsert({
      where: { userId_deviceId: { userId, deviceId } },
      create: { userId, deviceId, fcmToken, platform },
      update: { fcmToken, platform, lastSeenAt: new Date() },
    });
  }

  private parseExpiry(exp: string): Date {
    const match = exp.match(/^(\d+)([dhms])$/);
    const now = Date.now();
    if (!match) return new Date(now + 7 * 86400000);
    const n = parseInt(match[1], 10);
    const unit = match[2];
    const multipliers: Record<string, number> = { d: 86400000, h: 3600000, m: 60000, s: 1000 };
    return new Date(now + n * (multipliers[unit] || 86400000));
  }
}
