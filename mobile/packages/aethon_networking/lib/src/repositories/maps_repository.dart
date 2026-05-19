import 'package:aethon_core/aethon_core.dart';
import '../dio_client.dart';

class DirectionsResult {
  const DirectionsResult({
    required this.distanceKm,
    required this.durationMinutes,
    this.polyline,
  });

  final double distanceKm;
  final int durationMinutes;
  final String? polyline;

  factory DirectionsResult.fromJson(Map<String, dynamic> json) {
    return DirectionsResult(
      distanceKm: (json['distanceKm'] as num).toDouble(),
      durationMinutes: (json['durationMinutes'] as num).toInt(),
      polyline: json['polyline'] as String?,
    );
  }
}

class MapsRepository {
  MapsRepository(this._client);

  final DioClient _client;

  Future<List<AutocompletePrediction>> autocomplete(
    String input, {
    double? lat,
    double? lng,
  }) =>
      _client.post(
        '/maps/autocomplete',
        body: {
          'input': input,
          if (lat != null) 'lat': lat,
          if (lng != null) 'lng': lng,
        },
        parser: (d) => (d as List)
            .map((e) => AutocompletePrediction.fromJson(Map<String, dynamic>.from(e as Map)))
            .toList(),
      );

  Future<PlaceModel> reverseGeocode(double lat, double lng) async {
    final data = await _client.get<Map<String, dynamic>>(
      '/maps/reverse-geocode',
      query: {'lat': lat, 'lng': lng},
      parser: (d) => Map<String, dynamic>.from(d as Map),
    );
    return PlaceModel(
      address: data['formattedAddress'] as String? ?? '$lat, $lng',
      lat: lat,
      lng: lng,
      placeId: data['placeId'] as String?,
    );
  }

  Future<DirectionsResult> getDirections({
    required double originLat,
    required double originLng,
    required double destLat,
    required double destLng,
  }) =>
      _client.post(
        '/maps/directions',
        body: {
          'originLat': originLat,
          'originLng': originLng,
          'destLat': destLat,
          'destLng': destLng,
        },
        parser: (d) => DirectionsResult.fromJson(Map<String, dynamic>.from(d as Map)),
      );

  Future<DirectionsResult> getEta({
    required double originLat,
    required double originLng,
    required double destLat,
    required double destLng,
  }) =>
      _client.post(
        '/maps/eta',
        body: {
          'originLat': originLat,
          'originLng': originLng,
          'destLat': destLat,
          'destLng': destLng,
        },
        parser: (d) => DirectionsResult.fromJson(Map<String, dynamic>.from(d as Map)),
      );
}
