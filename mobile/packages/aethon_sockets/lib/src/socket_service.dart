import 'dart:async';
import 'dart:math';
import 'package:flutter/foundation.dart';
import 'package:socket_io_client/socket_io_client.dart' as io;
import 'package:aethon_core/aethon_core.dart';
import 'socket_events.dart';

enum SocketConnectionState { disconnected, connecting, connected, reconnecting }

class SocketService {
  SocketService({
    required String baseUrl,
    required Future<String?> Function() tokenProvider,
  })  : _baseUrl = baseUrl,
        _tokenProvider = tokenProvider;

  final String _baseUrl;
  final Future<String?> Function() _tokenProvider;

  io.Socket? _socket;
  Timer? _pingTimer;
  int _reconnectAttempt = 0;
  final _random = Random();

  final _connectionController = StreamController<SocketConnectionState>.broadcast();
  final _eventController = StreamController<({String event, dynamic data})>.broadcast();

  Stream<SocketConnectionState> get connectionState => _connectionController.stream;
  Stream<({String event, dynamic data})> get events => _eventController.stream;

  SocketConnectionState _state = SocketConnectionState.disconnected;
  SocketConnectionState get state => _state;

  Future<void> connect() async {
    if (_state == SocketConnectionState.connected ||
        _state == SocketConnectionState.connecting) {
      return;
    }

    _setState(SocketConnectionState.connecting);
    final token = await _tokenProvider();
    if (token == null) {
      _setState(SocketConnectionState.disconnected);
      return;
    }

    _socket?.dispose();
    _socket = io.io(
      '$_baseUrl/socket',
      io.OptionBuilder()
          .setPath('/api/socket.io')
          .setTransports(['websocket'])
          .enableReconnection()
          .setReconnectionDelay(1000)
          .setReconnectionDelayMax(10000)
          .setAuth({'token': token})
          .enableForceNew()
          .build(),
    );

    _socket!
      ..onConnect((_) {
        _reconnectAttempt = 0;
        _setState(SocketConnectionState.connected);
        _startPing();
      })
      ..onDisconnect((_) {
        _setState(SocketConnectionState.disconnected);
        _stopPing();
        _scheduleReconnect();
      })
      ..onConnectError((err) {
        debugPrint('Socket connect error: $err');
        _setState(SocketConnectionState.reconnecting);
        _scheduleReconnect();
      })
      ..onReconnect((_) {
        _setState(SocketConnectionState.connected);
        _reconnectAttempt = 0;
      });

    for (final event in [
      SocketEvents.rideRequest,
      SocketEvents.rideAccepted,
      SocketEvents.rideStarted,
      SocketEvents.rideCompleted,
      SocketEvents.rideCancelled,
      SocketEvents.rideUpdate,
      SocketEvents.driverLocation,
      SocketEvents.notificationNew,
    ]) {
      _socket!.on(event, (data) {
        _eventController.add((event: event, data: data));
      });
    }

    _socket!.connect();
  }

  void _scheduleReconnect() {
    if (_state == SocketConnectionState.connected) return;
    _setState(SocketConnectionState.reconnecting);
    final delay = min(30000, 1000 * pow(2, _reconnectAttempt).toInt());
    _reconnectAttempt++;
    Future.delayed(Duration(milliseconds: delay + _random.nextInt(500)), connect);
  }

  void _startPing() {
    _pingTimer?.cancel();
    _pingTimer = Timer.periodic(const Duration(seconds: 15), (_) {
      emitWithAck(SocketEvents.ping, {});
    });
  }

  void _stopPing() => _pingTimer?.cancel();

  void joinRide(String rideId) {
    _socket?.emit('ride:join', rideId);
  }

  void leaveRide(String rideId) {
    _socket?.emit('ride:leave', rideId);
  }

  void emitDriverHeartbeat(double lat, double lng, {double? speed}) {
    emitWithAck(SocketEvents.driverHeartbeat, {
      'lat': lat,
      'lng': lng,
      if (speed != null) 'speed': speed,
    });
  }

  void emitDriverLocation({
    required double lat,
    required double lng,
    double? heading,
    String? rideId,
    double? speed,
  }) {
    emitWithAck(SocketEvents.driverLocation, {
      'lat': lat,
      'lng': lng,
      if (heading != null) 'heading': heading,
      if (rideId != null) 'rideId': rideId,
      if (speed != null) 'speed': speed,
    });
  }

  Future<dynamic> emitWithAck(String event, Map<String, dynamic> data) async {
    final completer = Completer<dynamic>();
    _socket?.emitWithAck(event, data, ack: (response) {
      if (!completer.isCompleted) completer.complete(response);
    });
    return completer.future.timeout(
      const Duration(seconds: 8),
      onTimeout: () => null,
    );
  }

  void disconnect() {
    _stopPing();
    _socket?.disconnect();
    _socket?.dispose();
    _socket = null;
    _setState(SocketConnectionState.disconnected);
  }

  void _setState(SocketConnectionState s) {
    _state = s;
    _connectionController.add(s);
  }

  void dispose() {
    disconnect();
    _connectionController.close();
    _eventController.close();
  }
}
