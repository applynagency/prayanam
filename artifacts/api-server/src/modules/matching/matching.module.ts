import { Module, forwardRef } from '@nestjs/common';
import { MatchingEngineService } from './matching-engine.service';
import { DriverScoringService } from './driver-scoring.service';
import { RadiusExpansionStrategy } from './radius-expansion.strategy';
import { GeoModule } from '../geo/geo.module';
import { SocketsModule } from '../sockets/sockets.module';
import { RideStateModule } from '../rides/ride-state.module';

@Module({
  imports: [GeoModule, RideStateModule, forwardRef(() => SocketsModule)],
  providers: [MatchingEngineService, DriverScoringService, RadiusExpansionStrategy],
  exports: [MatchingEngineService, DriverScoringService],
})
export class MatchingModule {}
