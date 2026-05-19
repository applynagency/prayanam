class ApiException implements Exception {
  ApiException(this.message, {this.statusCode, this.data});

  final String message;
  final int? statusCode;
  final dynamic data;

  @override
  String toString() => 'ApiException($statusCode): $message';
}

class NetworkException extends ApiException {
  NetworkException([String message = 'No internet connection'])
      : super(message);
}

class UnauthorizedException extends ApiException {
  UnauthorizedException([String message = 'Session expired'])
      : super(message, statusCode: 401);
}
