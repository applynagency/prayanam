import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:aethon_core/aethon_core.dart';
import 'package:aethon_maps/aethon_maps.dart';
import '../../providers/rider_providers.dart';

class HomeScreen extends ConsumerStatefulWidget {
  const HomeScreen({super.key});

  @override
  ConsumerState<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends ConsumerState<HomeScreen> {
  @override
  void initState() {
    super.initState();
    Future.microtask(_loadLocation);
  }

  Future<void> _loadLocation() async {
    try {
      final loc = ref.read(locationServiceProvider);
      final place = await loc.getCurrentPlace();
      ref.read(rideSessionProvider.notifier).setPickup(place);
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    final auth = ref.watch(riderAuthProvider);
    final ride = ref.watch(rideSessionProvider);
    final user = auth.user;

    return Scaffold(
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Good day,', style: Theme.of(context).textTheme.bodyMedium),
                      Text(user?.name ?? 'Rider',
                          style: Theme.of(context).textTheme.titleLarge),
                    ],
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.notifications_outlined),
                  onPressed: () => context.push('/notifications'),
                ),
                IconButton(
                  icon: const Icon(Icons.person_outline),
                  onPressed: () => context.push('/profile'),
                ),
              ],
            ),
            const SizedBox(height: 12),
            LiveMapWidget(
              pickup: ride.pickup,
              height: 200,
            ),
            const SizedBox(height: 16),
            Material(
              color: AethonColors.surface,
              borderRadius: BorderRadius.circular(16),
              child: InkWell(
                borderRadius: BorderRadius.circular(16),
                onTap: () => context.push('/search-location'),
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Row(
                    children: [
                      const Icon(Icons.search, color: AethonColors.primary),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          ride.drop?.address ?? 'Where are you going?',
                          style: Theme.of(context).textTheme.bodyLarge,
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                        decoration: BoxDecoration(
                          color: AethonColors.primary.withValues(alpha: 0.15),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: const Text('Go', style: TextStyle(color: AethonColors.primary)),
                      ),
                    ],
                  ),
                ),
              ),
            ),
            const SizedBox(height: 20),
            Wrap(
              spacing: 12,
              runSpacing: 12,
              children: RideType.values.map((type) {
                return ActionChip(
                  label: Text(type.label),
                  onPressed: () {
                    ref.read(rideSessionProvider.notifier).setRideType(type);
                    if (ride.pickup != null && ride.drop != null) {
                      context.push('/ride-options');
                    } else {
                      context.push('/search-location');
                    }
                  },
                );
              }).toList(),
            ),
          ],
        ),
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: 0,
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home), label: 'Home'),
          NavigationDestination(icon: Icon(Icons.history), label: 'Rides'),
          NavigationDestination(icon: Icon(Icons.account_balance_wallet), label: 'Wallet'),
        ],
        onDestinationSelected: (i) {
          if (i == 1) context.push('/history');
          if (i == 2) context.push('/wallet');
        },
      ),
    );
  }
}
