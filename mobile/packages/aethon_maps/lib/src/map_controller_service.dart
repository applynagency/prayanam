import 'dart:async';
import 'package:google_maps_flutter/google_maps_flutter.dart';

/// Smoothly animates driver marker between GPS updates.
class MapControllerService {
  LatLng? _driverPosition;
  final _driverController = StreamController<LatLng>.broadcast();

  Stream<LatLng> get driverPositionStream => _driverController.stream;
  LatLng? get driverPosition => _driverPosition;

  void updateDriverPosition(double lat, double lng) {
    final next = LatLng(lat, lng);
    if (_driverPosition == null) {
      _driverPosition = next;
      _driverController.add(next);
      return;
    }

    // Simple interpolation over 300ms steps
    final from = _driverPosition!;
    const steps = 6;
    var step = 0;
    Timer.periodic(const Duration(milliseconds: 50), (timer) {
      step++;
      final t = step / steps;
      final latI = from.latitude + (next.latitude - from.latitude) * t;
      final lngI = from.longitude + (next.longitude - from.longitude) * t;
      _driverPosition = LatLng(latI, lngI);
      _driverController.add(_driverPosition!);
      if (step >= steps) timer.cancel();
    });
  }

  CameraUpdate boundsForPoints(List<LatLng> points, {double padding = 80}) {
    if (points.isEmpty) {
      return CameraUpdate.newLatLngZoom(const LatLng(28.6139, 77.2090), 14);
    }
    double minLat = points.first.latitude;
    double maxLat = points.first.latitude;
    double minLng = points.first.longitude;
    double maxLng = points.first.longitude;
    for (final p in points) {
      minLat = minLat < p.latitude ? minLat : p.latitude;
      maxLat = maxLat > p.latitude ? maxLat : p.latitude;
      minLng = minLng < p.longitude ? minLng : p.longitude;
      maxLng = maxLng > p.longitude ? maxLng : p.longitude;
    }
    return CameraUpdate.newLatLngBounds(
      LatLngBounds(
        southwest: LatLng(minLat, minLng),
        northeast: LatLng(maxLat, maxLng),
      ),
      padding,
    );
  }

  void dispose() => _driverController.close();
}
