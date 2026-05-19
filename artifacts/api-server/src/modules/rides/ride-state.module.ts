import { Module } from '@nestjs/common';
import { RideStateMachineService } from './ride-state-machine.service';

@Module({
  providers: [RideStateMachineService],
  exports: [RideStateMachineService],
})
export class RideStateModule {}
