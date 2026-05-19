enum RideStatus {
  searching,
  accepted,
  arrived,
  started,
  completed,
  cancelled,
}

extension RideStatusX on RideStatus {
  static RideStatus fromApi(String value) {
    switch (value.toUpperCase()) {
      case 'ACCEPTED':
        return RideStatus.accepted;
      case 'ARRIVED':
        return RideStatus.arrived;
      case 'STARTED':
        return RideStatus.started;
      case 'COMPLETED':
        return RideStatus.completed;
      case 'CANCELLED':
        return RideStatus.cancelled;
      default:
        return RideStatus.searching;
    }
  }

  String get apiValue => name.toUpperCase();

  bool get isActive =>
      this == RideStatus.searching ||
      this == RideStatus.accepted ||
      this == RideStatus.arrived ||
      this == RideStatus.started;
}
