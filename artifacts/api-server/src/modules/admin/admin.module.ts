import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { RidesModule } from '../rides/rides.module';
import { PaymentsModule } from '../payments/payments.module';

@Module({
  imports: [RidesModule, PaymentsModule],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
