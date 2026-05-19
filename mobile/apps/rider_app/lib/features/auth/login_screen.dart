import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:aethon_core/aethon_core.dart';
import '../../providers/rider_providers.dart';

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  final _phoneController = TextEditingController(text: '+91');

  @override
  Widget build(BuildContext context) {
    final auth = ref.watch(riderAuthProvider);

    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: 48),
              Text('Aethon Ride', style: Theme.of(context).textTheme.headlineMedium),
              const SizedBox(height: 8),
              Text('Book bike, auto & cab in seconds',
                  style: Theme.of(context).textTheme.bodyMedium),
              const Spacer(),
              TextField(
                controller: _phoneController,
                keyboardType: TextInputType.phone,
                decoration: const InputDecoration(
                  labelText: 'Phone number',
                  hintText: '+919876543210',
                  prefixIcon: Icon(Icons.phone),
                ),
              ),
              if (auth.error != null) ...[
                const SizedBox(height: 12),
                Text(auth.error!, style: const TextStyle(color: AethonColors.error)),
              ],
              const SizedBox(height: 24),
              ElevatedButton(
                onPressed: auth.isLoading
                    ? null
                    : () async {
                        await ref
                            .read(riderAuthProvider.notifier)
                            .sendOtp(_phoneController.text.trim());
                        if (ref.read(riderAuthProvider).otpSent && context.mounted) {
                          context.push('/otp');
                        }
                      },
                child: auth.isLoading
                    ? const SizedBox(
                        height: 22,
                        width: 22,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : const Text('Send OTP'),
              ),
              const Spacer(),
            ],
          ),
        ),
      ),
    );
  }
}
