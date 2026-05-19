import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:aethon_core/aethon_core.dart';
import '../../providers/rider_providers.dart';

class OtpScreen extends ConsumerStatefulWidget {
  const OtpScreen({super.key});

  @override
  ConsumerState<OtpScreen> createState() => _OtpScreenState();
}

class _OtpScreenState extends ConsumerState<OtpScreen> {
  final _otpController = TextEditingController();
  final _nameController = TextEditingController();

  @override
  Widget build(BuildContext context) {
    final auth = ref.watch(riderAuthProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Verify OTP')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          children: [
            Text('Enter code sent to ${auth.otpPhone ?? ''}',
                style: Theme.of(context).textTheme.bodyMedium),
            const SizedBox(height: 24),
            TextField(
              controller: _otpController,
              keyboardType: TextInputType.number,
              maxLength: 6,
              decoration: const InputDecoration(labelText: 'OTP'),
            ),
            TextField(
              controller: _nameController,
              decoration: const InputDecoration(labelText: 'Name (first time)'),
            ),
            if (auth.error != null)
              Text(auth.error!, style: const TextStyle(color: AethonColors.error)),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: auth.isLoading
                  ? null
                  : () async {
                      final ok = await ref.read(riderAuthProvider.notifier).verifyOtp(
                            _otpController.text.trim(),
                            name: _nameController.text.trim().isEmpty
                                ? null
                                : _nameController.text.trim(),
                          );
                      if (ok && context.mounted) context.go('/home');
                    },
              child: const Text('Verify & Continue'),
            ),
          ],
        ),
      ),
    );
  }
}
