import { Test } from '@nestjs/testing';
import { PaymentsService } from '../src/modules/payments/payments.service';
import { PAYMENT_PROVIDER } from '../src/modules/payments/payment-provider.interface';
import { RazorpayProvider } from '../src/modules/payments/providers/razorpay.provider';

describe('Payments webhook (e2e unit)', () => {
  it('rejects webhook with invalid signature', async () => {
    const provider = new RazorpayProvider({
      get: () => 'secret',
    } as any);

    const body = JSON.stringify({ event: 'payment.captured' });
    expect(provider.verifyWebhook(body, 'bad-sig')).toBe(false);
  });
});
