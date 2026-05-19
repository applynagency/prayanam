import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import {
  PaymentOrder,
  PaymentProvider,
  RefundResult,
} from '../payment-provider.interface';

@Injectable()
export class RazorpayProvider implements PaymentProvider {
  readonly name = 'razorpay';
  private readonly logger = new Logger(RazorpayProvider.name);

  constructor(private readonly config: ConfigService) {}

  private get credentials() {
    return {
      keyId: this.config.get<string>('razorpay.keyId'),
      keySecret: this.config.get<string>('razorpay.keySecret'),
      webhookSecret: this.config.get<string>('razorpay.webhookSecret'),
    };
  }

  async createOrder(
    amount: number,
    receipt: string,
    idempotencyKey: string,
  ): Promise<PaymentOrder> {
    const { keyId, keySecret } = this.credentials;
    const currency = 'INR';
    const amountPaise = Math.round(amount * 100);

    if (!keyId || !keySecret) {
      return {
        orderId: `order_demo_${idempotencyKey.slice(0, 8)}`,
        amount: amountPaise,
        currency,
        keyId: 'rzp_test_demo',
      };
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency,
        receipt,
        notes: { idempotencyKey },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      this.logger.error(`Razorpay order failed: ${JSON.stringify(data)}`);
      throw new Error(data.error?.description || 'Failed to create Razorpay order');
    }

    return {
      orderId: data.id,
      amount: data.amount,
      currency: data.currency,
      keyId,
    };
  }

  verifySignature(orderId: string, paymentId: string, signature: string): boolean {
    const { keySecret } = this.credentials;
    if (!keySecret) return true;
    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');
    return expected === signature;
  }

  verifyWebhook(body: string, signature: string): boolean {
    const { webhookSecret, keySecret } = this.credentials;
    const secret = webhookSecret || keySecret;
    if (!secret) return false;
    const expected = crypto.createHmac('sha256', secret).update(body).digest('hex');
    return expected === signature;
  }

  async createRefund(paymentId: string, amount: number): Promise<RefundResult> {
    const { keyId, keySecret } = this.credentials;
    if (!keyId || !keySecret) {
      return { refundId: `rfnd_demo_${Date.now()}`, status: 'processed' };
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const res = await fetch(`https://api.razorpay.com/v1/payments/${paymentId}/refund`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ amount: Math.round(amount * 100) }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.description || 'Refund failed');
    return { refundId: data.id, status: data.status };
  }
}
