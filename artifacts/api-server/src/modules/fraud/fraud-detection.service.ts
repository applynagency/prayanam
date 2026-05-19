import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { calculateDistance } from '../../utils/pagination';

const MAX_SPEED_KMH = 120;
const MAX_GPS_JUMP_KM = 2;
const MIN_JUMP_SECONDS = 5;

@Injectable()
export class FraudDetectionService {
  private readonly logger = new Logger(FraudDetectionService.name);
  private readonly LAST_LOC_PREFIX = 'fraud:loc:';

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async validateGpsUpdate(
    driverId: string,
    lat: number,
    lng: number,
    speed?: number,
  ): Promise<{ valid: boolean; reason?: string }> {
    const key = `${this.LAST_LOC_PREFIX}${driverId}`;
    const prev = await this.redis.get(key);
    const now = Date.now();

    if (prev) {
      const { lat: pLat, lng: pLng, at } = JSON.parse(prev);
      const elapsedSec = (now - at) / 1000;
      const distKm = calculateDistance(pLat, pLng, lat, lng);

      if (elapsedSec < MIN_JUMP_SECONDS && distKm > MAX_GPS_JUMP_KM) {
        await this.report(driverId, 'FAKE_GPS_JUMP', 'HIGH', { distKm, elapsedSec });
        return { valid: false, reason: 'Suspicious GPS jump detected' };
      }

      if (elapsedSec > 0) {
        const impliedSpeed = (distKm / elapsedSec) * 3600;
        if (impliedSpeed > MAX_SPEED_KMH) {
          await this.report(driverId, 'UNREALISTIC_SPEED', 'MEDIUM', { impliedSpeed });
          return { valid: false, reason: 'Unrealistic movement speed' };
        }
      }
    }

    if (speed !== undefined && speed > MAX_SPEED_KMH) {
      await this.report(driverId, 'UNREALISTIC_SPEED', 'MEDIUM', { speed });
      return { valid: false, reason: 'Reported speed exceeds limit' };
    }

    await this.redis.set(key, JSON.stringify({ lat, lng, at: now }), 300);
    return { valid: true };
  }

  async checkMultipleSessions(userId: string, deviceId: string): Promise<boolean> {
    const sessions = await this.prisma.session.count({
      where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
    });
    if (sessions > 3) {
      await this.reportUser(userId, 'MULTIPLE_SESSIONS', { sessions, deviceId });
      return false;
    }
    return true;
  }

  async trackCancellationAbuse(driverId: string): Promise<void> {
    const key = `fraud:cancel:${driverId}`;
    const count = await this.redis.incr(key);
    if (count === 1) await this.redis.expire(key, 86400);
    if (count >= 10) {
      await this.report(driverId, 'CANCELLATION_ABUSE', 'HIGH', { count });
      await this.adjustTrustScore(driverId, -20);
    }
  }

  async trackRideFarming(driverId: string, rideDurationMin: number): Promise<void> {
    if (rideDurationMin < 2) {
      const key = `fraud:farm:${driverId}`;
      const count = await this.redis.incr(key);
      if (count === 1) await this.redis.expire(key, 86400);
      if (count >= 5) {
        await this.report(driverId, 'RIDE_FARMING', 'HIGH', { count });
      }
    }
  }

  private async report(
    driverId: string,
    type: string,
    severity: string,
    metadata?: object,
  ): Promise<void> {
    await this.prisma.fraudReport.create({
      data: { driverId, type, severity, metadata: metadata as any },
    });
    this.logger.warn(`Fraud report: ${type} for driver ${driverId}`);
  }

  private async reportUser(userId: string, type: string, metadata?: object): Promise<void> {
    const driver = await this.prisma.driver.findUnique({ where: { userId } });
    if (driver) await this.report(driver.id, type, 'MEDIUM', metadata);
  }

  async adjustTrustScore(driverId: string, delta: number): Promise<void> {
    const driver = await this.prisma.driver.findUnique({ where: { id: driverId } });
    if (!driver) return;
    const score = Math.max(0, Math.min(100, driver.trustScore + delta));
    await this.prisma.driver.update({ where: { id: driverId }, data: { trustScore: score } });
  }
}
