import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:aethon_core/aethon_core.dart';
import 'package:aethon_auth/aethon_auth.dart' show AuthNotifier, AuthState, authRepositoryProvider, secureStorageProvider, deviceInfoProvider, ridesRepositoryProvider, mapsRepositoryProvider, paymentsRepositoryProvider, walletsRepositoryProvider, uploadRepositoryProvider, notificationsRepositoryProvider, usersRepositoryProvider;
import 'package:aethon_storage/aethon_storage.dart';
import 'package:aethon_sockets/aethon_sockets.dart';
import 'package:aethon_maps/aethon_maps.dart';
import '../features/ride/ride_session_notifier.dart';

final riderAuthProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier(
    authRepo: ref.watch(authRepositoryProvider),
    storage: ref.watch(secureStorageProvider),
    deviceInfo: ref.watch(deviceInfoProvider),
    role: AppRole.rider,
  );
});

final socketServiceProvider = Provider<SocketService>((ref) {
  final storage = ref.watch(secureStorageProvider);
  final service = SocketService(
    baseUrl: AppEnv.instance.socketUrl,
    tokenProvider: storage.readAccessToken,
  );
  ref.onDispose(service.dispose);
  return service;
});

final locationServiceProvider = Provider<LocationService>((ref) => LocationService());

final mapControllerServiceProvider = Provider<MapControllerService>((ref) {
  final s = MapControllerService();
  ref.onDispose(s.dispose);
  return s;
});

final hiveCacheProvider = Provider<HiveCache>((ref) => HiveCache());

final rideSessionProvider =
    StateNotifierProvider<RideSessionNotifier, RideSessionState>((ref) {
  return RideSessionNotifier(
    ridesRepo: ref.watch(ridesRepositoryProvider),
    mapsRepo: ref.watch(mapsRepositoryProvider),
    socket: ref.watch(socketServiceProvider),
    cache: ref.watch(hiveCacheProvider),
  );
});
