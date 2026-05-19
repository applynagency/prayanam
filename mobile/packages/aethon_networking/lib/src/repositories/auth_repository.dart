import 'package:aethon_core/aethon_core.dart';
import '../dio_client.dart';

class AuthRepository {
  AuthRepository(this._client);

  final DioClient _client;

  Future<Map<String, dynamic>> sendOtp({
    required String phone,
    required AppRole role,
    String? deviceId,
  }) =>
      _client.post(
        '/auth/otp/send',
        body: {
          'phone': phone,
          'role': role.apiValue,
          if (deviceId != null) 'deviceId': deviceId,
        },
        parser: (d) => d as Map<String, dynamic>,
      );

  Future<({UserModel user, AuthTokens tokens})> verifyOtp({
    required String phone,
    required String otp,
    required AppRole role,
    String? name,
    String? deviceId,
    String? fcmToken,
    String? platform,
  }) async {
    final data = await _client.post<Map<String, dynamic>>(
      '/auth/otp/verify',
      body: {
        'phone': phone,
        'otp': otp,
        'role': role.apiValue,
        if (name != null) 'name': name,
        if (deviceId != null) 'deviceId': deviceId,
        if (fcmToken != null) 'fcmToken': fcmToken,
        if (platform != null) 'platform': platform,
      },
      parser: (d) => Map<String, dynamic>.from(d as Map),
    );

    final user = UserModel.fromJson(data['user'] as Map<String, dynamic>);
    final tokens = AuthTokens.fromJson(data);
    return (user: user, tokens: tokens);
  }

  Future<AuthTokens> refreshToken(String refreshToken) async {
    final data = await _client.post<Map<String, dynamic>>(
      '/auth/refresh',
      body: {'refreshToken': refreshToken},
      parser: (d) => Map<String, dynamic>.from(d as Map),
    );
    return AuthTokens.fromJson(data);
  }

  Future<UserModel> getMe() => _client.get(
        '/auth/me',
        parser: (d) {
          final raw = d is Map && d.containsKey('data') ? d['data'] : d;
          return UserModel.fromJson(Map<String, dynamic>.from(raw as Map));
        },
      );

  Future<void> logout() => _client.post(
        '/auth/logout',
        body: {},
        parser: (_) => null,
      );
}
