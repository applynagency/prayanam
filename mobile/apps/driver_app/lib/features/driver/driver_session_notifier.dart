import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:aethon_core/aethon_core.dart';
import 'package:aethon_networking/aethon_networking.dart';
import 'package:aethon_sockets/aethon_sockets.dart';
import '../../services/background_location_service.dart';
import 'package:flutter_background_service/flutter_background_service.dart';

class DriverSessionState {
  const DriverSessionState({
    this.profile,
    this.isOnline = false,
    this.incomingRide,
    this.activeRide,
    this.isLoading = false,
    this.error,
    this.earningsToday = 0,
  });

  final DriverProfile? profile;
  final bool isOnline;
  final RideModel? incomingRide;
  final RideModel? activeRide;
  final bool isLoading;
  final String? error;
  final double earningsToday;

  DriverSessionState copyWith({
    DriverProfile? profile,
    bool? isOnline,
    RideModel? incomingRide,
    RideModel? activeRide,
    bool? isLoading,
    String? error,
    double? earningsToday,
    bool clearIncoming = false,
    bool clearActive = false,
    bool clearError = false,
  }) =>
      DriverSessionState(
        profile: profile ?? this.profile,
        isOnline: isOnline ?? this.isOnline,
        incomingRide: clearIncoming ? null : (incomingRide ?? this.incomingRide),
        activeRide: clearActive ? null : (activeRide ?? this.activeRide),
        isLoading: isLoading ?? this.isLoading,
        error: clearError ? null : (error ?? this.error),
        earningsToday: earningsToday ?? this.earningsToday,
      );
}

class DriverSessionNotifier extends StateNotifier<DriverSessionState> {
  DriverSessionNotifier({
    required DriversRepository driversRepo,
    required RidesRepository ridesRepo,
    required SocketService socket,
  })  : _driversRepo = driversRepo,
        _ridesRepo = ridesRepo,
        _socket = socket,
        super(const DriverSessionState()) {
    _listenSocket();
  }

  final DriversRepository _driversRepo;
  final RidesRepository _ridesRepo;
  final SocketService _socket;
  StreamSubscription? _socketSub;
  Timer? _requestTimer;

  void _listenSocket() {
    _socketSub = _socket.events.listen((e) {
      if (e.event == SocketEvents.rideRequest) {
        final data = e.data as Map?;
        if (data == null) return;
        final rideId = data['rideId'] as String?;
        if (rideId == null) return;
        state = state.copyWith(
          incomingRide: RideModel(
            id: rideId,
            riderId: '',
            pickupAddress: data['pickup']?['address'] as String? ?? '',
            pickupLat: (data['pickup']?['lat'] as num?)?.toDouble() ?? 0,
            pickupLng: (data['pickup']?['lng'] as num?)?.toDouble() ?? 0,
            dropAddress: data['drop']?['address'] as String? ?? '',
            dropLat: (data['drop']?['lat'] as num?)?.toDouble() ?? 0,
            dropLng: (data['drop']?['lng'] as num?)?.toDouble() ?? 0,
            status: RideStatus.searching,
            rideType: RideType.bike,
            estimatedFare: (data['estimatedFare'] as num?)?.toDouble() ?? 0,
            paymentMethod: PaymentMethod.cash,
          ),
        );
        _requestTimer?.cancel();
        _requestTimer = Timer(const Duration(seconds: 15), () {
          if (state.incomingRide?.id == rideId) {
            state = state.copyWith(clearIncoming: true);
          }
        });
      }
    });
  }

  Future<void> loadProfile() async {
    state = state.copyWith(isLoading: true, clearError: true);
    try {
      final profile = await _driversRepo.getProfile();
      final earnings = await _driversRepo.getEarnings();
      state = state.copyWith(
        profile: profile,
        isOnline: profile.isOnline,
        earningsToday: (earnings['today'] as num?)?.toDouble() ?? profile.todayEarnings ?? 0,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  Future<void> toggleOnline() async {
    state = state.copyWith(isLoading: true, clearError: true);
    try {
      final online = await _driversRepo.toggleOnline();
      state = state.copyWith(isOnline: online, isLoading: false);
      if (online) {
        await _socket.connect();
        await BackgroundLocationService.start();
      } else {
        await BackgroundLocationService.stop();
      }
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  Future<bool> acceptRide() async {
    final ride = state.incomingRide;
    if (ride == null) return false;
    state = state.copyWith(isLoading: true, clearError: true);
    try {
      final accepted = await _ridesRepo.acceptRide(ride.id);
      _socket.joinRide(ride.id);
      FlutterBackgroundService().invoke('setRideId', {'rideId': ride.id});
      state = state.copyWith(
        activeRide: accepted,
        clearIncoming: true,
        isLoading: false,
      );
      return true;
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
      return false;
    }
  }

  void rejectRide() => state = state.copyWith(clearIncoming: true);

  Future<void> markArrived() async {
    final ride = state.activeRide;
    if (ride == null) return;
    final updated = await _ridesRepo.markArrived(ride.id);
    state = state.copyWith(activeRide: updated);
  }

  Future<void> startRide() async {
    final ride = state.activeRide;
    if (ride == null) return;
    final updated = await _ridesRepo.startRide(ride.id);
    state = state.copyWith(activeRide: updated);
  }

  Future<void> completeRide() async {
    final ride = state.activeRide;
    if (ride == null) return;
    await _ridesRepo.completeRide(ride.id);
    FlutterBackgroundService().invoke('setRideId', {'rideId': null});
    _socket.leaveRide(ride.id);
    state = state.copyWith(clearActive: true);
    await loadProfile();
  }

  void onBackgroundLocation({
    required double lat,
    required double lng,
    double? speed,
    String? rideId,
  }) {
    if (!state.isOnline) return;
    _socket.emitDriverHeartbeat(lat, lng, speed: speed);
    _socket.emitDriverLocation(
      lat: lat,
      lng: lng,
      speed: speed,
      rideId: rideId ?? state.activeRide?.id,
    );
    _driversRepo.updateLocation(
      latitude: lat,
      longitude: lng,
      speed: speed,
    ).catchError((_) {});
  }

  @override
  void dispose() {
    _socketSub?.cancel();
    _requestTimer?.cancel();
    super.dispose();
  }
}
