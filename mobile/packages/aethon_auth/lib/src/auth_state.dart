import 'package:aethon_core/aethon_core.dart';

class AuthState {
  const AuthState({
    this.user,
    this.tokens,
    this.isLoading = false,
    this.error,
    this.otpSent = false,
    this.otpPhone,
  });

  final UserModel? user;
  final AuthTokens? tokens;
  final bool isLoading;
  final String? error;
  final bool otpSent;
  final String? otpPhone;

  bool get isAuthenticated => user != null && tokens != null;

  AuthState copyWith({
    UserModel? user,
    AuthTokens? tokens,
    bool? isLoading,
    String? error,
    bool? otpSent,
    String? otpPhone,
    bool clearError = false,
  }) =>
      AuthState(
        user: user ?? this.user,
        tokens: tokens ?? this.tokens,
        isLoading: isLoading ?? this.isLoading,
        error: clearError ? null : (error ?? this.error),
        otpSent: otpSent ?? this.otpSent,
        otpPhone: otpPhone ?? this.otpPhone,
      );
}
