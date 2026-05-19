import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:aethon_auth/aethon_auth.dart';
import '../../providers/rider_providers.dart';

class RatingScreen extends ConsumerStatefulWidget {
  const RatingScreen({super.key});

  @override
  ConsumerState<RatingScreen> createState() => _RatingScreenState();
}

class _RatingScreenState extends ConsumerState<RatingScreen> {
  double _rating = 5;

  @override
  Widget build(BuildContext context) {
    final ride = ref.watch(rideSessionProvider).activeRide;

    return Scaffold(
      appBar: AppBar(title: const Text('Rate your ride')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          children: [
            const Spacer(),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: List.generate(5, (i) {
                return IconButton(
                  icon: Icon(
                    i < _rating ? Icons.star : Icons.star_border,
                    color: Colors.amber,
                    size: 40,
                  ),
                  onPressed: () => setState(() => _rating = i + 1.0),
                );
              }),
            ),
            const Spacer(),
            ElevatedButton(
              onPressed: ride == null
                  ? () => context.go('/home')
                  : () async {
                      await ref.read(ridesRepositoryProvider).rateRide(
                            ride.id,
                            rating: _rating,
                          );
                      if (context.mounted) context.go('/home');
                    },
              child: const Text('Submit'),
            ),
          ],
        ),
      ),
    );
  }
}
