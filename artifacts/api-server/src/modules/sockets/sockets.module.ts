import { Module, forwardRef } from '@nestjs/common';
import { RidesGateway } from './rides.gateway';
import { DriversModule } from '../drivers/drivers.module';
import { AuthModule } from '../auth/auth.module';
import { GeoModule } from '../geo/geo.module';

@Module({
  imports: [DriversModule, forwardRef(() => AuthModule), GeoModule],
  providers: [RidesGateway],
  exports: [RidesGateway],
})
export class SocketsModule {}
