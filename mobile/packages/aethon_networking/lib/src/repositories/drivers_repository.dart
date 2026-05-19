import 'package:aethon_core/aethon_core.dart';
import '../dio_client.dart';

class DriverProfile {
  const DriverProfile({
    required this.id,
    required this.isOnline,
    required this.isAvailable,
    required this.kycStatus,
    required this.rating,
    required this.totalRides,
    this.vehicleNumber,
    this.vehicleModel,
    this.vehicleType,
    this.todayEarnings,
  });

  final String id;
  final bool isOnline;
  final bool isAvailable;
  final String kycStatus;
  final double rating;
  final int totalRides;
  final String? vehicleNumber;
  final String? vehicleModel;
  final RideType? vehicleType;
  final double? todayEarnings;

  factory DriverProfile.fromJson(Map<String, dynamic> json) {
    final earnings = json['earnings'] as Map<String, dynamic>?;
    return DriverProfile(
      id: json['id'] as String,
      isOnline: json['isOnline'] as bool? ?? false,
      isAvailable: json['isAvailable'] as bool? ?? false,
      kycStatus: json['kycStatus'] as String? ?? 'PENDING',
      rating: (json['rating'] as num?)?.toDouble() ?? 5,
      totalRides: json['totalRides'] as int? ?? 0,
      vehicleNumber: json['vehicleNumber'] as String?,
      vehicleModel: json['vehicleModel'] as String?,
      vehicleType: json['vehicleType'] != null
          ? RideTypeX.fromApi(json['vehicleType'] as String)
          : null,
      todayEarnings: (earnings?['today'] as num?)?.toDouble(),
    );
  }
}

class DriversRepository {
  DriversRepository(this._client);

  final DioClient _client;

  Future<DriverProfile> getProfile() => _client.get(
        '/drivers/profile',
        parser: (d) => DriverProfile.fromJson(Map<String, dynamic>.from(d as Map)),
      );

  Future<bool> toggleOnline() async {
    final res = await _client.post<Map<String, dynamic>>(
      '/drivers/toggle-online',
      parser: (d) => Map<String, dynamic>.from(d as Map),
    );
    return res['isOnline'] as bool? ?? false;
  }

  Future<void> updateLocation({
    required double latitude,
    required double longitude,
    double? heading,
    double? speed,
  }) =>
      _client.post(
        '/drivers/location',
        body: {
          'latitude': latitude,
          'longitude': longitude,
          if (heading != null) 'heading': heading,
          if (speed != null) 'speed': speed,
        },
        parser: (_) => null,
      );

  Future<Map<String, dynamic>> getEarnings() => _client.get(
        '/drivers/earnings',
        parser: (d) => Map<String, dynamic>.from(d as Map),
      );

  Future<List<RideModel>> getRideHistory() => _client.get(
        '/drivers/ride-history',
        parser: (d) => (d as List)
            .map((e) => RideModel.fromJson(Map<String, dynamic>.from(e as Map)))
            .toList(),
      );
}
