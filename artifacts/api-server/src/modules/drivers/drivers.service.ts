import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { GeoLocationService } from '../geo/geo-location.service';
import { FraudDetectionService } from '../fraud/fraud-detection.service';
import { UpdateDriverProfileDto } from './dto/update-driver-profile.dto';
import { UpdateLocationDto } from './dto/update-location.dto';

@Injectable()
export class DriversService {
  private readonly DRIVER_STATUS_PREFIX = 'driver:status:';

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly geo: GeoLocationService,
    private readonly fraud: FraudDetectionService,
  ) {}

  async getProfile(userId: string) {
    const driver = await this.prisma.driver.findUnique({
      where: { userId },
      include: {
        user: { select: { id: true, name: true, phone: true, avatar: true, role: true } },
        earnings: true,
        location: true,
        documents: true,
      },
    });
    if (!driver) throw new NotFoundException('Driver profile not found');
    return driver;
  }

  async updateProfile(userId: string, dto: UpdateDriverProfileDto) {
    const driver = await this.prisma.driver.findUnique({ where: { userId } });
    if (!driver) throw new NotFoundException('Driver not found');

    const { name, email, avatar, ...driverData } = dto as any;

    if (name || email || avatar) {
      await this.prisma.user.update({
        where: { id: userId },
        data: { ...(name && { name }), ...(email && { email }), ...(avatar && { avatar }) },
      });
    }

    return this.prisma.driver.update({
      where: { userId },
      data: driverData,
      include: { user: { select: { name: true, phone: true, avatar: true } } },
    });
  }

  async toggleOnline(userId: string) {
    const driver = await this.prisma.driver.findUnique({ where: { userId } });
    if (!driver) throw new NotFoundException('Driver not found');
    if (driver.isSuspended) throw new BadRequestException('Account suspended');

    const newStatus = !driver.isOnline;
    await this.prisma.driver.update({
      where: { userId },
      data: { isOnline: newStatus, isAvailable: newStatus },
    });

    await this.redis.set(
      `${this.DRIVER_STATUS_PREFIX}${driver.id}`,
      JSON.stringify({ isOnline: newStatus, userId }),
      3600,
    );

    if (!newStatus) {
      await this.geo.removeDriver(driver.id);
    }

    return { isOnline: newStatus, message: newStatus ? 'You are now online' : 'You are now offline' };
  }

  async updateLocation(userId: string, dto: UpdateLocationDto) {
    const driver = await this.prisma.driver.findUnique({ where: { userId } });
    if (!driver) throw new NotFoundException('Driver not found');

    const validation = await this.fraud.validateGpsUpdate(
      driver.id,
      dto.latitude,
      dto.longitude,
      dto.speed,
    );
    if (!validation.valid) {
      throw new BadRequestException(validation.reason || 'Invalid GPS data');
    }

    await this.prisma.driverLocation.upsert({
      where: { driverId: driver.id },
      create: {
        driverId: driver.id,
        latitude: dto.latitude,
        longitude: dto.longitude,
        heading: dto.heading,
      },
      update: {
        latitude: dto.latitude,
        longitude: dto.longitude,
        heading: dto.heading,
      },
    });

    if (driver.isOnline) {
      await this.geo.recordHeartbeat(driver.id, dto.latitude, dto.longitude, dto.speed);
    }

    return { message: 'Location updated' };
  }

  async getEarnings(userId: string) {
    const driver = await this.prisma.driver.findUnique({
      where: { userId },
      include: { earnings: true },
    });
    if (!driver) throw new NotFoundException('Driver not found');
    return driver.earnings;
  }

  async getRideHistory(userId: string) {
    const driver = await this.prisma.driver.findUnique({ where: { userId } });
    if (!driver) throw new NotFoundException('Driver not found');

    return this.prisma.ride.findMany({
      where: { driverId: driver.id },
      include: { rider: { select: { name: true, phone: true } }, rating: true, payment: true },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async getRatings(userId: string) {
    const driver = await this.prisma.driver.findUnique({ where: { userId } });
    if (!driver) throw new NotFoundException('Driver not found');

    const ratings = await this.prisma.rating.findMany({
      where: { driverId: driver.id, driverRating: { not: null } },
      include: { rider: { select: { name: true, avatar: true } }, ride: { select: { createdAt: true } } },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });

    const avg = ratings.reduce((s, r) => s + (r.driverRating || 0), 0) / (ratings.length || 1);
    return { averageRating: +avg.toFixed(1), totalRatings: ratings.length, ratings };
  }

  async findNearbyDrivers(lat: number, lng: number, rideType: string, radiusKm = 5): Promise<string[]> {
    const nearby = await this.geo.findNearbyDrivers(lng, lat, radiusKm);
    if (!nearby.length) return [];

    const drivers = await this.prisma.driver.findMany({
      where: {
        id: { in: nearby },
        isOnline: true,
        isAvailable: true,
        vehicleType: rideType as any,
        kycStatus: 'VERIFIED',
        isSuspended: false,
      },
      select: { id: true },
    });
    return drivers.map((d) => d.id);
  }

  async getDriverById(driverId: string) {
    return this.prisma.driver.findUnique({
      where: { id: driverId },
      include: { user: { select: { name: true, phone: true, avatar: true } }, location: true },
    });
  }

  async incrementEarnings(driverId: string, amount: number) {
    await this.prisma.driverEarning.upsert({
      where: { driverId },
      create: { driverId, today: amount, week: amount, month: amount, total: amount },
      update: {
        today: { increment: amount },
        week: { increment: amount },
        month: { increment: amount },
        total: { increment: amount },
      },
    });

    await this.prisma.driver.update({
      where: { id: driverId },
      data: { totalRides: { increment: 1 } },
    });
  }
}
