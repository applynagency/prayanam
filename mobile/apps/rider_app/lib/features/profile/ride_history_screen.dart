import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:aethon_core/aethon_core.dart';
import 'package:aethon_auth/aethon_auth.dart';

class RideHistoryScreen extends ConsumerStatefulWidget {
  const RideHistoryScreen({super.key});

  @override
  ConsumerState<RideHistoryScreen> createState() => _RideHistoryScreenState();
}

class _RideHistoryScreenState extends ConsumerState<RideHistoryScreen> {
  List<RideModel> _rides = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final rides = await ref.read(usersRepositoryProvider).getRideHistory();
    setState(() {
      _rides = rides;
      _loading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Ride history')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : ListView.builder(
              itemCount: _rides.length,
              itemBuilder: (_, i) {
                final r = _rides[i];
                return ListTile(
                  title: Text(r.dropAddress),
                  subtitle: Text(r.status.apiValue),
                  trailing: Text('₹${r.displayFare.toStringAsFixed(0)}'),
                );
              },
            ),
    );
  }
}
