import 'dart:async';
import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:flutter_background_service/flutter_background_service.dart';
import 'package:geolocator/geolocator.dart';
import 'package:aethon_core/aethon_core.dart';

/// Native-grade background tracking: foreground service on Android,
/// background location on iOS. Heartbeat every 15s via socket + REST fallback.
class BackgroundLocationService {
  static const _heartbeatInterval = Duration(seconds: 15);

  static Future<void> initialize() async {
    final service = FlutterBackgroundService();
    await service.configure(
      iosConfiguration: IosConfiguration(
        autoStart: false,
        onForeground: onStart,
        onBackground: onIosBackground,
      ),
      androidConfiguration: AndroidConfiguration(
        onStart: onStart,
        isForegroundMode: true,
        autoStart: false,
        foregroundServiceNotificationId: 888,
        initialNotificationTitle: 'Aethon Driver',
        initialNotificationContent: 'You are online and receiving rides',
        foregroundServiceTypes: [AndroidForegroundType.location],
      ),
    );
  }

  static Future<void> start() async {
    final service = FlutterBackgroundService();
    final running = await service.isRunning();
    if (!running) {
      await service.startService();
    }
    service.invoke('setOnline', {'online': true});
  }

  static Future<void> stop() async {
    final service = FlutterBackgroundService();
    service.invoke('setOnline', {'online': false});
    service.invoke('stopService');
  }

  @pragma('vm:entry-point')
  static Future<bool> onIosBackground(ServiceInstance service) async {
    WidgetsFlutterBinding.ensureInitialized();
    DartPluginRegistrant.ensureInitialized();
    return true;
  }

  @pragma('vm:entry-point')
  static void onStart(ServiceInstance service) async {
    DartPluginRegistrant.ensureInitialized();
    var online = false;
    String? activeRideId;
    Timer? heartbeatTimer;
    Position? lastPosition;

    if (service is AndroidServiceInstance) {
      service.on('setAsForeground').listen((_) {
        service.setAsForegroundService();
      });
    }

    service.on('setOnline').listen((event) {
      online = event?['online'] == true;
      if (!online) {
        heartbeatTimer?.cancel();
        heartbeatTimer = null;
      }
    });

    service.on('setRideId').listen((event) {
      activeRideId = event?['rideId'] as String?;
    });

    service.on('stopService').listen((_) {
      heartbeatTimer?.cancel();
      service.stopSelf();
    });

    heartbeatTimer = Timer.periodic(_heartbeatInterval, (_) async {
      if (!online) return;

      try {
        final permission = await Geolocator.checkPermission();
        if (permission == LocationPermission.denied ||
            permission == LocationPermission.deniedForever) {
          return;
        }

        final position = await Geolocator.getCurrentPosition(
          locationSettings: const LocationSettings(
            accuracy: LocationAccuracy.high,
          ),
        );

        // Skip duplicate sends within 5m
        if (lastPosition != null) {
          final dist = Geolocator.distanceBetween(
            lastPosition!.latitude,
            lastPosition!.longitude,
            position.latitude,
            position.longitude,
          );
          if (dist < 5) return;
        }
        lastPosition = position;

        final speedKmh = position.speed >= 0 ? position.speed * 3.6 : 0.0;

        service.invoke('locationUpdate', {
          'lat': position.latitude,
          'lng': position.longitude,
          'speed': speedKmh,
          'rideId': activeRideId,
        });

        if (service is AndroidServiceInstance) {
          service.setForegroundNotificationInfo(
            title: 'Aethon Driver Online',
            content:
                'Lat ${position.latitude.toStringAsFixed(4)}, ${speedKmh.toStringAsFixed(0)} km/h',
          );
        }
      } catch (e) {
        debugPrint('Background location error: $e');
      }
    });
  }
}
