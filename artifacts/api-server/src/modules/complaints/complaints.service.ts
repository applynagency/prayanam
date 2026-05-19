import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { paginate, getPaginationParams } from '../../utils/pagination';

@Injectable()
export class ComplaintsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateComplaintDto) {
    return this.prisma.complaint.upsert({
      where: { rideId: dto.rideId },
      create: { userId, rideId: dto.rideId, type: dto.type, description: dto.description },
      update: { type: dto.type, description: dto.description },
    });
  }

  async getUserComplaints(userId: string) {
    return this.prisma.complaint.findMany({
      where: { userId },
      include: { ride: { select: { pickupAddress: true, dropAddress: true, createdAt: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAll(query: { status?: string; page: number; limit: number }) {
    const { page, limit, skip } = getPaginationParams(query);
    const where: any = {};
    if (query.status) where.status = query.status;

    const [data, total] = await Promise.all([
      this.prisma.complaint.findMany({
        where, skip, take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true, phone: true } },
          ride: { select: { pickupAddress: true, dropAddress: true } },
        },
      }),
      this.prisma.complaint.count({ where }),
    ]);
    return paginate(data, total, page, limit);
  }

  async resolve(id: string, adminNote: string) {
    const complaint = await this.prisma.complaint.findUnique({ where: { id } });
    if (!complaint) throw new NotFoundException('Complaint not found');
    return this.prisma.complaint.update({
      where: { id },
      data: { status: 'RESOLVED', adminNote, resolvedAt: new Date() },
    });
  }
}
