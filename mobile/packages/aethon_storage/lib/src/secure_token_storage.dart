import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:aethon_core/aethon_core.dart';

class SecureTokenStorage {
  SecureTokenStorage({FlutterSecureStorage? storage})
      : _storage = storage ??
            const FlutterSecureStorage(
              aOptions: AndroidOptions(encryptedSharedPreferences: true),
              iOptions: IOSOptions(accessibility: KeychainAccessibility.first_unlock),
            );

  final FlutterSecureStorage _storage;

  static const _accessKey = 'aethon_access_token';
  static const _refreshKey = 'aethon_refresh_token';
  static const _userKey = 'aethon_user_json';

  Future<void> saveTokens(AuthTokens tokens) async {
    await _storage.write(key: _accessKey, value: tokens.accessToken);
    await _storage.write(key: _refreshKey, value: tokens.refreshToken);
  }

  Future<AuthTokens?> readTokens() async {
    final access = await _storage.read(key: _accessKey);
    final refresh = await _storage.read(key: _refreshKey);
    if (access == null || refresh == null) return null;
    return AuthTokens(accessToken: access, refreshToken: refresh);
  }

  Future<String?> readAccessToken() => _storage.read(key: _accessKey);

  Future<void> saveUser(UserModel user) async {
    await _storage.write(
      key: _userKey,
      value: '${user.id}|${user.phone}|${user.name ?? ''}|${user.role.apiValue}|${user.avatar ?? ''}',
    );
  }

  Future<UserModel?> readUser() async {
    final raw = await _storage.read(key: _userKey);
    if (raw == null) return null;
    final parts = raw.split('|');
    if (parts.length < 4) return null;
    return UserModel(
      id: parts[0],
      phone: parts[1],
      name: parts[2].isEmpty ? null : parts[2],
      role: AppRoleX.fromApi(parts[3]),
      avatar: parts.length > 4 && parts[4].isNotEmpty ? parts[4] : null,
    );
  }

  Future<void> clear() async {
    await _storage.deleteAll();
  }
}
