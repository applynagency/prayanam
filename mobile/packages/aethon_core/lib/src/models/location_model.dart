class LatLngModel {
  const LatLngModel({required this.lat, required this.lng});

  final double lat;
  final double lng;

  Map<String, dynamic> toJson() => {'lat': lat, 'lng': lng, 'latitude': lat, 'longitude': lng};
}

class PlaceModel {
  const PlaceModel({
    required this.address,
    required this.lat,
    required this.lng,
    this.placeId,
  });

  final String address;
  final double lat;
  final double lng;
  final String? placeId;

  LatLngModel get latLng => LatLngModel(lat: lat, lng: lng);

  Map<String, dynamic> toJson() => {
        'address': address,
        'latitude': lat,
        'longitude': lng,
        'pickupLat': lat,
        'pickupLng': lng,
        'dropLat': lat,
        'dropLng': lng,
        if (placeId != null) 'placeId': placeId,
      };
}

class AutocompletePrediction {
  const AutocompletePrediction({
    required this.placeId,
    required this.description,
    this.mainText,
    this.secondaryText,
  });

  final String placeId;
  final String description;
  final String? mainText;
  final String? secondaryText;

  factory AutocompletePrediction.fromJson(Map<String, dynamic> json) {
    return AutocompletePrediction(
      placeId: json['placeId'] as String,
      description: json['description'] as String,
      mainText: json['mainText'] as String?,
      secondaryText: json['secondaryText'] as String?,
    );
  }
}

class SavedLocationModel {
  const SavedLocationModel({
    required this.id,
    required this.label,
    required this.address,
    required this.lat,
    required this.lng,
    this.type = 'other',
  });

  final String id;
  final String label;
  final String address;
  final double lat;
  final double lng;
  final String type;

  factory SavedLocationModel.fromJson(Map<String, dynamic> json) {
    return SavedLocationModel(
      id: json['id'] as String,
      label: json['label'] as String,
      address: json['address'] as String,
      lat: (json['latitude'] as num).toDouble(),
      lng: (json['longitude'] as num).toDouble(),
      type: json['type'] as String? ?? 'other',
    );
  }
}
