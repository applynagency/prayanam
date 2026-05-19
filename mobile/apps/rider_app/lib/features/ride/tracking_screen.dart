import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import 'package:aethon_core/aethon_core.dart';
import 'package:aethon_maps/aethon_maps.dart';
import '../../providers/rider_providers.dart';

class TrackingScreen extends ConsumerWidget {
  const TrackingScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final session = ref.watch(rideSessionProvider);
    final ride = session.activeRide;
    if (ride == null) return const SizedBox.shrink();

    ref.listen(rideSessionProvider, (prev, next) {
      if (next.activeRide?.status == RideStatus.completed) {
        context.push('/payment');
      }
    });

    final driverPos = ride.driverLat != null && ride.driverLng != null
        ? LatLng(ride.driverLat!, ride.driverLng!)
        : null;

    return Scaffold(
      appBar: AppBar(title: Text(_statusLabel(ride.status))),
      body: Column(
        children: [
          LiveMapWidget(
            pickup: ride.pickup,
            drop: ride.drop,
            polylinePoints: session.polyline,
            driverPosition: driverPos,
            followDriver: true,
            height: MediaQuery.of(context).size.height * 0.45,
          ),
          Padding(
            padding: const EdgeInsets.all(20),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(ride.driverName ?? 'Your driver',
                        style: Theme.of(context).textTheme.titleLarge),
                    if (ride.driverPhone != null)
                      Text(ride.driverPhone!, style: Theme.of(context).textTheme.bodyMedium),
                    const SizedBox(height: 12),
                    Text('₹${ride.displayFare.toStringAsFixed(0)}',
                        style: Theme.of(context).textTheme.headlineMedium),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  String _statusLabel(RideStatus s) {
    switch (s) {
      case RideStatus.accepted:
        return 'Driver on the way';
      case RideStatus.arrived:
        return 'Driver arrived';
      case RideStatus.started:
        return 'Trip in progress';
      default:
        return 'Tracking';
    }
  }
}
