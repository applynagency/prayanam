import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:aethon_core/aethon_core.dart';
import '../../providers/driver_providers.dart';

class DashboardScreen extends ConsumerWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final session = ref.watch(driverSessionProvider);
    final profile = session.profile;

    ref.listen(driverSessionProvider, (prev, next) {
      if (next.incomingRide != null) context.push('/incoming-ride');
      if (next.activeRide != null && prev?.activeRide == null) {
        context.push('/active-ride');
      }
    });

    return Scaffold(
      appBar: AppBar(
        title: const Text('Driver'),
        actions: [
          IconButton(
            icon: const Icon(Icons.verified_user_outlined),
            onPressed: () => context.push('/kyc'),
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Today\'s earnings',
                              style: Theme.of(context).textTheme.bodyMedium),
                          Text('₹${session.earningsToday.toStringAsFixed(0)}',
                              style: Theme.of(context).textTheme.headlineMedium),
                        ],
                      ),
                    ),
                    Column(
                      children: [
                        Text('${profile?.rating.toStringAsFixed(1) ?? '5.0'} ★'),
                        Text('${profile?.totalRides ?? 0} rides',
                            style: Theme.of(context).textTheme.bodyMedium),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 32),
            Text(
              session.isOnline ? 'You are ONLINE' : 'You are OFFLINE',
              style: Theme.of(context).textTheme.titleLarge?.copyWith(
                    color: session.isOnline ? AethonColors.accent : AethonColors.textMuted,
                  ),
            ),
            const SizedBox(height: 16),
            Switch(
              value: session.isOnline,
              onChanged: session.isLoading
                  ? null
                  : (_) => ref.read(driverSessionProvider.notifier).toggleOnline(),
            ),
            if (session.error != null)
              Padding(
                padding: const EdgeInsets.only(top: 12),
                child: Text(session.error!, style: const TextStyle(color: AethonColors.error)),
              ),
            const Spacer(),
            if (session.activeRide != null)
              ElevatedButton(
                onPressed: () => context.push('/active-ride'),
                child: const Text('Open active ride'),
              ),
          ],
        ),
      ),
    );
  }
}
