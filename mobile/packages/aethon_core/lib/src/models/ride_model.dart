import '../enums/payment_method.dart';
import '../enums/ride_status.dart';
import '../enums/ride_type.dart';
import 'location_model.dart';

class RideModel {
  const RideModel({
    required this.id,
    required this.riderId,
    this.driverId,
    required this.pickupAddress,
    required this.pickupLat,
    required this.pickupLng,
    required this.dropAddress,
    required this.dropLat,
    required this.dropLng,
    required this.status,
    required this.rideType,
    required this.estimatedFare,
    this.actualFare,
    this.distance,
    this.duration,
    required this.paymentMethod,
    this.couponCode,
    this.discountAmount,
    this.cancellationReason,
    this.driverName,
    this.driverPhone,
    this.driverLat,
    this.driverLng,
  });

  final String id;
  final String riderId;
  final String? driverId;
  final String pickupAddress;
  final double pickupLat;
  final double pickupLng;
  final String dropAddress;
  final double dropLat;
  final double dropLng;
  final RideStatus status;
  final RideType rideType;
  final double estimatedFare;
  final double? actualFare;
  final double? distance;
  final int? duration;
  final PaymentMethod paymentMethod;
  final String? couponCode;
  final double? discountAmount;
  final String? cancellationReason;
  final String? driverName;
  final String? driverPhone;
  final double? driverLat;
  final double? driverLng;

  PlaceModel get pickup => PlaceModel(
        address: pickupAddress,
        lat: pickupLat,
        lng: pickupLng,
      );

  PlaceModel get drop => PlaceModel(
        address: dropAddress,
        lat: dropLat,
        lng: dropLng,
      );

  double get displayFare => (actualFare ?? estimatedFare) - (discountAmount ?? 0);

  factory RideModel.fromJson(Map<String, dynamic> json) {
    final driver = json['driver'] as Map<String, dynamic>?;
    final driverUser = driver?['user'] as Map<String, dynamic>?;
    final driverLoc = driver?['location'] as Map<String, dynamic>?;

    return RideModel(
      id: json['id'] as String,
      riderId: json['riderId'] as String,
      driverId: json['driverId'] as String?,
      pickupAddress: json['pickupAddress'] as String,
      pickupLat: (json['pickupLat'] as num).toDouble(),
      pickupLng: (json['pickupLng'] as num).toDouble(),
      dropAddress: json['dropAddress'] as String,
      dropLat: (json['dropLat'] as num).toDouble(),
      dropLng: (json['dropLng'] as num).toDouble(),
      status: RideStatusX.fromApi(json['status'] as String),
      rideType: RideTypeX.fromApi(json['rideType'] as String? ?? 'BIKE'),
      estimatedFare: (json['estimatedFare'] as num).toDouble(),
      actualFare: (json['actualFare'] as num?)?.toDouble(),
      distance: (json['distance'] as num?)?.toDouble(),
      duration: json['duration'] as int?,
      paymentMethod: PaymentMethodX.fromApi(json['paymentMethod'] as String? ?? 'CASH'),
      couponCode: json['couponCode'] as String?,
      discountAmount: (json['discountAmount'] as num?)?.toDouble(),
      cancellationReason: json['cancellationReason'] as String?,
      driverName: driverUser?['name'] as String?,
      driverPhone: driverUser?['phone'] as String?,
      driverLat: (driverLoc?['latitude'] as num?)?.toDouble(),
      driverLng: (driverLoc?['longitude'] as num?)?.toDouble(),
    );
  }

  RideModel copyWith({
    RideStatus? status,
    double? driverLat,
    double? driverLng,
    String? driverName,
    double? actualFare,
  }) =>
      RideModel(
        id: id,
        riderId: riderId,
        driverId: driverId,
        pickupAddress: pickupAddress,
        pickupLat: pickupLat,
        pickupLng: pickupLng,
        dropAddress: dropAddress,
        dropLat: dropLat,
        dropLng: dropLng,
        status: status ?? this.status,
        rideType: rideType,
        estimatedFare: estimatedFare,
        actualFare: actualFare ?? this.actualFare,
        distance: distance,
        duration: duration,
        paymentMethod: paymentMethod,
        couponCode: couponCode,
        discountAmount: discountAmount,
        cancellationReason: cancellationReason,
        driverName: driverName ?? this.driverName,
        driverPhone: driverPhone,
        driverLat: driverLat ?? this.driverLat,
        driverLng: driverLng ?? this.driverLng,
      );
}
