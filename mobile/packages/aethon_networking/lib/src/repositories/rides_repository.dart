import 'package:aethon_core/aethon_core.dart';
import '../dio_client.dart';

class RidesRepository {
  RidesRepository(this._client);

  final DioClient _client;

  Future<FareEstimate> estimateFare({
    required PlaceModel pickup,
    required PlaceModel drop,
  }) =>
      _client.post(
        '/rides/estimate',
        body: {
          'pickupAddress': pickup.address,
          'pickupLat': pickup.lat,
          'pickupLng': pickup.lng,
          'dropAddress': drop.address,
          'dropLat': drop.lat,
          'dropLng': drop.lng,
        },
        parser: (d) => FareEstimate.fromJson(Map<String, dynamic>.from(d as Map)),
      );

  Future<RideModel> createRide({
    required PlaceModel pickup,
    required PlaceModel drop,
    required RideType rideType,
    required PaymentMethod paymentMethod,
    String? couponCode,
  }) =>
      _client.post(
        '/rides',
        body: {
          'pickupAddress': pickup.address,
          'pickupLat': pickup.lat,
          'pickupLng': pickup.lng,
          'dropAddress': drop.address,
          'dropLat': drop.lat,
          'dropLng': drop.lng,
          'rideType': rideType.apiValue,
          'paymentMethod': paymentMethod.apiValue,
          if (couponCode != null) 'couponCode': couponCode,
        },
        parser: (d) => RideModel.fromJson(Map<String, dynamic>.from(d as Map)),
      );

  Future<RideModel> getRide(String id) => _client.get(
        '/rides/$id',
        parser: (d) => RideModel.fromJson(Map<String, dynamic>.from(d as Map)),
      );

  Future<RideModel> acceptRide(String id) => _client.patch(
        '/rides/$id/accept',
        parser: (d) => RideModel.fromJson(Map<String, dynamic>.from(d as Map)),
      );

  Future<RideModel> markArrived(String id) => _client.patch(
        '/rides/$id/arrived',
        parser: (d) => RideModel.fromJson(Map<String, dynamic>.from(d as Map)),
      );

  Future<RideModel> startRide(String id) => _client.patch(
        '/rides/$id/start',
        parser: (d) => RideModel.fromJson(Map<String, dynamic>.from(d as Map)),
      );

  Future<RideModel> completeRide(String id) => _client.patch(
        '/rides/$id/complete',
        parser: (d) => RideModel.fromJson(Map<String, dynamic>.from(d as Map)),
      );

  Future<RideModel> cancelRide(String id, {String? reason}) => _client.patch(
        '/rides/$id/cancel',
        body: reason != null ? {'reason': reason} : <String, dynamic>{},
        parser: (d) => RideModel.fromJson(Map<String, dynamic>.from(d as Map)),
      );

  Future<void> rateRide(String id, {required double rating, String? comment}) =>
      _client.post(
        '/rides/$id/rate',
        body: {'rating': rating, if (comment != null) 'comment': comment},
        parser: (_) => null,
      );
}
