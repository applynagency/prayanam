import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { GeoLocationService } from '../geo/geo-location.service';

export interface ScoredDriver {
  driverId: string;
  score: number;
  distanceKm: number;
}

@Injectable()
export class DriverScoringService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly geo: GeoLocationService,
  ) {}

  async scoreDrivers(
    driverIds: string[],
    pickupLat: number,
    pickupLng: number,
    rideType: string,
  ): Promise<ScoredDriver[]> {
    if (!driverIds.length) return [];

    const drivers = await this.prisma.driver.findMany({
      where: {
        id: { in: driverIds },
        isOnline: true,
        isAvailable: true,
        isSuspended: false,
        kycStatus: 'VERIFIED',
        vehicleType: rideType as any,
        OR: [{ cooldownUntil: null }, { cooldownUntil: { lt: new Date() } }],
      },
      include: { location: true },
    });

    const scored: ScoredDriver[] = [];

    for (const driver of drivers) {
      const pos = await this.geo.getDriverPosition(driver.id);
      const lat = pos?.[1] ?? driver.location?.latitude ?? pickupLat;
      const lng = pos?.[0] ?? driver.location?.longitude ?? pickupLng;
      const distanceKm = haversine(pickupLat, pickupLng, lat, lng);

      let score = 100;
      score -= distanceKm * 10;
      score += (driver.rating - 3) * 5;
      score += Math.min(driver.totalRides / 100, 10);
      score += (driver.trustScore - 50) * 0.2;

      scored.push({ driverId: driver.id, score, distanceKm });
    }

    return scored.sort((a, b) => b.score - a.score);
  }
}

function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
