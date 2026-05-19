import { Controller, Get, SetMetadata } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { IS_PUBLIC_KEY } from '../../guards/jwt-auth.guard';

@ApiTags('Health')
@Controller()
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Get('healthz')
  @SetMetadata(IS_PUBLIC_KEY, true)
  @ApiOperation({ summary: 'Liveness check' })
  healthz() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: '2.0.0',
    };
  }

  @Get('readyz')
  @SetMetadata(IS_PUBLIC_KEY, true)
  @ApiOperation({ summary: 'Readiness check (DB + Redis)' })
  async readyz() {
    let dbStatus = 'up';
    let redisStatus = 'up';

    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      dbStatus = 'down';
    }

    try {
      await this.redis.set('health:ping', '1', 5);
    } catch {
      redisStatus = 'down';
    }

    const ready = dbStatus === 'up';
    return {
      status: ready ? 'ready' : 'not_ready',
      timestamp: new Date().toISOString(),
      services: { database: dbStatus, redis: redisStatus },
    };
  }

  @Get()
  @SetMetadata(IS_PUBLIC_KEY, true)
  @ApiOperation({ summary: 'Root endpoint' })
  root() {
    return {
      name: 'Aethon Ride API',
      version: '2.0.0',
      docs: '/api/docs',
      health: '/api/healthz',
      readiness: '/api/readyz',
    };
  }
}
