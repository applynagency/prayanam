import 'package:hive_flutter/hive_flutter.dart';

class HiveCache {
  static const _ridesBox = 'active_rides';
  static const _mapsBox = 'maps_cache';

  static Future<void> init() async {
    await Hive.initFlutter();
    await Hive.openBox<Map>(_ridesBox);
    await Hive.openBox<Map>(_mapsBox);
  }

  Box<Map> get _rides => Hive.box<Map>(_ridesBox);
  Box<Map> get _maps => Hive.box<Map>(_mapsBox);

  Future<void> cacheActiveRide(String rideId, Map<String, dynamic> json) async {
    await _rides.put(rideId, json);
  }

  Map<String, dynamic>? getActiveRide(String rideId) {
    final raw = _rides.get(rideId);
    return raw != null ? Map<String, dynamic>.from(raw) : null;
  }

  Future<void> clearActiveRide(String rideId) => _rides.delete(rideId);

  Future<void> cacheRoute(String key, Map<String, dynamic> route) async {
    await _maps.put(key, route);
  }

  Map<String, dynamic>? getRoute(String key) {
    final raw = _maps.get(key);
    return raw != null ? Map<String, dynamic>.from(raw) : null;
  }
}
