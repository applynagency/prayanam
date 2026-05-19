import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { RedisService } from './redis.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    RedisService,
    {
      provide: 'REDIS_OPTIONS',
      useFactory: (config: ConfigService) => ({
        host: config.get('redis.host', 'localhost'),
        port: config.get('redis.port', 6379),
        password: config.get('redis.password'),
        lazyConnect: true,
        enableOfflineQueue: false,
        retryStrategy: () => null, // Don't retry — Redis is optional
      }),
      inject: [ConfigService],
    },
  ],
  exports: [RedisService],
})
export class RedisModule {}
