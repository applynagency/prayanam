import {
  Injectable, NotFoundException, BadRequestException, ForbiddenException, Logger,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { DriversService } from '../drivers/drivers.service';
import { WalletsService } from '../wallets/wallets.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateRideDto } from './dto/create-ride.dto';
import { EstimateFareDto } from './dto/estimate-fare.dto';
import { RateRideDto } from './dto/rate-ride.dto';
import { calculateFare, calculateDistance } from '../../utils/pagination';

@Injectable()
export class RidesService {
  private readonly logger = new Logger(RidesService.name);
  private readonly ACTIVE_RIDE_PREFIX = 'ride:active:';

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly driversService: DriversService,
    private readonly walletsService: WalletsService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async estimateFare(dto: EstimateFareDto) {
    const distance = calculateDistance(dto.pickupLat, dto.pickupLng, dto.dropLat, dto.dropLng);
    const fares = {
      BIKE: calculateFare(distance, 'BIKE'),
      AUTO: calculateFare(distance, 'AUTO'),
      CAB: calculateFare(distance, 'CAB'),
      PARCEL: calculateFare(distance, 'PARCEL'),
    };
    const etaMinutes = { BIKE: 4, AUTO: 7, CAB: 9, PARCEL: 6 };
    return { distance: +distance.toFixed(2), fares, etaMinutes };
  }

  async createRide(userId: string, dto: CreateRideDto) {
    // Check for existing active ride
    const existing = await this.prisma.ride.findFirst({
      where: { riderId: userId, status: { in: ['SEARCHING', 'ACCEPTED', 'ARRIVED', 'STARTED'] } },
    });
    if (existing) throw new BadRequestException('You already have an active ride');

    const distance = calculateDistance(dto.pickupLat, dto.pickupLng, dto.dropLat, dto.dropLng);
    const estimatedFare = calculateFare(distance, dto.rideType || 'BIKE');

    // Apply coupon if provided
    let discountAmount = 0;
    if (dto.couponCode) {
      const coupon = await this.prisma.coupon.findFirst({
        where: { code: dto.couponCode.toUpperCase(), isActive: true, expiresAt: { gt: new Date() } },
      });
      if (coupon && estimatedFare >= coupon.minRideAmount) {
        discountAmount = coupon.type === 'FLAT'
          ? coupon.discount
          : Math.round(estimatedFare * coupon.discount / 100);
        await this.prisma.coupon.update({ where: { id: coupon.id }, data: { usedCount: { increment: 1 } } });
      }
    }

    const ride = await this.prisma.ride.create({
      data: {
        riderId: userId,
        pickupAddress: dto.pickupAddress,
        pickupLat: dto.pickupLat,
        pickupLng: dto.pickupLng,
        dropAddress: dto.dropAddress,
        dropLat: dto.dropLat,
        dropLng: dto.dropLng,
        rideType: (dto.rideType as any) || 'BIKE',
        estimatedFare,
        distance: +distance.toFixed(2),
        paymentMethod: (dto.paymentMethod as any) || 'CASH',
        couponCode: dto.couponCode,
        discountAmount,
        status: 'SEARCHING',
        statusLogs: { create: { status: 'SEARCHING' } },
      },
    });

    // Cache active ride
    await this.redis.set(`${this.ACTIVE_RIDE_PREFIX}${ride.id}`, JSON.stringify(ride), 3600);

    // Find nearby drivers (non-blocking)
    this.findAndNotifyDrivers(ride.id, dto.pickupLat, dto.pickupLng, dto.rideType || 'BIKE');

    this.logger.log(`Ride ${ride.id} created for rider ${userId}`);
    return ride;
  }

  private async findAndNotifyDrivers(rideId: string, lat: number, lng: number, rideType: string) {
    try {
      const nearbyDriverIds = await this.driversService.findNearbyDrivers(lat, lng, rideType, 5);
      this.logger.log(`Found ${nearbyDriverIds.length} nearby drivers for ride ${rideId}`);

      // In a full implementation: emit socket events to each driver
      // This will be handled by the SocketGateway listening to this event
    } catch (err) {
      this.logger.error(`Error finding drivers for ride ${rideId}:`, err.message);
    }
  }

  async getRideById(rideId: string, userId: string) {
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
      include: {
        rider: { select: { id: true, name: true, phone: true, avatar: true } },
        driver: { include: { user: { select: { name: true, phone: true, avatar: true } }, location: true } },
        statusLogs: { orderBy: { createdAt: 'asc' } },
        payment: true,
        rating: true,
      },
    });
    if (!ride) throw new NotFoundException('Ride not found');
    return ride;
  }

  async acceptRide(rideId: string, driverUserId: string) {
    const ride = await this.prisma.ride.findUnique({ where: { id: rideId } });
    if (!ride) throw new NotFoundException('Ride not found');
    if (ride.status !== 'SEARCHING') throw new BadRequestException('Ride is no longer available');

    const driver = await this.prisma.driver.findUnique({ where: { userId: driverUserId } });
    if (!driver) throw new NotFoundException('Driver not found');
    if (!driver.isOnline) throw new BadRequestException('You must be online to accept rides');

    const updated = await this.prisma.ride.update({
      where: { id: rideId },
      data: {
        driverId: driver.id,
        status: 'ACCEPTED',
        statusLogs: { create: { status: 'ACCEPTED' } },
      },
      include: {
        rider: { select: { id: true, name: true, phone: true } },
        driver: { include: { user: { select: { name: true, phone: true } } } },
      },
    });

    // Make driver unavailable
    await this.prisma.driver.update({ where: { id: driver.id }, data: { isAvailable: false } });

    // Notify rider
    await this.notificationsService.createNotification(
      ride.riderId, 'RIDE', 'Driver found!',
      `Your driver is on the way. ETA ~5 minutes.`, { rideId },
    );

    return updated;
  }

  async updateStatus(rideId: string, driverUserId: string, newStatus: 'ARRIVED' | 'STARTED') {
    const driver = await this.prisma.driver.findUnique({ where: { userId: driverUserId } });
    if (!driver) throw new NotFoundException('Driver not found');

    const ride = await this.prisma.ride.findUnique({ where: { id: rideId, driverId: driver.id } });
    if (!ride) throw new NotFoundException('Ride not found or not assigned to you');

    const validTransitions: Record<string, string> = {
      ARRIVED: 'ACCEPTED',
      STARTED: 'ARRIVED',
    };
    if (ride.status !== validTransitions[newStatus]) {
      throw new BadRequestException(`Cannot transition to ${newStatus} from ${ride.status}`);
    }

    const updated = await this.prisma.ride.update({
      where: { id: rideId },
      data: {
        status: newStatus as any,
        ...(newStatus === 'STARTED' && { startedAt: new Date() }),
        statusLogs: { create: { status: newStatus as any } },
      },
    });
    return updated;
  }

  async completeRide(rideId: string, driverUserId: string) {
    const driver = await this.prisma.driver.findUnique({ where: { userId: driverUserId } });
    if (!driver) throw new NotFoundException('Driver not found');

    const ride = await this.prisma.ride.findUnique({ where: { id: rideId, driverId: driver.id } });
    if (!ride) throw new NotFoundException('Ride not found');
    if (ride.status !== 'STARTED') throw new BadRequestException('Ride has not been started yet');

    const duration = ride.startedAt
      ? Math.round((Date.now() - ride.startedAt.getTime()) / 60000)
      : 0;

    const actualFare = (ride.estimatedFare || 0) - (ride.discountAmount || 0);

    const updated = await this.prisma.ride.update({
      where: { id: rideId },
      data: {
        status: 'COMPLETED',
        actualFare,
        duration,
        completedAt: new Date(),
        statusLogs: { create: { status: 'COMPLETED' } },
        payment: {
          create: {
            amount: actualFare,
            method: ride.paymentMethod,
            status: ride.paymentMethod === 'CASH' ? 'SUCCESS' : 'PENDING',
          },
        },
      },
    });

    // Credit driver earnings
    await this.driversService.incrementEarnings(driver.id, actualFare * 0.8); // 80% to driver

    // Make driver available again
    await this.prisma.driver.update({ where: { id: driver.id }, data: { isAvailable: true } });

    // Notify rider
    await this.notificationsService.createNotification(
      ride.riderId, 'RIDE', 'Ride completed!',
      `Your ride is complete. Total: ₹${actualFare}. Please rate your experience.`, { rideId },
    );

    await this.redis.del(`${this.ACTIVE_RIDE_PREFIX}${rideId}`);
    this.logger.log(`Ride ${rideId} completed. Fare: ₹${actualFare}`);
    return updated;
  }

  async cancelRide(rideId: string, userId: string, reason?: string) {
    const ride = await this.prisma.ride.findUnique({ where: { id: rideId } });
    if (!ride) throw new NotFoundException('Ride not found');
    if (!['SEARCHING', 'ACCEPTED', 'ARRIVED'].includes(ride.status)) {
      throw new BadRequestException('Cannot cancel a ride that has been started or completed');
    }

    const updated = await this.prisma.ride.update({
      where: { id: rideId },
      data: {
        status: 'CANCELLED',
        cancellationReason: reason,
        statusLogs: { create: { status: 'CANCELLED', note: reason } },
      },
    });

    // Make driver available if assigned
    if (ride.driverId) {
      await this.prisma.driver.update({ where: { id: ride.driverId }, data: { isAvailable: true } });
    }

    await this.redis.del(`${this.ACTIVE_RIDE_PREFIX}${rideId}`);
    return updated;
  }

  async rateRide(rideId: string, userId: string, dto: RateRideDto) {
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
      include: { rating: true },
    });
    if (!ride) throw new NotFoundException('Ride not found');
    if (ride.status !== 'COMPLETED') throw new BadRequestException('Can only rate completed rides');

    const isRider = ride.riderId === userId;
    const driver = ride.driverId ? await this.prisma.driver.findUnique({ where: { id: ride.driverId } }) : null;

    if (ride.rating) {
      await this.prisma.rating.update({
        where: { rideId },
        data: isRider
          ? { driverRating: dto.rating, driverComment: dto.comment }
          : { riderRating: dto.rating, riderComment: dto.comment },
      });
    } else {
      await this.prisma.rating.create({
        data: {
          rideId,
          riderId: ride.riderId,
          driverId: ride.driverId || '',
          ...(isRider ? { driverRating: dto.rating, driverComment: dto.comment } : { riderRating: dto.rating, riderComment: dto.comment }),
        },
      });
    }

    // Update driver average rating
    if (isRider && driver) {
      const allRatings = await this.prisma.rating.findMany({
        where: { driverId: driver.id, driverRating: { not: null } },
      });
      const avg = allRatings.reduce((s, r) => s + (r.driverRating || 0), 0) / allRatings.length;
      await this.prisma.driver.update({ where: { id: driver.id }, data: { rating: +avg.toFixed(1) } });
    }

    return { message: 'Rating submitted successfully' };
  }

  async getActiveRides() {
    return this.prisma.ride.findMany({
      where: { status: { in: ['SEARCHING', 'ACCEPTED', 'ARRIVED', 'STARTED'] } },
      include: {
        rider: { select: { name: true, phone: true } },
        driver: { include: { user: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
