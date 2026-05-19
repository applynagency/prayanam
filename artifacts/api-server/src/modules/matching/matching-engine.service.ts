import { Injectable, Logger } from '@nestjs/common';
import { RideStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { GeoLocationService } from '../geo/geo-location.service';
import { DriverScoringService } from './driver-scoring.service';
import { RadiusExpansionStrategy } from './radius-expansion.strategy';
import { RidesGateway } from '../sockets/rides.gateway';
import { RideStateMachineService } from '../rides/ride-state-machine.service';

@Injectable()
export class MatchingEngineService {
  private readonly logger = new Logger(MatchingEngineService.name);
  private readonly LOCK_PREFIX = 'ride:match:lock:';
  private readonly BROADCAST_PREFIX = 'ride:broadcast:';

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly geo: GeoLocationService,
    private readonly scoring: DriverScoringService,
    private readonly radiusStrategy: RadiusExpansionStrategy,
    private readonly gateway: RidesGateway,
    private readonly stateMachine: RideStateMachineService,
  ) {}

  async startMatching(rideId: string): Promise<void> {
    const locked = await this.redis.setnx(`${this.LOCK_PREFIX}${rideId}`, '1', 3600);
    if (!locked) return;

    const ride = await this.prisma.ride.findUnique({ where: { id: rideId } });
    if (!ride || ride.status !== RideStatus.SEARCHING) {
      await this.redis.del(`${this.LOCK_PREFIX}${rideId}`);
      return;
    }

    this.matchWithExpansion(rideId, ride.pickupLat, ride.pickupLng, ride.rideType).catch((err) => {
      this.logger.error(`Matching failed for ${rideId}: ${err.message}`);
    });
  }

  private async matchWithExpansion(
    rideId: string,
    lat: number,
    lng: number,
    rideType: string,
  ): Promise<void> {
    const maxRetries = this.radiusStrategy.getMaxRetries();
    const timeoutMs = this.radiusStrategy.getBroadcastTimeoutMs();

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      const ride = await this.prisma.ride.findUnique({ where: { id: rideId } });
      if (!ride || ride.status !== RideStatus.SEARCHING) {
        await this.redis.del(`${this.LOCK_PREFIX}${rideId}`);
        return;
      }

      const radiusKm = this.radiusStrategy.getRadiusForAttempt(attempt);
      const nearby = await this.geo.findNearbyDrivers(lng, lat, radiusKm, 30);
      const scored = await this.scoring.scoreDrivers(nearby, lat, lng, rideType);

      if (scored.length > 0) {
        const topDrivers = scored.slice(0, 10);
        await this.broadcastToDrivers(rideId, ride, topDrivers.map((d) => d.driverId));
        const accepted = await this.waitForAcceptance(rideId, timeoutMs);
        if (accepted) {
          await this.redis.del(`${this.LOCK_PREFIX}${rideId}`);
          return;
        }
      }

      this.logger.log(
        `Ride ${rideId} attempt ${attempt + 1}: radius ${radiusKm}km, drivers ${scored.length}`,
      );
      await this.sleep(timeoutMs);
    }

    await this.autoCancelNoDriver(rideId);
    await this.redis.del(`${this.LOCK_PREFIX}${rideId}`);
  }

  private async broadcastToDrivers(rideId: string, ride: any, driverIds: string[]): Promise<void> {
    await this.redis.set(
      `${this.BROADCAST_PREFIX}${rideId}`,
      JSON.stringify({ driverIds, at: Date.now() }),
      120,
    );

    for (const driverId of driverIds) {
      await this.redis.set(`ride:offer:${rideId}:${driverId}`, '1', 30);
      const driver = await this.prisma.driver.findUnique({
        where: { id: driverId },
        include: { user: { select: { id: true, name: true } } },
      });
      if (driver) {
        this.gateway.emitToUser(driver.userId, 'ride:request', {
          rideId,
          pickup: { lat: ride.pickupLat, lng: ride.pickupLng, address: ride.pickupAddress },
          drop: { lat: ride.dropLat, lng: ride.dropLng, address: ride.dropAddress },
          estimatedFare: ride.estimatedFare,
          rideType: ride.rideType,
        });
      }
    }

    this.gateway.emitToRide(rideId, 'ride:update', { status: 'SEARCHING', driversNotified: driverIds.length });
    await this.logRideEvent(rideId, 'DRIVERS_BROADCAST', { driverIds });
  }

  private async waitForAcceptance(rideId: string, timeoutMs: number): Promise<boolean> {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const ride = await this.prisma.ride.findUnique({ where: { id: rideId } });
      if (ride?.status === RideStatus.ACCEPTED) return true;
      if (ride?.status !== RideStatus.SEARCHING) return false;
      await this.sleep(1000);
    }
    return false;
  }

  private async autoCancelNoDriver(rideId: string): Promise<void> {
    const ride = await this.prisma.ride.findUnique({ where: { id: rideId } });
    if (!ride || ride.status !== RideStatus.SEARCHING) return;

    await this.stateMachine.transition(rideId, RideStatus.CANCELLED, {
      actorId: 'system',
      note: 'No drivers available',
    });

    this.gateway.emitToRide(rideId, 'ride:cancelled', {
      reason: 'No drivers available in your area. Please try again.',
    });
    this.logger.warn(`Ride ${rideId} auto-cancelled — no driver found`);
  }

  async lockDriverForRide(driverId: string, rideId: string): Promise<boolean> {
    const key = `driver:lock:${driverId}`;
    return this.redis.setnx(key, rideId, 300);
  }

  async releaseDriverLock(driverId: string): Promise<void> {
    await this.redis.del(`driver:lock:${driverId}`);
  }

  async setDriverCooldown(driverId: string, minutes = 5): Promise<void> {
    await this.prisma.driver.update({
      where: { id: driverId },
      data: { cooldownUntil: new Date(Date.now() + minutes * 60 * 1000) },
    });
  }

  private async logRideEvent(rideId: string, event: string, payload?: object): Promise<void> {
    await this.prisma.rideEvent.create({ data: { rideId, event, payload } });
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
