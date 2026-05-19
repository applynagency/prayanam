import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:aethon_auth/aethon_auth.dart';

class WalletScreen extends ConsumerStatefulWidget {
  const WalletScreen({super.key});

  @override
  ConsumerState<WalletScreen> createState() => _WalletScreenState();
}

class _WalletScreenState extends ConsumerState<WalletScreen> {
  double? _balance;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final wallet = await ref.read(walletsRepositoryProvider).getWallet();
    setState(() {
      _balance = wallet.balance;
      _loading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Wallet')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                children: [
                  Text('Balance', style: Theme.of(context).textTheme.bodyMedium),
                  Text('₹${_balance?.toStringAsFixed(0) ?? 0}',
                      style: Theme.of(context).textTheme.headlineMedium),
                  const SizedBox(height: 24),
                  ElevatedButton(
                    onPressed: () async {
                      await ref.read(walletsRepositoryProvider).addMoney(100);
                      _load();
                    },
                    child: const Text('Add ₹100'),
                  ),
                ],
              ),
            ),
    );
  }
}
