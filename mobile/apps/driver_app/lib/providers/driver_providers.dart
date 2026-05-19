import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:aethon_core/aethon_core.dart';
import 'package:aethon_auth/aethon_auth.dart';
import 'package:aethon_storage/aethon_storage.dart';
import 'package:aethon_sockets/aethon_sockets.dart';
import 'package:aethon_maps/aethon_maps.dart';
import 'package:flutter_background_service/flutter_background_service.dart';
import '../features/driver/driver_session_notifier.dart';

final driverAuthProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier(
    authRepo: ref.watch(authRepositoryProvider),
    storage: ref.watch(secureStorageProvider),
    deviceInfo: ref.watch(deviceInfoProvider),
    role: AppRole.driver,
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

final driverSessionProvider =
    StateNotifierProvider<DriverSessionNotifier, DriverSessionState>((ref) {
  final notifier = DriverSessionNotifier(
    driversRepo: ref.watch(driversRepositoryProvider),
    ridesRepo: ref.watch(ridesRepositoryProvider),
    socket: ref.watch(socketServiceProvider),
  );

  // Bridge background service location to socket + REST
  FlutterBackgroundService().on('locationUpdate').listen((event) {
    if (event == null) return;
    final lat = event['lat'] as double?;
    final lng = event['lng'] as double?;
    if (lat == null || lng == null) return;
    notifier.onBackgroundLocation(
      lat: lat,
      lng: lng,
      speed: (event['speed'] as num?)?.toDouble(),
      rideId: event['rideId'] as String?,
    );
  });

  ref.onDispose(() {});
  return notifier;
});
