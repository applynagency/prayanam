import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getRidesTrend() {
    const days = 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const rides = await this.prisma.ride.findMany({
      where: { createdAt: { gte: startDate } },
      select: { createdAt: true, status: true },
    });

    // Group by date
    const byDate: Record<string, { total: number; completed: number; cancelled: number }> = {};
    for (let i = 0; i < days; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      byDate[key] = { total: 0, completed: 0, cancelled: 0 };
    }

    for (const ride of rides) {
      const key = ride.createdAt.toISOString().split('T')[0];
      if (byDate[key]) {
        byDate[key].total++;
        if (ride.status === 'COMPLETED') byDate[key].completed++;
        if (ride.status === 'CANCELLED') byDate[key].cancelled++;
      }
    }

    return Object.entries(byDate)
      .map(([date, counts]) => ({ date, ...counts }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  async getRevenueTrend() {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 11);
    startDate.setDate(1);

    const payments = await this.prisma.payment.findMany({
      where: { status: 'SUCCESS', createdAt: { gte: startDate } },
      select: { amount: true, createdAt: true },
    });

    const byMonth: Record<string, number> = {};
    for (const p of payments) {
      const key = `${p.createdAt.getFullYear()}-${String(p.createdAt.getMonth() + 1).padStart(2, '0')}`;
      byMonth[key] = (byMonth[key] || 0) + p.amount;
    }

    return Object.entries(byMonth)
      .map(([month, revenue]) => ({ month, revenue: Math.round(revenue) }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }

  async getRideTypeBreakdown() {
    const results = await this.prisma.ride.groupBy({
      by: ['rideType'],
      _count: { id: true },
    });
    return results.map((r) => ({ type: r.rideType, count: r._count.id }));
  }

  async getTopDrivers() {
    return this.prisma.driver.findMany({
      orderBy: { earnings: { total: 'desc' } },
      take: 10,
      include: {
        user: { select: { name: true, phone: true, avatar: true } },
        earnings: true,
      },
    });
  }

  async getPickupHeatmap() {
    const rides = await this.prisma.ride.findMany({
      where: { status: 'COMPLETED' },
      select: { pickupLat: true, pickupLng: true },
      take: 1000,
    });
    return rides.map((r) => ({ lat: r.pickupLat, lng: r.pickupLng }));
  }
}
