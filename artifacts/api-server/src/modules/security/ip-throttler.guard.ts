import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { RedisService } from '../../redis/redis.service';

@Injectable()
export class IpThrottlerGuard implements CanActivate {
  private readonly limit = 200;
  private readonly ttl = 60;

  constructor(private readonly redis: RedisService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown';
    const key = `throttle:ip:${ip}`;
    const count = await this.redis.incr(key);
    if (count === 1) await this.redis.expire(key, this.ttl);
    if (count > this.limit) {
      throw new HttpException('Too many requests from this IP', HttpStatus.TOO_MANY_REQUESTS);
    }
    return true;
  }
}
