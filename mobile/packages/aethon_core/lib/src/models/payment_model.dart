class PaymentInitResult {
  const PaymentInitResult({
    required this.orderId,
    required this.amount,
    required this.currency,
    required this.keyId,
    required this.rideId,
    this.idempotencyKey,
    this.success,
    this.method,
  });

  final String? orderId;
  final num amount;
  final String currency;
  final String keyId;
  final String rideId;
  final String? idempotencyKey;
  final bool? success;
  final String? method;

  factory PaymentInitResult.fromJson(Map<String, dynamic> json) {
    return PaymentInitResult(
      orderId: json['orderId'] as String?,
      amount: json['amount'] as num? ?? 0,
      currency: json['currency'] as String? ?? 'INR',
      keyId: json['keyId'] as String? ?? '',
      rideId: json['rideId'] as String? ?? '',
      idempotencyKey: json['idempotencyKey'] as String?,
      success: json['success'] as bool?,
      method: json['method'] as String?,
    );
  }
}

class WalletModel {
  const WalletModel({required this.balance, required this.id});

  final double balance;
  final String id;

  factory WalletModel.fromJson(Map<String, dynamic> json) {
    return WalletModel(
      balance: (json['balance'] as num).toDouble(),
      id: json['id'] as String,
    );
  }
}
