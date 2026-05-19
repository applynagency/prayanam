/// Runtime environment loaded via `--dart-define-from-file=.env` or dart-defines.
class AppEnv {
  AppEnv._({
    required this.apiBaseUrl,
    required this.socketUrl,
    required this.googleMapsApiKey,
    required this.razorpayKeyId,
    required this.flavor,
    required this.enableSslPinning,
  });

  final String apiBaseUrl;
  final String socketUrl;
  final String googleMapsApiKey;
  final String razorpayKeyId;
  final String flavor;
  final bool enableSslPinning;

  static AppEnv? _instance;

  static AppEnv get instance {
    final i = _instance;
    if (i == null) {
      throw StateError('AppEnv not initialized. Call AppEnv.load() first.');
    }
    return i;
  }

  static bool get isInitialized => _instance != null;

  static void load({
    String? apiBaseUrl,
    String? socketUrl,
    String? googleMapsApiKey,
    String? razorpayKeyId,
    String? flavor,
    bool? enableSslPinning,
  }) {
    _instance = AppEnv._(
      apiBaseUrl: apiBaseUrl ??
          const String.fromEnvironment(
            'API_BASE_URL',
            defaultValue: 'http://10.0.2.2:8080/api',
          ),
      socketUrl: socketUrl ??
          const String.fromEnvironment(
            'SOCKET_URL',
            defaultValue: 'http://10.0.2.2:8080',
          ),
      googleMapsApiKey: googleMapsApiKey ??
          const String.fromEnvironment('GOOGLE_MAPS_API_KEY', defaultValue: ''),
      razorpayKeyId: razorpayKeyId ??
          const String.fromEnvironment('RAZORPAY_KEY_ID', defaultValue: ''),
      flavor: flavor ?? const String.fromEnvironment('FLAVOR', defaultValue: 'dev'),
      enableSslPinning: enableSslPinning ??
          const bool.fromEnvironment('ENABLE_SSL_PINNING', defaultValue: false),
    );
  }

  bool get isDev => flavor == 'dev';
  bool get isProd => flavor == 'prod';
}
