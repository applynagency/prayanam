import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:razorpay_flutter/razorpay_flutter.dart';
import 'package:uuid/uuid.dart';
import 'package:aethon_core/aethon_core.dart';
import 'package:aethon_auth/aethon_auth.dart';
import '../../providers/rider_providers.dart';

class PaymentScreen extends ConsumerStatefulWidget {
  const PaymentScreen({super.key});

  @override
  ConsumerState<PaymentScreen> createState() => _PaymentScreenState();
}

class _PaymentScreenState extends ConsumerState<PaymentScreen> {
  late Razorpay _razorpay;
  String? _orderId;
  String? _rideId;

  @override
  void initState() {
    super.initState();
    _razorpay = Razorpay();
    _razorpay.on(Razorpay.EVENT_PAYMENT_SUCCESS, _onSuccess);
    _razorpay.on(Razorpay.EVENT_PAYMENT_ERROR, _onError);
  }

  @override
  void dispose() {
    _razorpay.clear();
    super.dispose();
  }

  void _onSuccess(PaymentSuccessResponse response) async {
    final repo = ref.read(paymentsRepositoryProvider);
    await repo.verify(
      rideId: _rideId!,
      orderId: _orderId!,
      paymentId: response.paymentId!,
      signature: response.signature!,
    );
    if (mounted) context.go('/rating');
  }

  void _onError(PaymentFailureResponse response) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(response.message ?? 'Payment failed')),
    );
  }

  Future<void> _pay() async {
    final ride = ref.read(rideSessionProvider).activeRide;
    if (ride == null) return;

    final repo = ref.read(paymentsRepositoryProvider);
    final method = ref.read(rideSessionProvider).paymentMethod;

    if (method == PaymentMethod.wallet || method == PaymentMethod.cash) {
      await repo.initiate(rideId: ride.id, method: method);
      if (mounted) context.go('/rating');
      return;
    }

    final result = await repo.initiate(
      rideId: ride.id,
      method: PaymentMethod.upi,
      idempotencyKey: const Uuid().v4(),
    );

    _orderId = result.orderId;
    _rideId = ride.id;

    final options = {
      'key': result.keyId,
      'amount': result.amount,
      'name': 'Aethon Ride',
      'order_id': result.orderId,
      'currency': result.currency,
    };
    _razorpay.open(options);
  }

  @override
  Widget build(BuildContext context) {
    final ride = ref.watch(rideSessionProvider).activeRide;

    return Scaffold(
      appBar: AppBar(title: const Text('Payment')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text('Total fare', style: Theme.of(context).textTheme.bodyMedium),
            Text('₹${ride?.displayFare.toStringAsFixed(0) ?? '0'}',
                style: Theme.of(context).textTheme.headlineMedium),
            const SizedBox(height: 32),
            ElevatedButton(onPressed: _pay, child: const Text('Pay now')),
            TextButton(
              onPressed: () => context.go('/rating'),
              child: const Text('Skip (pay cash)'),
            ),
          ],
        ),
      ),
    );
  }
}
