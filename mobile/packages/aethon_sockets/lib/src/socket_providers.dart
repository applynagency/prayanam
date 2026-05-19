import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:aethon_core/aethon_core.dart';
import 'package:aethon_storage/aethon_storage.dart';
import 'socket_service.dart';

final socketServiceProvider = Provider<SocketService>((ref) {
  final storage = ref.watch(secureTokenStorageProvider);
  final service = SocketService(
    baseUrl: AppEnv.instance.socketUrl,
    tokenProvider: storage.readAccessToken,
  );
  ref.onDispose(service.dispose);
  return service;
});

final socketConnectionProvider = StreamProvider<SocketConnectionState>((ref) {
  final socket = ref.watch(socketServiceProvider);
  return socket.connectionState;
});

final socketEventsProvider = StreamProvider<({String event, dynamic data})>((ref) {
  final socket = ref.watch(socketServiceProvider);
  return socket.events;
});

final secureTokenStorageProvider = Provider<SecureTokenStorage>((ref) {
  return SecureTokenStorage();
});
