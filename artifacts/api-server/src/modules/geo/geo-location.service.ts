import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';

@Injectable()
export class GeoLocationService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(GeoLocationService.name);
  private geoKey: string;
  private readonly HEARTBEAT_PREFIX = 'driver:heartbeat:';
  private readonly ONLINE_PREFIX = 'driver:online:';

  constructor(
    private readonly redis: RedisService,
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {
    this.geoKey = this.config.get<string>('geo.driverGeoKey', 'drivers:geo');
  }

  private cleanupTimer?: ReturnType<typeof setInterval>;

  onModuleInit() {
    this.logger.log('GeoLocationService initialized');
    this.cleanupTimer = setInterval(() => {
      this.cleanupInactiveDrivers().catch((err) =>
        this.logger.error(`Geo cleanup error: ${err.message}`),
      );
    }, 60_000);
  }

  onModuleDestroy() {
    if (this.cleanupTimer) clearInterval(this.cleanupTimer);
  }

  async indexDriver(driverId: string, lng: number, lat: number, rideType?: string): Promise<void> {
    await this.redis.geoAdd(this.geoKey, lng, lat, driverId);
    await this.redis.set(
      `${this.ONLINE_PREFIX}${driverId}`,
      JSON.stringify({ lng, lat, rideType, at: Date.now() }),
      this.config.get<number>('geo.inactiveTimeoutSec', 90) * 2,
    );
  }

  async removeDriver(driverId: string): Promise<void> {
    await this.redis.geoRemove(this.geoKey, driverId);
    await this.redis.del(`${this.ONLINE_PREFIX}${driverId}`, `${this.HEARTBEAT_PREFIX}${driverId}`);
  }

  async recordHeartbeat(
    driverId: string,
    lat: number,
    lng: number,
    speed?: number,
  ): Promise<void> {
    const ttl = this.config.get<number>('geo.inactiveTimeoutSec', 90);
    await this.redis.set(`${this.HEARTBEAT_PREFIX}${driverId}`, String(Date.now()), ttl);
    await this.indexDriver(driverId, lng, lat);

    await this.prisma.driverHeartbeat.create({
      data: { driverId, latitude: lat, longitude: lng, speed },
    });
  }

  async findNearbyDrivers(
    lng: number,
    lat: number,
    radiusKm: number,
    limit = 20,
  ): Promise<string[]> {
    return this.redis.geoRadius(this.geoKey, lng, lat, radiusKm, limit);
  }

  async getDriverPosition(driverId: string): Promise<[number, number] | null> {
    return this.redis.geoPos(this.geoKey, driverId);
  }

  async isDriverOnline(driverId: string): Promise<boolean> {
    return this.redis.exists(`${this.HEARTBEAT_PREFIX}${driverId}`);
  }

  async cleanupInactiveDrivers(): Promise<void> {
    const timeoutMs = this.config.get<number>('geo.inactiveTimeoutSec', 90) * 1000;
    const onlineDrivers = await this.prisma.driver.findMany({
      where: { isOnline: true },
      select: { id: true },
    });

    for (const driver of onlineDrivers) {
      const lastBeat = await this.redis.get(`${this.HEARTBEAT_PREFIX}${driver.id}`);
      if (!lastBeat) continue;
      const elapsed = Date.now() - parseInt(lastBeat, 10);
      if (elapsed > timeoutMs) {
        await this.removeDriver(driver.id);
        await this.prisma.driver.update({
          where: { id: driver.id },
          data: { isOnline: false, isAvailable: false },
        });
        this.logger.warn(`Driver ${driver.id} marked offline (heartbeat timeout)`);
      }
    }
  }
}
