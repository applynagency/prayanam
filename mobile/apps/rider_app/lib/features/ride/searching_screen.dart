import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:aethon_core/aethon_core.dart';
import '../../providers/rider_providers.dart';

class SearchingScreen extends ConsumerWidget {
  const SearchingScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ride = ref.watch(rideSessionProvider).activeRide;

    ref.listen(rideSessionProvider, (prev, next) {
      if (next.activeRide?.status == RideStatus.accepted) {
        context.go('/tracking');
      }
      if (next.activeRide?.status == RideStatus.cancelled) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('No drivers available. Please try again.')),
        );
        context.go('/home');
      }
    });

    return Scaffold(
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const SizedBox(
              width: 80,
              height: 80,
              child: CircularProgressIndicator(strokeWidth: 3),
            ),
            const SizedBox(height: 24),
            Text('Finding your driver...', style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 8),
            Text('Ride #${ride?.id.substring(0, 8) ?? ''}',
                style: Theme.of(context).textTheme.bodyMedium),
            const SizedBox(height: 32),
            TextButton(
              onPressed: () async {
                await ref.read(rideSessionProvider.notifier).cancelRide(reason: 'Rider cancelled');
                if (context.mounted) context.go('/home');
              },
              child: const Text('Cancel ride'),
            ),
          ],
        ),
      ),
    );
  }
}
