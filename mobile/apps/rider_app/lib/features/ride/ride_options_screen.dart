import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:aethon_core/aethon_core.dart';
import 'package:aethon_maps/aethon_maps.dart';
import '../../providers/rider_providers.dart';

class RideOptionsScreen extends ConsumerWidget {
  const RideOptionsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ride = ref.watch(rideSessionProvider);
    final estimate = ride.fareEstimate;

    return Scaffold(
      appBar: AppBar(title: const Text('Choose ride')),
      body: Column(
        children: [
          LiveMapWidget(
            pickup: ride.pickup,
            drop: ride.drop,
            polylinePoints: ride.polyline,
            height: 220,
          ),
          if (ride.etaMinutes != null)
            Padding(
              padding: const EdgeInsets.all(8),
              child: Text('ETA ~${ride.etaMinutes} min • ${estimate?.distanceKm.toStringAsFixed(1)} km'),
            ),
          Expanded(
            child: ListView(
              children: RideType.values.map((type) {
                final fare = estimate?.fares[type] ?? 0;
                final eta = estimate?.etaMinutes[type] ?? 0;
                final selected = ride.selectedType == type;
                return Card(
                  color: selected ? AethonColors.primary.withValues(alpha: 0.12) : null,
                  child: ListTile(
                    title: Text(type.label),
                    subtitle: Text('$eta min • Affordable'),
                    trailing: Text('₹$fare',
                        style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
                    onTap: () =>
                        ref.read(rideSessionProvider.notifier).setRideType(type),
                  ),
                );
              }).toList(),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: ElevatedButton(
              onPressed: ride.isLoading
                  ? null
                  : () async {
                      final ok = await ref.read(rideSessionProvider.notifier).bookRide();
                      if (ok && context.mounted) context.go('/searching');
                    },
              child: ride.isLoading
                  ? const CircularProgressIndicator()
                  : const Text('Book ride'),
            ),
          ),
        ],
      ),
    );
  }
}
