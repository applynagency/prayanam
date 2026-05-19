import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:aethon_core/aethon_core.dart';
import 'package:aethon_networking/aethon_networking.dart';
import 'package:aethon_storage/aethon_storage.dart';
import 'auth_notifier.dart';
import 'auth_state.dart';

final secureStorageProvider = Provider<SecureTokenStorage>((ref) => SecureTokenStorage());

final deviceInfoProvider = Provider<DeviceInfoService>((ref) => DeviceInfoService());

final dioClientProvider = Provider<DioClient>((ref) {
  final storage = ref.watch(secureStorageProvider);
  return DioClient(
    tokenStorage: storage,
    onRefresh: () async {
      final tokens = await storage.readTokens();
      if (tokens == null) return null;
      final refreshClient = DioClient(tokenStorage: storage);
      try {
        final repo = AuthRepository(refreshClient);
        return await repo.refreshToken(tokens.refreshToken);
      } catch (_) {
        return null;
      }
    },
  );
});

final authRepositoryProvider = Provider<AuthRepository>((ref) {
  return AuthRepository(ref.watch(dioClientProvider));
});

final ridesRepositoryProvider = Provider<RidesRepository>((ref) {
  return RidesRepository(ref.watch(dioClientProvider));
});

final usersRepositoryProvider = Provider<UsersRepository>((ref) {
  return UsersRepository(ref.watch(dioClientProvider));
});

final mapsRepositoryProvider = Provider<MapsRepository>((ref) {
  return MapsRepository(ref.watch(dioClientProvider));
});

final paymentsRepositoryProvider = Provider<PaymentsRepository>((ref) {
  return PaymentsRepository(ref.watch(dioClientProvider));
});

final walletsRepositoryProvider = Provider<WalletsRepository>((ref) {
  return WalletsRepository(ref.watch(dioClientProvider));
});

final uploadRepositoryProvider = Provider<UploadRepository>((ref) {
  return UploadRepository(ref.watch(dioClientProvider));
});

final notificationsRepositoryProvider = Provider<NotificationsRepository>((ref) {
  return NotificationsRepository(ref.watch(dioClientProvider));
});

final driversRepositoryProvider = Provider<DriversRepository>((ref) {
  return DriversRepository(ref.watch(dioClientProvider));
});

