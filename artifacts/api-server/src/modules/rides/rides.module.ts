import { Module, forwardRef } from '@nestjs/common';
import { RidesController } from './rides.controller';
import { RidesService } from './rides.service';
import { RideStateModule } from './ride-state.module';
import { DriversModule } from '../drivers/drivers.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { MatchingModule } from '../matching/matching.module';
import { SocketsModule } from '../sockets/sockets.module';
import { PushModule } from '../push/push.module';
import { FraudModule } from '../fraud/fraud.module';
import { MapsModule } from '../maps/maps.module';

@Module({
  imports: [
    RideStateModule,
    DriversModule,
    NotificationsModule,
    MapsModule,
    PushModule,
    FraudModule,
    forwardRef(() => MatchingModule),
    forwardRef(() => SocketsModule),
  ],
  controllers: [RidesController],
  providers: [RidesService],
  exports: [RidesService, RideStateModule],
})
export class RidesModule {}
