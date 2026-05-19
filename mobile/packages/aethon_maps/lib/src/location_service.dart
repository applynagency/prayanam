import 'package:geolocator/geolocator.dart';
import 'package:aethon_core/aethon_core.dart';

class LocationService {
  Future<bool> ensurePermission() async {
    var permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
    }
    if (permission == LocationPermission.deniedForever) return false;
    return permission == LocationPermission.always ||
        permission == LocationPermission.whileInUse;
  }

  Future<PlaceModel> getCurrentPlace() async {
    final ok = await ensurePermission();
    if (!ok) throw ApiException('Location permission denied');

    final position = await Geolocator.getCurrentPosition(
      locationSettings: const LocationSettings(
        accuracy: LocationAccuracy.high,
        timeLimit: Duration(seconds: 15),
      ),
    );

    return PlaceModel(
      address: 'Current location',
      lat: position.latitude,
      lng: position.longitude,
    );
  }

  Stream<Position> positionStream({
    int distanceFilter = 10,
    Duration interval = const Duration(seconds: 5),
  }) {
    return Geolocator.getPositionStream(
      locationSettings: LocationSettings(
        accuracy: LocationAccuracy.high,
        distanceFilter: distanceFilter,
        timeLimit: interval,
      ),
    );
  }

  double distanceKm(double lat1, double lng1, double lat2, double lng2) {
    final meters = Geolocator.distanceBetween(lat1, lng1, lat2, lng2);
    return meters / 1000;
  }
}
