import { Module } from '@nestjs/common';
import { RidesGateway } from './rides.gateway';
import { DriversModule } from '../drivers/drivers.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [DriversModule, AuthModule],
  providers: [RidesGateway],
  exports: [RidesGateway],
})
export class SocketsModule {}
