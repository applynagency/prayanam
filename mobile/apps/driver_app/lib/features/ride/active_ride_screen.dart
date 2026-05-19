import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:aethon_core/aethon_core.dart';
import 'package:aethon_maps/aethon_maps.dart';
import '../../providers/driver_providers.dart';

class ActiveRideScreen extends ConsumerWidget {
  const ActiveRideScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ride = ref.watch(driverSessionProvider).activeRide;
    if (ride == null) {
      return Scaffold(
        body: Center(
          child: ElevatedButton(
            onPressed: () => context.go('/dashboard'),
            child: const Text('Back to dashboard'),
          ),
        ),
      );
    }

    return Scaffold(
      appBar: AppBar(title: Text(ride.status.apiValue)),
      body: Column(
        children: [
          LiveMapWidget(pickup: ride.pickup, drop: ride.drop, height: 260),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text('Pickup: ${ride.pickupAddress}'),
                Text('Drop: ${ride.dropAddress}'),
                const SizedBox(height: 16),
                if (ride.status == RideStatus.accepted)
                  ElevatedButton(
                    onPressed: () =>
                        ref.read(driverSessionProvider.notifier).markArrived(),
                    child: const Text('Arrived at pickup'),
                  ),
                if (ride.status == RideStatus.arrived)
                  ElevatedButton(
                    onPressed: () => ref.read(driverSessionProvider.notifier).startRide(),
                    child: const Text('Start trip'),
                  ),
                if (ride.status == RideStatus.started)
                  ElevatedButton(
                    onPressed: () async {
                      await ref.read(driverSessionProvider.notifier).completeRide();
                      if (context.mounted) context.go('/dashboard');
                    },
                    child: const Text('Complete ride'),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
