import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import 'package:aethon_core/aethon_core.dart';
import 'package:aethon_networking/aethon_networking.dart';
import 'package:aethon_storage/aethon_storage.dart';
import 'package:aethon_sockets/aethon_sockets.dart';
import 'package:aethon_maps/aethon_maps.dart';

class RideSessionState {
  const RideSessionState({
    this.pickup,
    this.drop,
    this.fareEstimate,
    this.selectedType = RideType.bike,
    this.paymentMethod = PaymentMethod.cash,
    this.activeRide,
    this.polyline = const [],
    this.etaMinutes,
    this.isLoading = false,
    this.error,
  });

  final PlaceModel? pickup;
  final PlaceModel? drop;
  final FareEstimate? fareEstimate;
  final RideType selectedType;
  final PaymentMethod paymentMethod;
  final RideModel? activeRide;
  final List<LatLng> polyline;
  final int? etaMinutes;
  final bool isLoading;
  final String? error;

  RideSessionState copyWith({
    PlaceModel? pickup,
    PlaceModel? drop,
    FareEstimate? fareEstimate,
    RideType? selectedType,
    PaymentMethod? paymentMethod,
    RideModel? activeRide,
    List<LatLng>? polyline,
    int? etaMinutes,
    bool? isLoading,
    String? error,
    bool clearRide = false,
    bool clearError = false,
  }) =>
      RideSessionState(
        pickup: pickup ?? this.pickup,
        drop: drop ?? this.drop,
        fareEstimate: fareEstimate ?? this.fareEstimate,
        selectedType: selectedType ?? this.selectedType,
        paymentMethod: paymentMethod ?? this.paymentMethod,
        activeRide: clearRide ? null : (activeRide ?? this.activeRide),
        polyline: polyline ?? this.polyline,
        etaMinutes: etaMinutes ?? this.etaMinutes,
        isLoading: isLoading ?? this.isLoading,
        error: clearError ? null : (error ?? this.error),
      );
}

class RideSessionNotifier extends StateNotifier<RideSessionState> {
  RideSessionNotifier({
    required RidesRepository ridesRepo,
    required MapsRepository mapsRepo,
    required SocketService socket,
    required HiveCache cache,
  })  : _ridesRepo = ridesRepo,
        _mapsRepo = mapsRepo,
        _socket = socket,
        _cache = cache,
        super(const RideSessionState()) {
    _listenSocket();
  }

  final RidesRepository _ridesRepo;
  final MapsRepository _mapsRepo;
  final SocketService _socket;
  final HiveCache _cache;
  StreamSubscription? _socketSub;

  void _listenSocket() {
    _socketSub = _socket.events.listen((e) {
      final ride = state.activeRide;
      if (ride == null) return;

      switch (e.event) {
        case SocketEvents.rideAccepted:
        case SocketEvents.rideUpdate:
          _refreshRide(ride.id);
          break;
        case SocketEvents.driverLocation:
          final data = e.data as Map?;
          if (data != null) {
            final lat = (data['lat'] as num?)?.toDouble();
            final lng = (data['lng'] as num?)?.toDouble();
            if (lat != null && lng != null) {
              state = state.copyWith(
                activeRide: ride.copyWith(driverLat: lat, driverLng: lng),
              );
            }
          }
          break;
        case SocketEvents.rideCompleted:
        case SocketEvents.rideCancelled:
          _refreshRide(ride.id);
          break;
      }
    });
  }

  Future<void> _refreshRide(String id) async {
    try {
      final updated = await _ridesRepo.getRide(id);
      state = state.copyWith(activeRide: updated);
      await _cache.cacheActiveRide(id, updated.toJson());
    } catch (_) {}
  }

  void setPickup(PlaceModel p) => state = state.copyWith(pickup: p);
  void setDrop(PlaceModel d) => state = state.copyWith(drop: d);
  void setRideType(RideType t) => state = state.copyWith(selectedType: t);
  void setPaymentMethod(PaymentMethod m) => state = state.copyWith(paymentMethod: m);

  Future<void> loadFareEstimate() async {
    final pickup = state.pickup;
    final drop = state.drop;
    if (pickup == null || drop == null) return;

    state = state.copyWith(isLoading: true, clearError: true);
    try {
      final estimate = await _ridesRepo.estimateFare(pickup: pickup, drop: drop);
      final directions = await _mapsRepo.getDirections(
        originLat: pickup.lat,
        originLng: pickup.lng,
        destLat: drop.lat,
        destLng: drop.lng,
      );
      final points = directions.polyline != null
          ? decodePolyline(directions.polyline!)
          : <LatLng>[];
      state = state.copyWith(
        fareEstimate: estimate,
        polyline: points,
        etaMinutes: directions.durationMinutes,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  Future<bool> bookRide() async {
    final pickup = state.pickup;
    final drop = state.drop;
    if (pickup == null || drop == null) return false;

    state = state.copyWith(isLoading: true, clearError: true);
    try {
      final ride = await _ridesRepo.createRide(
        pickup: pickup,
        drop: drop,
        rideType: state.selectedType,
        paymentMethod: state.paymentMethod,
      );
      _socket.joinRide(ride.id);
      await _cache.cacheActiveRide(ride.id, ride.toJson());
      state = state.copyWith(activeRide: ride, isLoading: false);
      return true;
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
      return false;
    }
  }

  Future<void> cancelRide({String? reason}) async {
    final ride = state.activeRide;
    if (ride == null) return;
    await _ridesRepo.cancelRide(ride.id, reason: reason);
    _socket.leaveRide(ride.id);
    await _cache.clearActiveRide(ride.id);
    state = state.copyWith(clearRide: true);
  }

  @override
  void dispose() {
    _socketSub?.cancel();
    super.dispose();
  }
}

extension on RideModel {
  Map<String, dynamic> toJson() => {
        'id': id,
        'status': status.apiValue,
        'pickupLat': pickupLat,
        'pickupLng': pickupLng,
      };
}
