import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:aethon_core/aethon_core.dart';
import '../../providers/driver_providers.dart';

class IncomingRideScreen extends ConsumerStatefulWidget {
  const IncomingRideScreen({super.key});

  @override
  ConsumerState<IncomingRideScreen> createState() => _IncomingRideScreenState();
}

class _IncomingRideScreenState extends ConsumerState<IncomingRideScreen> {
  int _seconds = 15;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (_seconds <= 0) {
        _timer?.cancel();
        if (mounted) context.pop();
        return;
      }
      setState(() => _seconds--);
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final ride = ref.watch(driverSessionProvider).incomingRide;
    if (ride == null) return const SizedBox.shrink();

    return Scaffold(
      backgroundColor: AethonColors.background,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            children: [
              Text('New ride request', style: Theme.of(context).textTheme.headlineMedium),
              const SizedBox(height: 8),
              Text('$_seconds s', style: Theme.of(context).textTheme.titleLarge),
              const SizedBox(height: 24),
              Card(
                child: ListTile(
                  title: Text(ride.pickupAddress),
                  subtitle: Text('→ ${ride.dropAddress}'),
                  trailing: Text('₹${ride.estimatedFare.toStringAsFixed(0)}',
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 20)),
                ),
              ),
              const Spacer(),
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton(
                      onPressed: () {
                        ref.read(driverSessionProvider.notifier).rejectRide();
                        context.pop();
                      },
                      child: const Text('Reject'),
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: ElevatedButton(
                      onPressed: () async {
                        final ok =
                            await ref.read(driverSessionProvider.notifier).acceptRide();
                        if (ok && context.mounted) context.go('/active-ride');
                      },
                      child: const Text('Accept'),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
