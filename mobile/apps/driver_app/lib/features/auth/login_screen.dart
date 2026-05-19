import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:aethon_core/aethon_core.dart';
import '../../providers/driver_providers.dart';

class DriverLoginScreen extends ConsumerStatefulWidget {
  const DriverLoginScreen({super.key});

  @override
  ConsumerState<DriverLoginScreen> createState() => _DriverLoginScreenState();
}

class _DriverLoginScreenState extends ConsumerState<DriverLoginScreen> {
  final _phone = TextEditingController(text: '+91');

  @override
  Widget build(BuildContext context) {
    final auth = ref.watch(driverAuthProvider);
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: 48),
              Text('Aethon Driver', style: Theme.of(context).textTheme.headlineMedium),
              const SizedBox(height: 8),
              const Text('Earn on your schedule'),
              const Spacer(),
              TextField(
                controller: _phone,
                keyboardType: TextInputType.phone,
                decoration: const InputDecoration(labelText: 'Phone'),
              ),
              if (auth.error != null)
                Padding(
                  padding: const EdgeInsets.only(top: 8),
                  child: Text(auth.error!, style: const TextStyle(color: AethonColors.error)),
                ),
              const SizedBox(height: 24),
              ElevatedButton(
                onPressed: auth.isLoading
                    ? null
                    : () async {
                        await ref.read(driverAuthProvider.notifier).sendOtp(_phone.text.trim());
                        if (ref.read(driverAuthProvider).otpSent && context.mounted) {
                          context.push('/otp');
                        }
                      },
                child: const Text('Send OTP'),
              ),
              const Spacer(),
            ],
          ),
        ),
      ),
    );
  }
}
