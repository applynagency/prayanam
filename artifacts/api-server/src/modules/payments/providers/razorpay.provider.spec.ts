import { ConfigService } from '@nestjs/config';
import { RazorpayProvider } from './razorpay.provider';
import * as crypto from 'crypto';

describe('RazorpayProvider', () => {
  const config = {
    get: (key: string) => {
      if (key === 'razorpay.keySecret') return 'test_secret';
      return undefined;
    },
  } as ConfigService;

  let provider: RazorpayProvider;

  beforeEach(() => {
    provider = new RazorpayProvider(config);
  });

  it('verifies valid payment signature', () => {
    const orderId = 'order_123';
    const paymentId = 'pay_456';
    const signature = crypto
      .createHmac('sha256', 'test_secret')
      .update(`${orderId}|${paymentId}`)
      .digest('hex');
    expect(provider.verifySignature(orderId, paymentId, signature)).toBe(true);
  });

  it('rejects invalid signature', () => {
    expect(provider.verifySignature('order_1', 'pay_1', 'invalid')).toBe(false);
  });
});
