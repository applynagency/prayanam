import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:aethon_core/aethon_core.dart';
import 'package:aethon_auth/aethon_auth.dart';
import '../../providers/rider_providers.dart';

class LocationSearchScreen extends ConsumerStatefulWidget {
  const LocationSearchScreen({super.key});

  @override
  ConsumerState<LocationSearchScreen> createState() => _LocationSearchScreenState();
}

class _LocationSearchScreenState extends ConsumerState<LocationSearchScreen> {
  final _controller = TextEditingController();
  final _debouncer = Debouncer();
  List<AutocompletePrediction> _results = [];
  bool _loading = false;

  void _search(String q) {
    _debouncer.run(() async {
      if (q.length < 2) return;
      setState(() => _loading = true);
      try {
        final ride = ref.read(rideSessionProvider);
        final repo = ref.read(mapsRepositoryProvider);
        final list = await repo.autocomplete(
          q,
          lat: ride.pickup?.lat,
          lng: ride.pickup?.lng,
        );
        if (mounted) setState(() => _results = list);
      } catch (_) {
      } finally {
        if (mounted) setState(() => _loading = false);
      }
    });
  }

  Future<void> _select(AutocompletePrediction p) async {
    setState(() => _loading = true);
    try {
      final place = PlaceModel(
        address: p.description,
        lat: ref.read(rideSessionProvider).pickup?.lat ?? 28.61,
        lng: ref.read(rideSessionProvider).pickup?.lng ?? 77.20,
        placeId: p.placeId,
      );
      ref.read(rideSessionProvider.notifier).setDrop(place);
      if (mounted) {
        await ref.read(rideSessionProvider.notifier).loadFareEstimate();
        context.push('/ride-options');
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Drop location')),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(16),
            child: TextField(
              controller: _controller,
              autofocus: true,
              decoration: const InputDecoration(hintText: 'Search destination'),
              onChanged: _search,
            ),
          ),
          if (_loading) const LinearProgressIndicator(),
          Expanded(
            child: ListView.builder(
              itemCount: _results.length,
              itemBuilder: (_, i) {
                final p = _results[i];
                return ListTile(
                  leading: const Icon(Icons.place),
                  title: Text(p.mainText ?? p.description),
                  subtitle: Text(p.secondaryText ?? ''),
                  onTap: () => _select(p),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
