export interface PaymentOrder {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

export interface PaymentVerifyResult {
  valid: boolean;
  paymentId?: string;
}

export interface RefundResult {
  refundId: string;
  status: string;
}

export interface PaymentProvider {
  readonly name: string;
  createOrder(amount: number, receipt: string, idempotencyKey: string): Promise<PaymentOrder>;
  verifySignature(orderId: string, paymentId: string, signature: string): boolean;
  verifyWebhook(body: string, signature: string): boolean;
  createRefund(paymentId: string, amount: number): Promise<RefundResult>;
}

export const PAYMENT_PROVIDER = Symbol('PAYMENT_PROVIDER');
