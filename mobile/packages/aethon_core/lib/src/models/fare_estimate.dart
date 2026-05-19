import '../enums/ride_type.dart';

class FareEstimate {
  const FareEstimate({
    required this.distanceKm,
    required this.fares,
    required this.etaMinutes,
  });

  final double distanceKm;
  final Map<RideType, double> fares;
  final Map<RideType, int> etaMinutes;

  factory FareEstimate.fromJson(Map<String, dynamic> json) {
    final faresRaw = json['fares'] as Map<String, dynamic>;
    final etaRaw = json['etaMinutes'] as Map<String, dynamic>;

    Map<RideType, double> fares = {};
    Map<RideType, int> eta = {};

    for (final type in RideType.values) {
      final key = type.apiValue;
      if (faresRaw.containsKey(key)) {
        fares[type] = (faresRaw[key] as num).toDouble();
      }
      if (etaRaw.containsKey(key)) {
        eta[type] = (etaRaw[key] as num).toInt();
      }
    }

    return FareEstimate(
      distanceKm: (json['distance'] as num).toDouble(),
      fares: fares,
      etaMinutes: eta,
    );
  }
}

class FareOption {
  const FareOption({
    required this.type,
    required this.fare,
    required this.etaMinutes,
  });

  final RideType type;
  final double fare;
  final int etaMinutes;

  String get label => type.label;
}
