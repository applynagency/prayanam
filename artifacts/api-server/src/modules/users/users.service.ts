import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateSavedLocationDto } from './dto/saved-location.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        wallet: true,
        savedLocations: true,
        _count: { select: { rides: true } },
      },
    });
    if (!user) throw new NotFoundException('User not found');
    const { refreshToken, ...safe } = user as any;
    return safe;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: dto,
    });
    const { refreshToken, ...safe } = user as any;
    return safe;
  }

  async getSavedLocations(userId: string) {
    return this.prisma.savedLocation.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async createSavedLocation(userId: string, dto: CreateSavedLocationDto) {
    return this.prisma.savedLocation.create({
      data: { ...dto, userId },
    });
  }

  async deleteSavedLocation(userId: string, id: string) {
    const loc = await this.prisma.savedLocation.findFirst({ where: { id, userId } });
    if (!loc) throw new NotFoundException('Location not found');
    await this.prisma.savedLocation.delete({ where: { id } });
    return { message: 'Location deleted' };
  }

  async getRideHistory(userId: string) {
    return this.prisma.ride.findMany({
      where: { riderId: userId },
      include: { driver: { include: { user: true } }, rating: true, payment: true },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }
}
