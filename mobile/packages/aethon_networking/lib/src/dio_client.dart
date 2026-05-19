import 'package:dio/dio.dart';
import 'package:aethon_core/aethon_core.dart';
import 'package:aethon_storage/aethon_storage.dart';

typedef TokenRefreshCallback = Future<AuthTokens?> Function();

class DioClient {
  DioClient({
    required SecureTokenStorage tokenStorage,
    TokenRefreshCallback? onRefresh,
  })  : _tokenStorage = tokenStorage,
        _onRefresh = onRefresh {
    _dio = Dio(
      BaseOptions(
        baseUrl: AppEnv.instance.apiBaseUrl,
        connectTimeout: const Duration(seconds: 20),
        receiveTimeout: const Duration(seconds: 30),
        headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
      ),
    );

    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          final token = await _tokenStorage.readAccessToken();
          if (token != null) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          handler.next(options);
        },
        onError: (error, handler) async {
          if (error.response?.statusCode == 401 && _onRefresh != null) {
            final refreshed = await _onRefresh!();
            if (refreshed != null) {
              await _tokenStorage.saveTokens(refreshed);
              final opts = error.requestOptions;
              opts.headers['Authorization'] = 'Bearer ${refreshed.accessToken}';
              try {
                final response = await _dio.fetch(opts);
                return handler.resolve(response);
              } catch (e) {
                return handler.next(error);
              }
            }
          }
          handler.next(error);
        },
      ),
    );
  }

  late final Dio _dio;
  final SecureTokenStorage _tokenStorage;
  final TokenRefreshCallback? _onRefresh;

  Dio get dio => _dio;

  Future<T> get<T>(
    String path, {
    Map<String, dynamic>? query,
    required T Function(dynamic data) parser,
  }) =>
      _request(() => _dio.get(path, queryParameters: query), parser);

  Future<T> post<T>(
    String path, {
    dynamic body,
    required T Function(dynamic data) parser,
  }) =>
      _request(() => _dio.post(path, data: body), parser);

  Future<T> patch<T>(
    String path, {
    dynamic body,
    required T Function(dynamic data) parser,
  }) =>
      _request(() => _dio.patch(path, data: body), parser);

  Future<T> delete<T>(
    String path, {
    required T Function(dynamic data) parser,
  }) =>
      _request(() => _dio.delete(path), parser);

  Future<T> _request<T>(
    Future<Response> Function() call,
    T Function(dynamic data) parser,
  ) async {
    try {
      final response = await call();
      final body = response.data;
      if (body is Map<String, dynamic>) {
        if (body.containsKey('success') && body.containsKey('data')) {
          final wrapped = ApiResponse.fromJson(body, parser);
          if (!wrapped.success) {
            throw ApiException(wrapped.message ?? 'Request failed');
          }
          return wrapped.data as T;
        }
        return parser(body);
      }
      return parser(body);
    } on DioException catch (e) {
      if (e.type == DioExceptionType.connectionError ||
          e.type == DioExceptionType.connectionTimeout) {
        throw NetworkException();
      }
      final msg = _extractMessage(e);
      final code = e.response?.statusCode;
      if (code == 401) throw UnauthorizedException(msg);
      throw ApiException(msg, statusCode: code, data: e.response?.data);
    }
  }

  String _extractMessage(DioException e) {
    final data = e.response?.data;
    if (data is Map) {
      final message = data['message'];
      if (message is String) return message;
      if (message is List) return message.join(', ');
    }
    return e.message ?? 'Unknown error';
  }
}
