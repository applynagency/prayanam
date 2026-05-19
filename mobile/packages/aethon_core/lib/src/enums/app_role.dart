enum AppRole { rider, driver }

extension AppRoleX on AppRole {
  String get apiValue => this == AppRole.rider ? 'RIDER' : 'DRIVER';
  static AppRole fromApi(String value) =>
      value.toUpperCase() == 'DRIVER' ? AppRole.driver : AppRole.rider;
}
