enum RideType { bike, auto, cab, parcel }

extension RideTypeX on RideType {
  String get apiValue => name.toUpperCase();

  String get label {
    switch (this) {
      case RideType.bike:
        return 'Bike';
      case RideType.auto:
        return 'Auto';
      case RideType.cab:
        return 'Cab';
      case RideType.parcel:
        return 'Parcel';
    }
  }

  static RideType fromApi(String value) {
    switch (value.toUpperCase()) {
      case 'AUTO':
        return RideType.auto;
      case 'CAB':
        return RideType.cab;
      case 'PARCEL':
        return RideType.parcel;
      default:
        return RideType.bike;
    }
  }
}
