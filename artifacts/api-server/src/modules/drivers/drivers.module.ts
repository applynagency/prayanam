import { Module } from '@nestjs/common';
import { DriversController } from './drivers.controller';
import { DriversService } from './drivers.service';
import { GeoModule } from '../geo/geo.module';
import { FraudModule } from '../fraud/fraud.module';

@Module({
  imports: [GeoModule, FraudModule],
  controllers: [DriversController],
  providers: [DriversService],
  exports: [DriversService],
})
export class DriversModule {}
