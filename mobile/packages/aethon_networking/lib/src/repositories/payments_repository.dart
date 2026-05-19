import 'package:aethon_core/aethon_core.dart';
import '../dio_client.dart';

class PaymentsRepository {
  PaymentsRepository(this._client);

  final DioClient _client;

  Future<PaymentInitResult> initiate({
    required String rideId,
    required PaymentMethod method,
    String? idempotencyKey,
  }) =>
      _client.post(
        '/payments/initiate',
        body: {
          'rideId': rideId,
          'method': method.apiValue,
          if (idempotencyKey != null) 'idempotencyKey': idempotencyKey,
        },
        parser: (d) => PaymentInitResult.fromJson(Map<String, dynamic>.from(d as Map)),
      );

  Future<Map<String, dynamic>> verify({
    required String rideId,
    required String orderId,
    required String paymentId,
    required String signature,
  }) =>
      _client.post(
        '/payments/verify',
        body: {
          'rideId': rideId,
          'orderId': orderId,
          'paymentId': paymentId,
          'signature': signature,
        },
        parser: (d) => Map<String, dynamic>.from(d as Map),
      );
}
