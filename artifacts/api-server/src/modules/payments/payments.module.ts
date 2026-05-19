import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { WalletsModule } from '../wallets/wallets.module';
import { RazorpayProvider } from './providers/razorpay.provider';
import { PAYMENT_PROVIDER } from './payment-provider.interface';
import { PushModule } from '../push/push.module';

@Module({
  imports: [WalletsModule, PushModule],
  controllers: [PaymentsController],
  providers: [
    PaymentsService,
    RazorpayProvider,
    { provide: PAYMENT_PROVIDER, useExisting: RazorpayProvider },
  ],
  exports: [PaymentsService],
})
export class PaymentsModule {}
