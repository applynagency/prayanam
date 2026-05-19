import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { paginate, getPaginationParams } from '../../utils/pagination';
import { AuditService } from '../audit/audit.service';
import { PaymentsService } from '../payments/payments.service';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly paymentsService: PaymentsService,
  ) {}

  async getStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalUsers, totalDrivers, totalRides, todayRides,
      totalRevenue, activeRides, onlineDrivers, pendingKyc, fraudOpen,
    ] = await Promise.all([
      this.prisma.user.count({ where: { role: { not: 'ADMIN' }, deletedAt: null } }),
      this.prisma.driver.count({ where: { deletedAt: null } }),
      this.prisma.ride.count(),
      this.prisma.ride.count({ where: { createdAt: { gte: today } } }),
      this.prisma.payment.aggregate({ where: { status: 'SUCCESS' }, _sum: { amount: true } }),
      this.prisma.ride.count({ where: { status: { in: ['SEARCHING', 'ACCEPTED', 'ARRIVED', 'STARTED'] } } }),
      this.prisma.driver.count({ where: { isOnline: true } }),
      this.prisma.driver.count({ where: { kycStatus: 'PENDING' } }),
      this.prisma.fraudReport.count({ where: { resolved: false } }),
    ]);

    return {
      totalUsers,
      totalDrivers,
      totalRides,
      todayRides,
      totalRevenue: totalRevenue._sum.amount || 0,
      activeRides,
      onlineDrivers,
      pendingKyc,
      openFraudReports: fraudOpen,
    };
  }

  async getUsers(query: { page: number; limit: number; role?: string; search?: string }) {
    const { page, limit, skip } = getPaginationParams(query);
    const where: any = { deletedAt: null };
    if (query.role) where.role = query.role;
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search } },
        { email: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { wallet: true, _count: { select: { rides: true } } },
        omit: { refreshToken: true },
      }),
      this.prisma.user.count({ where }),
    ]);

    return paginate(data, total, page, limit);
  }

  async getUserDetails(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        wallet: { include: { transactions: { take: 20, orderBy: { createdAt: 'desc' } } } },
        driverProfile: { include: { earnings: true, documents: true } },
        _count: { select: { rides: true, complaints: true } },
      },
      omit: { refreshToken: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async toggleUserActive(id: string, adminId: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    const updated = await this.prisma.user.update({
      where: { id },
      data: { isActive: !user.isActive },
    });
    await this.audit.log({
      userId: adminId,
      action: updated.isActive ? 'USER_ACTIVATED' : 'USER_BANNED',
      entity: 'User',
      entityId: id,
    });
    return { isActive: updated.isActive, message: `User ${updated.isActive ? 'activated' : 'deactivated'}` };
  }

  async suspendDriver(driverId: string, adminId: string, reason: string) {
    const driver = await this.prisma.driver.update({
      where: { id: driverId },
      data: { isSuspended: true, suspendReason: reason, isOnline: false, isAvailable: false },
    });
    await this.audit.log({
      userId: adminId,
      action: 'DRIVER_SUSPENDED',
      entity: 'Driver',
      entityId: driverId,
      metadata: { reason },
    });
    return driver;
  }

  async unsuspendDriver(driverId: string, adminId: string) {
    const driver = await this.prisma.driver.update({
      where: { id: driverId },
      data: { isSuspended: false, suspendReason: null },
    });
    await this.audit.log({ userId: adminId, action: 'DRIVER_UNSUSPENDED', entity: 'Driver', entityId: driverId });
    return driver;
  }

  async getDrivers(query: { page: number; limit: number; kycStatus?: string; isOnline?: string }) {
    const { page, limit, skip } = getPaginationParams(query);
    const where: any = { deletedAt: null };
    if (query.kycStatus) where.kycStatus = query.kycStatus;
    if (query.isOnline !== undefined) where.isOnline = query.isOnline === 'true';

    const [data, total] = await Promise.all([
      this.prisma.driver.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true, phone: true, avatar: true, isActive: true } }, earnings: true },
      }),
      this.prisma.driver.count({ where }),
    ]);

    return paginate(data, total, page, limit);
  }

  async updateDriverKyc(driverId: string, status: string, adminId: string, note?: string) {
    const driver = await this.prisma.driver.findUnique({ where: { id: driverId } });
    if (!driver) throw new NotFoundException('Driver not found');

    const updated = await this.prisma.driver.update({
      where: { id: driverId },
      data: { kycStatus: status as any },
    });
    await this.audit.log({
      userId: adminId,
      action: `KYC_${status}`,
      entity: 'Driver',
      entityId: driverId,
      metadata: { note },
    });
    return updated;
  }

  async getRides(query: { page: number; limit: number; status?: string }) {
    const { page, limit, skip } = getPaginationParams(query);
    const where: any = {};
    if (query.status) where.status = query.status;

    const [data, total] = await Promise.all([
      this.prisma.ride.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          rider: { select: { name: true, phone: true } },
          driver: { include: { user: { select: { name: true, phone: true } } } },
        },
      }),
      this.prisma.ride.count({ where }),
    ]);

    return paginate(data, total, page, limit);
  }

  async getFraudReports(page = 1, limit = 20) {
    const { skip } = getPaginationParams({ page, limit });
    const [data, total] = await Promise.all([
      this.prisma.fraudReport.findMany({
        where: { resolved: false },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { driver: { include: { user: { select: { name: true, phone: true } } } } },
      }),
      this.prisma.fraudReport.count({ where: { resolved: false } }),
    ]);
    return paginate(data, total, page, limit);
  }

  async resolveFraudReport(id: string, adminId: string) {
    const report = await this.prisma.fraudReport.update({
      where: { id },
      data: { resolved: true, resolvedAt: new Date() },
    });
    await this.audit.log({ userId: adminId, action: 'FRAUD_RESOLVED', entity: 'FraudReport', entityId: id });
    return report;
  }

  async getSettings(city?: string) {
    const settings = await this.prisma.adminSetting.findMany({
      where: city ? { OR: [{ city: null }, { city }] } : undefined,
    });
    return Object.fromEntries(settings.map((s) => [s.key, s.value]));
  }

  async updateSetting(key: string, value: string, city?: string, adminId?: string) {
    const setting = await this.prisma.adminSetting.upsert({
      where: { key },
      create: { key, value, city },
      update: { value, city },
    });
    if (adminId) {
      await this.audit.log({
        userId: adminId,
        action: 'SETTING_UPDATED',
        entity: 'AdminSetting',
        entityId: key,
        metadata: { value, city },
      });
    }
    return setting;
  }

  async updateSurgePricing(city: string, multiplier: number, adminId: string) {
    return this.updateSetting(`surge_${city}`, String(multiplier), city, adminId);
  }

  async manualPayout(driverId: string, amount: number, adminId: string) {
    await this.prisma.driverEarning.upsert({
      where: { driverId },
      create: { driverId, today: amount, week: amount, month: amount, total: amount },
      update: { total: { increment: amount } },
    });
    await this.audit.log({
      userId: adminId,
      action: 'MANUAL_PAYOUT',
      entity: 'Driver',
      entityId: driverId,
      metadata: { amount },
    });
    return { success: true, amount };
  }

  async refundRidePayment(rideId: string, adminId: string) {
    await this.audit.log({ userId: adminId, action: 'PAYMENT_REFUND', entity: 'Ride', entityId: rideId });
    return this.paymentsService.refundPayment(rideId, adminId);
  }
}
