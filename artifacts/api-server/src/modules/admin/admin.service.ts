import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { paginate, getPaginationParams } from '../../utils/pagination';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalUsers, totalDrivers, totalRides, todayRides,
      totalRevenue, activeRides, onlineDrivers, pendingKyc,
    ] = await Promise.all([
      this.prisma.user.count({ where: { role: { not: 'ADMIN' } } }),
      this.prisma.driver.count(),
      this.prisma.ride.count(),
      this.prisma.ride.count({ where: { createdAt: { gte: today } } }),
      this.prisma.payment.aggregate({ where: { status: 'SUCCESS' }, _sum: { amount: true } }),
      this.prisma.ride.count({ where: { status: { in: ['SEARCHING', 'ACCEPTED', 'ARRIVED', 'STARTED'] } } }),
      this.prisma.driver.count({ where: { isOnline: true } }),
      this.prisma.driver.count({ where: { kycStatus: 'PENDING' } }),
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
    };
  }

  async getUsers(query: { page: number; limit: number; role?: string; search?: string }) {
    const { page, limit, skip } = getPaginationParams(query);
    const where: any = {};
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

  async toggleUserActive(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    const updated = await this.prisma.user.update({
      where: { id },
      data: { isActive: !user.isActive },
    });
    return { isActive: updated.isActive, message: `User ${updated.isActive ? 'activated' : 'deactivated'}` };
  }

  async getDrivers(query: { page: number; limit: number; kycStatus?: string; isOnline?: string }) {
    const { page, limit, skip } = getPaginationParams(query);
    const where: any = {};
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

  async updateDriverKyc(driverId: string, status: string, note?: string) {
    const driver = await this.prisma.driver.findUnique({ where: { id: driverId } });
    if (!driver) throw new NotFoundException('Driver not found');

    return this.prisma.driver.update({
      where: { id: driverId },
      data: { kycStatus: status as any },
    });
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

  async getSettings() {
    const settings = await this.prisma.adminSetting.findMany();
    return Object.fromEntries(settings.map((s) => [s.key, s.value]));
  }

  async updateSetting(key: string, value: string) {
    return this.prisma.adminSetting.upsert({
      where: { key },
      create: { key, value },
      update: { value },
    });
  }
}
