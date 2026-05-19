import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { DriversModule } from './modules/drivers/drivers.module';
import { RidesModule } from './modules/rides/rides.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { WalletsModule } from './modules/wallets/wallets.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AdminModule } from './modules/admin/admin.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { CouponsModule } from './modules/coupons/coupons.module';
import { ComplaintsModule } from './modules/complaints/complaints.module';
import { SocketsModule } from './modules/sockets/sockets.module';
import { HealthModule } from './modules/health/health.module';
import { OtpModule } from './modules/otp/otp.module';
import { MapsModule } from './modules/maps/maps.module';
import { GeoModule } from './modules/geo/geo.module';
import { MatchingModule } from './modules/matching/matching.module';
import { UploadModule } from './modules/upload/upload.module';
import { PushModule } from './modules/push/push.module';
import { QueuesModule } from './modules/queues/queues.module';
import { LoggingModule } from './modules/logging/logging.module';
import { AuditModule } from './modules/audit/audit.module';
import { FraudModule } from './modules/fraud/fraud.module';
import { SecurityModule } from './modules/security/security.module';
import { IpThrottlerGuard } from './modules/security/ip-throttler.guard';
import configuration from './config/configuration';
import { validateEnv } from './config/env.validation';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: ['.env', '.env.local'],
      validate: validateEnv,
    }),

    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          ttl: config.get<number>('throttleTtl', 60000),
          limit: config.get<number>('throttleLimit', 100),
        },
      ],
    }),

    LoggingModule,
    AuditModule,
    PrismaModule,
    RedisModule,
    OtpModule,
    GeoModule,
    FraudModule,
    MapsModule,
    PushModule,
    UploadModule,
    QueuesModule,
    MatchingModule,

    AuthModule,
    UsersModule,
    DriversModule,
    RidesModule,
    PaymentsModule,
    WalletsModule,
    NotificationsModule,
    AdminModule,
    AnalyticsModule,
    CouponsModule,
    ComplaintsModule,
    SocketsModule,
    HealthModule,
    SecurityModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: IpThrottlerGuard },
  ],
})
export class AppModule {}
