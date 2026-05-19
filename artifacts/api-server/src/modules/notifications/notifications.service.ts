import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { BroadcastDto } from './dto/broadcast.dto';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async createNotification(
    userId: string,
    type: 'RIDE' | 'PROMO' | 'SYSTEM' | 'PAYMENT',
    title: string,
    body: string,
    data?: any,
  ) {
    try {
      return this.prisma.notification.create({
        data: { userId, type, title, body, data },
      });
    } catch (err) {
      this.logger.error('Failed to create notification:', err.message);
    }
  }

  async getUserNotifications(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async markAsRead(userId: string, id: string) {
    await this.prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true },
    });
    return { message: 'Notification marked as read' };
  }

  async markAllAsRead(userId: string) {
    await this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
    return { message: 'All notifications marked as read' };
  }

  async broadcast(dto: BroadcastDto) {
    // Get target user IDs
    const where: any = {};
    if (dto.target === 'riders') where.role = 'RIDER';
    else if (dto.target === 'drivers') where.role = 'DRIVER';

    const users = await this.prisma.user.findMany({
      where: { ...where, isActive: true },
      select: { id: true },
      take: 10000,
    });

    // Batch create notifications
    await this.prisma.notification.createMany({
      data: users.map((u) => ({
        userId: u.id,
        type: 'SYSTEM' as any,
        title: dto.title,
        body: dto.body,
      })),
      skipDuplicates: true,
    });

    this.logger.log(`Broadcast sent to ${users.length} users`);
    return { message: `Notification broadcast to ${users.length} users`, recipientCount: users.length };
  }
}
