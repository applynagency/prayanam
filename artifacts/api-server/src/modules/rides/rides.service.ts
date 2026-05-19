import {
  Injectable, NotFoundException, BadRequestException, Logger, Inject, forwardRef,
} from '@nestjs/common';
import { RideStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { DriversService } from '../drivers/drivers.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateRideDto } from './dto/create-ride.dto';
import { EstimateFareDto } from './dto/estimate-fare.dto';
import { RateRideDto } from './dto/rate-ride.dto';
import { calculateFare, calculateDistance } from '../../utils/pagination';
import { RideStateMachineService } from './ride-state-machine.service';
import { MatchingEngineService } from '../matching/matching-engine.service';
import { RidesGateway } from '../sockets/rides.gateway';
import { PushNotificationService } from '../push/push-notification.service';
import { FraudDetectionService } from '../fraud/fraud-detection.service';
import { MapsService } from '../maps/maps.service';
import { AppLoggerService } from '../logging/app-logger.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RidesService {
  private readonly logger = new Logger(RidesService.name);
  private readonly ACTIVE_RIDE_PREFIX = 'ride:active:';

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly driversService: DriversService,
    private readonly notificationsService: NotificationsService,
    private readonly stateMachine: RideStateMachineService,
    @Inject(forwardRef(() => MatchingEngineService))
    private readonly matchingEngine: MatchingEngineService,
    @Inject(forwardRef(() => RidesGateway))
    private readonly gateway: RidesGateway,
    private readonly push: PushNotificationService,
    private readonly fraud: FraudDetectionService,
    private readonly mapsService: MapsService,
    private readonly appLogger: AppLoggerService,
    private readonly config: ConfigService,
  ) {}

  async estimateFare(dto: EstimateFareDto) {
    let distance = calculateDistance(dto.pickupLat, dto.pickupLng, dto.dropLat, dto.dropLng);
    let etaMinutes = { BIKE: 4, AUTO: 7, CAB: 9, PARCEL: 6 };

    try {
      const eta = await this.mapsService.calculateEta(
        dto.pickupLat, dto.pickupLng, dto.dropLat, dto.dropLng,
      );
      distance = eta.distanceKm;
      const baseEta = eta.etaMinutes;
      etaMinutes = {
        BIKE: baseEta,
        AUTO: baseEta + 3,
        CAB: baseEta + 5,
        PARCEL: baseEta + 2,
      };
    } catch {
      // Fallback to haversine when Maps API unavailable
    }

    const fares = {
      BIKE: calculateFare(distance, 'BIKE'),
      AUTO: calculateFare(distance, 'AUTO'),
      CAB: calculateFare(distance, 'CAB'),
      PARCEL: calculateFare(distance, 'PARCEL'),
    };
    return { distance: +distance.toFixed(2), fares, etaMinutes };
  }

  async createRide(userId: string, dto: CreateRideDto) {
    const existing = await this.prisma.ride.findFirst({
      where: { riderId: userId, status: { in: ['SEARCHING', 'ACCEPTED', 'ARRIVED', 'STARTED'] } },
    });
    if (existing) throw new BadRequestException('You already have an active ride');

    const distance = calculateDistance(dto.pickupLat, dto.pickupLng, dto.dropLat, dto.dropLng);
    const estimatedFare = calculateFare(distance, dto.rideType || 'BIKE');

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
        events: { create: { event: 'RIDE_CREATED' } },
      },
    });

    await this.redis.set(`${this.ACTIVE_RIDE_PREFIX}${ride.id}`, JSON.stringify(ride), 3600);
    this.appLogger.rideEvent(ride.id, 'CREATED', { riderId: userId });

    await this.matchingEngine.startMatching(ride.id);
    this.gateway.emitToRide(ride.id, 'ride:update', { status: 'SEARCHING', rideId: ride.id });

    return ride;
  }

  async acceptRide(rideId: string, driverUserId: string) {
    const driver = await this.prisma.driver.findUnique({ where: { userId: driverUserId } });
    if (!driver) throw new NotFoundException('Driver not found');
    if (!driver.isOnline || driver.isSuspended) {
      throw new BadRequestException('You must be online and verified to accept rides');
    }

    const locked = await this.matchingEngine.lockDriverForRide(driver.id, rideId);
    if (!locked) throw new BadRequestException('Driver is busy with another ride');

    try {
      const updated = await this.stateMachine.transition(rideId, RideStatus.ACCEPTED, {
        actorId: driverUserId,
      });

      await this.prisma.ride.update({
        where: { id: rideId },
        data: { driverId: driver.id },
      });

      await this.prisma.driver.update({
        where: { id: driver.id },
        data: { isAvailable: false },
      });

      const ride = await this.prisma.ride.findUnique({
        where: { id: rideId },
        include: { rider: { select: { id: true, name: true, phone: true } } },
      });

      await this.notificationsService.createNotification(
        ride!.riderId, 'RIDE', 'Driver found!', 'Your driver is on the way.', { rideId },
      );
      this.gateway.emitToRide(rideId, 'ride:accepted', { rideId, driverId: driver.id });
      this.gateway.emitToUser(ride!.riderId, 'ride:accepted', { rideId });

      return updated;
    } catch (err) {
      await this.matchingEngine.releaseDriverLock(driver.id);
      throw err;
    }
  }

  async updateStatus(rideId: string, driverUserId: string, newStatus: 'ARRIVED' | 'STARTED') {
    const driver = await this.prisma.driver.findUnique({ where: { userId: driverUserId } });
    if (!driver) throw new NotFoundException('Driver not found');

    const ride = await this.prisma.ride.findUnique({ where: { id: rideId, driverId: driver.id } });
    if (!ride) throw new NotFoundException('Ride not found or not assigned to you');

    const updated = await this.stateMachine.transition(rideId, newStatus as RideStatus, {
      actorId: driverUserId,
    });

    if (newStatus === 'ARRIVED') {
      await this.push.sendDriverArrival(ride.riderId, rideId);
    }

    this.gateway.emitToRide(rideId, 'ride:update', { status: newStatus, rideId });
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

    const updated = await this.stateMachine.transition(rideId, RideStatus.COMPLETED, {
      actorId: driverUserId,
    });

    await this.prisma.ride.update({
      where: { id: rideId },
      data: { actualFare, duration },
    });

    await this.prisma.payment.upsert({
      where: { rideId },
      create: {
        rideId,
        amount: actualFare,
        method: ride.paymentMethod,
        status: ride.paymentMethod === 'CASH' ? 'SUCCESS' : 'PENDING',
      },
      update: {},
    });

    if (ride.paymentMethod === 'CASH') {
      const share = this.config.get<number>('driverSharePercent', 0.8);
      await this.driversService.incrementEarnings(driver.id, actualFare * share);
    }
    await this.prisma.driver.update({ where: { id: driver.id }, data: { isAvailable: true } });
    await this.matchingEngine.releaseDriverLock(driver.id);
    await this.fraud.trackRideFarming(driver.id, duration);

    await this.notificationsService.createNotification(
      ride.riderId, 'RIDE', 'Ride completed!',
      `Your ride is complete. Total: ₹${actualFare}.`, { rideId },
    );
    await this.push.sendRideCompleted(ride.riderId, rideId, actualFare);

    this.gateway.emitToRide(rideId, 'ride:completed', { rideId, actualFare });
    await this.redis.del(`${this.ACTIVE_RIDE_PREFIX}${rideId}`);
    this.appLogger.rideEvent(rideId, 'COMPLETED', { fare: actualFare });
    return updated;
  }

  async cancelRide(rideId: string, userId: string, reason?: string) {
    const ride = await this.prisma.ride.findUnique({ where: { id: rideId } });
    if (!ride) throw new NotFoundException('Ride not found');

    const updated = await this.stateMachine.transition(rideId, RideStatus.CANCELLED, {
      actorId: userId,
      note: reason,
    });

    if (ride.driverId) {
      await this.prisma.driver.update({
        where: { id: ride.driverId },
        data: { isAvailable: true },
      });
      await this.matchingEngine.releaseDriverLock(ride.driverId);
      const driver = await this.prisma.driver.findUnique({ where: { id: ride.driverId } });
      if (driver) await this.fraud.trackCancellationAbuse(driver.id);
    }

    this.gateway.emitToRide(rideId, 'ride:cancelled', { rideId, reason });
    await this.redis.del(`${this.ACTIVE_RIDE_PREFIX}${rideId}`);
    return updated;
  }

  async adminForceCancel(rideId: string, adminId: string, reason: string) {
    return this.cancelRide(rideId, adminId, reason || 'Cancelled by admin');
  }

  async adminForceComplete(rideId: string, adminId: string) {
    const ride = await this.prisma.ride.findUnique({ where: { id: rideId } });
    if (!ride?.driverId) throw new BadRequestException('Ride has no driver assigned');
    const driver = await this.prisma.driver.findUnique({ where: { id: ride.driverId } });
    if (!driver) throw new NotFoundException('Driver not found');
    if (ride.status === 'ARRIVED') {
      await this.stateMachine.transition(rideId, RideStatus.STARTED, { actorId: adminId, force: true });
    }
    return this.completeRide(rideId, driver.userId);
  }

  async getRideById(rideId: string, _userId: string) {
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
      include: {
        rider: { select: { id: true, name: true, phone: true, avatar: true } },
        driver: {
          include: {
            user: { select: { name: true, phone: true, avatar: true } },
            location: true,
          },
        },
        statusLogs: { orderBy: { createdAt: 'asc' } },
        events: { orderBy: { createdAt: 'asc' }, take: 20 },
        payment: true,
        rating: true,
      },
    });
    if (!ride) throw new NotFoundException('Ride not found');
    return ride;
  }

  async rateRide(rideId: string, userId: string, dto: RateRideDto) {
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
      include: { rating: true },
    });
    if (!ride) throw new NotFoundException('Ride not found');
    if (ride.status !== 'COMPLETED') throw new BadRequestException('Can only rate completed rides');

    const isRider = ride.riderId === userId;
    const driver = ride.driverId
      ? await this.prisma.driver.findUnique({ where: { id: ride.driverId } })
      : null;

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
          ...(isRider
            ? { driverRating: dto.rating, driverComment: dto.comment }
            : { riderRating: dto.rating, riderComment: dto.comment }),
        },
      });
    }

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
