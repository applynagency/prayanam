import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:aethon_core/aethon_core.dart';
import '../../providers/driver_providers.dart';

class DriverOtpScreen extends ConsumerStatefulWidget {
  const DriverOtpScreen({super.key});

  @override
  ConsumerState<DriverOtpScreen> createState() => _DriverOtpScreenState();
}

class _DriverOtpScreenState extends ConsumerState<DriverOtpScreen> {
  final _otp = TextEditingController();

  @override
  Widget build(BuildContext context) {
    final auth = ref.watch(driverAuthProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('Verify')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          children: [
            TextField(
              controller: _otp,
              maxLength: 6,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: 'OTP'),
            ),
            if (auth.error != null)
              Text(auth.error!, style: const TextStyle(color: AethonColors.error)),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: auth.isLoading
                  ? null
                  : () async {
                      final ok = await ref
                          .read(driverAuthProvider.notifier)
                          .verifyOtp(_otp.text.trim());
                      if (ok && context.mounted) context.go('/dashboard');
                    },
              child: const Text('Continue'),
            ),
          ],
        ),
      ),
    );
  }
}
