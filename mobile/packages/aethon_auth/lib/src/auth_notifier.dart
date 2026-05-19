import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:aethon_core/aethon_core.dart';
import 'package:aethon_networking/aethon_networking.dart';
import 'package:aethon_storage/aethon_storage.dart';
import 'auth_state.dart';

class AuthNotifier extends StateNotifier<AuthState> {
  AuthNotifier({
    required AuthRepository authRepo,
    required SecureTokenStorage storage,
    required DeviceInfoService deviceInfo,
    required AppRole role,
    this.fcmTokenProvider,
  })  : _authRepo = authRepo,
        _storage = storage,
        _deviceInfo = deviceInfo,
        _role = role,
        super(const AuthState());

  final AuthRepository _authRepo;
  final SecureTokenStorage _storage;
  final DeviceInfoService _deviceInfo;
  final AppRole _role;
  final Future<String?> Function()? fcmTokenProvider;

  Future<void> restoreSession() async {
    state = state.copyWith(isLoading: true, clearError: true);
    try {
      final tokens = await _storage.readTokens();
      final user = await _storage.readUser();
      if (tokens != null && user != null) {
        state = AuthState(user: user, tokens: tokens);
      }
    } catch (e) {
      state = state.copyWith(error: e.toString());
    } finally {
      state = state.copyWith(isLoading: false);
    }
  }

  Future<void> sendOtp(String phone) async {
    state = state.copyWith(isLoading: true, clearError: true);
    try {
      final deviceId = await _deviceInfo.getDeviceId();
      await _authRepo.sendOtp(phone: phone, role: _role, deviceId: deviceId);
      state = state.copyWith(otpSent: true, otpPhone: phone, isLoading: false);
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  Future<bool> verifyOtp(String otp, {String? name}) async {
    final phone = state.otpPhone;
    if (phone == null) return false;
    state = state.copyWith(isLoading: true, clearError: true);
    try {
      final deviceId = await _deviceInfo.getDeviceId();
      final fcm = fcmTokenProvider != null ? await fcmTokenProvider!() : null;
      final result = await _authRepo.verifyOtp(
        phone: phone,
        otp: otp,
        role: _role,
        name: name,
        deviceId: deviceId,
        fcmToken: fcm,
        platform: _deviceInfo.platform,
      );
      await _storage.saveTokens(result.tokens);
      await _storage.saveUser(result.user);
      state = AuthState(user: result.user, tokens: result.tokens);
      return true;
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
      return false;
    }
  }

  Future<void> logout() async {
    try {
      await _authRepo.logout();
    } catch (_) {}
    await _storage.clear();
    state = const AuthState();
  }
}
